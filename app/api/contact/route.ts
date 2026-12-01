import { NextResponse } from "next/server";
import { after } from "next/server";
import { contactFormSchema } from "@/lib/validations";
import { getResendClient, EMAIL_FROM } from "@/lib/resend";
import { createZohoLead, splitName } from "@/lib/zoho";
import { saveInquiry } from "@/lib/inquiries";
import { contactInfo } from "@/data/site";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form and try again.", issues: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const v = parsed.data;

  // Honeypot: real visitors never see this field. Pretend success, store nothing.
  if (v.website) return NextResponse.json({ ok: true });

  // 1. Record it for the dashboard (if a database is connected).
  const stored = await saveInquiry({ type: "contact", name: v.name, email: v.email, message: v.message });

  // 2. Email the team.
  const resend = getResendClient();
  let emailSent = false;

  if (resend) {
    try {
      const { error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: process.env.CONTACT_TO_EMAIL || contactInfo.email,
        replyTo: v.email,
        subject: `New website message from ${v.name}`,
        text: [`Name: ${v.name}`, `Email: ${v.email}`, "", "Message:", v.message].join("\n"),
      });
      if (error) console.error("Resend error (contact):", error);
      else emailSent = true;
    } catch (err) {
      console.error("Contact message send failed:", err);
    }
  } else {
    console.error("RESEND_API_KEY is not set — contact message was not emailed.");
  }

  // The visitor's message is safe if either channel captured it.
  if (!stored && !emailSent) {
    return resend
      ? NextResponse.json({ error: "Something went wrong sending this. Please try again." }, { status: 502 })
      : NextResponse.json(
          { error: "Email delivery isn't configured on the server yet. Please try again later or contact us directly." },
          { status: 500 }
        );
  }

  // 3. CRM sync is best-effort. The Contact form doesn't collect a company,
  // but Zoho's default setup requires one for Leads, so we send a clear
  // placeholder rather than let the whole sync fail.
  const { firstName, lastName } = splitName(v.name);
  after(() =>
    createZohoLead({
      First_Name: firstName,
      Last_Name: lastName,
      Company: "(not provided — via Contact form)",
      Email: v.email,
      Description: `Source: KRD Ventures website — Contact form\n\nMessage:\n${v.message}`,
    })
  );

  return NextResponse.json({ ok: true });
}
