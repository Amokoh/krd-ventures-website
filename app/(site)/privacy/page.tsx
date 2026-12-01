import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { contactInfo } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How KRD Ventures collects and uses information submitted through this website.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" maxTitleWidth="16ch" />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24">
        <div className="max-w-[70ch] space-y-8 text-brand-inkSoft leading-relaxed">
          <div>
            <h2 className="font-display font-bold text-lg text-brand-ink mb-2">
              What we collect
            </h2>
            <p>
              When you submit the Request a Quote form, we collect your full name, company,
              email address, phone number, product/service category, requirements, and any
              optional details or file you choose to attach. When you request a shipment, we also collect the cities and countries involved, a description of the cargo, its size and weight, whether it includes dangerous goods, and your preferred pickup date. When you use the Contact form, we
              collect your name, email address, and message.
            </p>
          </div>

          <div>
            <h2 className="font-display font-bold text-lg text-brand-ink mb-2">
              How it&apos;s used
            </h2>
            <p>
              Submissions are sent by email to KRD Ventures and recorded in KRD&apos;s inquiry system so
              the team can follow up. We don&apos;t sell this information. It may be handled by the
              service providers we use strictly to run this website and respond to you: our hosting
              and database provider, our email delivery service, and — if configured — Zoho CRM.
              Looking up a delivery with a tracking number doesn&apos;t collect any personal
              information.
            </p>
          </div>

          <div>
            <h2 className="font-display font-bold text-lg text-brand-ink mb-2">
              Cookies &amp; analytics
            </h2>
            <p>
              This site does not currently use tracking cookies or analytics. If that changes
              (for example, adding visitor analytics), this policy should be updated to reflect
              it.
            </p>
          </div>

          <div>
            <h2 className="font-display font-bold text-lg text-brand-ink mb-2">
              Contact
            </h2>
            <p>
              Questions about this policy or your data can be sent to{" "}
              <a href={`mailto:${contactInfo.email}`} className="text-brand-teal">
                {contactInfo.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
