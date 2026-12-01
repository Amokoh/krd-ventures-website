import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { Button } from "@/components/ui/button";
import { contactInfo } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with KRD Ventures — KIPRO Centre, Westlands, Nairobi.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk supply chain." maxTitleWidth="16ch" />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div className="border border-border rounded-sm p-7">
            <p className="font-display font-bold text-sm text-brand-teal mb-1">Location</p>
            <p className="text-brand-inkSoft">
              {contactInfo.addressLine}, {contactInfo.city}
            </p>
          </div>
          <div className="border border-border rounded-sm p-7">
            <p className="font-display font-bold text-sm text-brand-teal mb-1">Phone</p>
            <p className="text-brand-inkSoft">
              <a href={contactInfo.phoneHref}>{contactInfo.phoneDisplay}</a>
            </p>
          </div>
          <div className="border border-border rounded-sm p-7">
            <p className="font-display font-bold text-sm text-brand-teal mb-1">Email</p>
            <p className="text-brand-inkSoft break-all">
              <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            </p>
          </div>
          {contactInfo.businessHours && (
            <div className="border border-border rounded-sm p-7 bg-brand-bgAlt">
              <p className="font-display font-bold text-sm text-brand-ink mb-2">Business hours</p>
              <p className="text-brand-inkSoft whitespace-pre-line">{contactInfo.businessHours}</p>
            </div>
          )}
          <Button variant="secondary" asChild>
            <Link href="/request-quote">Request a Quote instead &rarr;</Link>
          </Button>
        </div>
        <div className="lg:col-span-7 space-y-10">
          {contactInfo.mapEmbedUrl && (
            <iframe
              src={contactInfo.mapEmbedUrl}
              title="Map showing KRD Ventures at KIPRO Centre, Westlands"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="w-full border border-border rounded-sm"
              style={{ aspectRatio: "16/9" }}
            />
          )}
          <ContactForm />
        </div>
      </section>
    </>
  );
}
