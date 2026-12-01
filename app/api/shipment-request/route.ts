import { NextResponse } from "next/server";
import { after } from "next/server";
import {
  DANGEROUS_LABELS,
  SERVICE_LABELS,
  routeLabel,
  shipmentRequestSchema,
  toShipmentDetails,
} from "@/lib/shipment-request";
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

  const parsed = shipmentRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form and try again.", issues: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const v = parsed.data;

  // Honeypot: real visitors never see this field. Pretend success, store nothing.
  if (v.website) return NextResponse.json({ ok: true });

  const details = toShipmentDetails(v);
  const route = routeLabel(details);

  // A readable summary used for the email and the CRM note.
  const summary = [
    `Service: ${SERVICE_LABELS[details.service]}`,
    `Route: ${route}`,
    `Packages: ${details.packages ?? "—"}`,
    `Total weight: ${details.weightKg ? `${details.weightKg} kg` : "—"}`,
    `Dimensions: ${details.dimensions ?? "—"}`,
    `Dangerous goods: ${DANGEROUS_LABELS[details.dangerousGoods]}`,
    `Preferred pickup date: ${details.pickupDate ?? "—"}`,
    "",
    "Cargo:",
    v.cargo,
    "",
    "Additional information:",
    v.additional?.trim() || "—",
  ].join("\n");

  // 1. Record it for the dashboard (if a database is connected).
  const stored = await saveInquiry({
    type: "shipment",
    name: v.fullName,
    company: v.company?.trim() || null,
    email: v.email,
    phone: v.phone,
    category: SERVICE_LABELS[details.service],
    quantity: details.packages ?? null,
    location: `${details.destination.city}, ${details.destination.country}`,
    message: v.cargo,
    additional: v.additional?.trim() || null,
    details,
  });

  // 2. Email the team.
  const resend = getResendClient();
  let emailSent = false;

  if (resend) {
    try {
      const { error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: process.env.QUOTE_REQUEST_TO_EMAIL || contactInfo.email,
        replyTo: v.email,
        subject: `New shipment request — ${details.origin.country} → ${details.destination.country} (${SERVICE_LABELS[details.service]})`,
        text: [
          `Name: ${v.fullName}`,
          `Company: ${v.company?.trim() || "—"}`,
          `Email: ${v.email}`,
          `Phone: ${v.phone}`,
          "",
          summary,
        ].join("\n"),
      });
      if (error) console.error("Resend error (shipment request):", error);
      else emailSent = true;
    } catch (err) {
      console.error("Shipment request send failed:", err);
    }
  } else {
    console.error("RESEND_API_KEY is not set — shipment request was not emailed.");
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

  // 3. CRM sync is best-effort (same reasoning as the other forms).
  const { firstName, lastName } = splitName(v.fullName);
  after(() =>
    createZohoLead({
      First_Name: firstName,
      Last_Name: lastName,
      Company: v.company?.trim() || "(not provided — shipment request)",
      Email: v.email,
      Phone: v.phone,
      Description: ["Source: KRD Ventures website — Request a Shipment form", summary].join("\n"),
    })
  );

  return NextResponse.json({ ok: true });
}
