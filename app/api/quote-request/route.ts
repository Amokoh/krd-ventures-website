import { NextResponse } from "next/server";
import { after } from "next/server";
import { quoteFormSchema, MAX_ATTACHMENT_BYTES } from "@/lib/validations";
import { getResendClient, EMAIL_FROM } from "@/lib/resend";
import { createZohoLead, splitName } from "@/lib/zoho";
import { saveInquiry } from "@/lib/inquiries";
import { contactInfo } from "@/data/site";

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see this field. Pretend success, store nothing.
  if (formData.get("website")) return NextResponse.json({ ok: true });

  const raw = {
    fullName: formData.get("fullName")?.toString() ?? "",
    company: formData.get("company")?.toString() ?? "",
    email: formData.get("email")?.toString() ?? "",
    phone: formData.get("phone")?.toString() ?? "",
    category: formData.get("category")?.toString() ?? "",
    requirements: formData.get("requirements")?.toString() ?? "",
    quantity: formData.get("quantity")?.toString() || undefined,
    location: formData.get("location")?.toString() || undefined,
    additional: formData.get("additional")?.toString() || undefined,
  };

  const parsed = quoteFormSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form and try again.", issues: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const file = formData.get("attachment");
  const attachments: { filename: string; content: Buffer }[] = [];

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json(
        { error: `That attachment is too large — please keep it under ${MAX_ATTACHMENT_BYTES / (1024 * 1024)}MB.` },
        { status: 413 }
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    attachments.push({ filename: file.name || "attachment", content: buffer });
  }

  const v = parsed.data;

  // 1. Record it for the dashboard (if a database is connected).
  const stored = await saveInquiry({
    type: "quote",
    name: v.fullName,
    company: v.company,
    email: v.email,
    phone: v.phone,
    category: v.category,
    quantity: v.quantity,
    location: v.location,
    message: v.requirements,
    additional: v.additional,
  });

  // 2. Email the team (attachments only travel by email — they aren't stored).
  const resend = getResendClient();
  let emailSent = false;

  if (resend) {
    try {
      const { error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: process.env.QUOTE_REQUEST_TO_EMAIL || contactInfo.email,
        replyTo: v.email,
        subject: `New quote request — ${v.category} (${v.company})`,
        text: [
          `Full name: ${v.fullName}`,
          `Company: ${v.company}`,
          `Email: ${v.email}`,
          `Phone: ${v.phone}`,
          `Category: ${v.category}`,
          `Quantity: ${v.quantity || "—"}`,
          `Preferred delivery location: ${v.location || "—"}`,
          "",
          "Requirements:",
          v.requirements,
          "",
          "Additional information:",
          v.additional || "—",
        ].join("\n"),
        attachments: attachments.length ? attachments : undefined,
      });
      if (error) console.error("Resend error (quote request):", error);
      else emailSent = true;
    } catch (err) {
      console.error("Quote request send failed:", err);
    }
  } else {
    console.error("RESEND_API_KEY is not set — quote request was not emailed.");
  }

  // The visitor's request is safe if either channel captured it.
  if (!stored && !emailSent) {
    return resend
      ? NextResponse.json({ error: "Something went wrong sending this. Please try again." }, { status: 502 })
      : NextResponse.json(
          { error: "Email delivery isn't configured on the server yet. Please try again later or contact us directly." },
          { status: 500 }
        );
  }
  if (stored && !emailSent && attachments.length) {
    console.error("Quote request stored, but its attachment was lost because the email failed.");
  }

  // 3. CRM sync is best-effort — scheduled via after() so it completes even
  // though it runs post-response, but a Zoho hiccup never delays or fails the
  // visitor's submission.
  const { firstName, lastName } = splitName(v.fullName);
  after(() =>
    createZohoLead({
      First_Name: firstName,
      Last_Name: lastName,
      Company: v.company,
      Email: v.email,
      Phone: v.phone,
      Description: [
        "Source: KRD Ventures website — Request a Quote form",
        `Category: ${v.category}`,
        `Quantity: ${v.quantity || "—"}`,
        `Preferred delivery location: ${v.location || "—"}`,
        "",
        "Requirements:",
        v.requirements,
        "",
        "Additional information:",
        v.additional || "—",
      ].join("\n"),
    })
  );

  return NextResponse.json({ ok: true });
}
