import Link from "next/link";
import { contactInfo, primaryNav } from "@/data/site";
import { products } from "@/data/products";
import { Button } from "@/components/ui/button";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-navy text-white">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-16 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-4">
          <span className="font-display font-extrabold text-lg">
            KRD <span className="text-brand-teal">VENTURES</span>
          </span>
          <p className="mt-3 text-sm text-white/65">Procurement &bull; Logistics &bull; Distribution</p>
          <Button variant="ghostOnNavy" size="sm" asChild className="mt-6">
            <a href="/KRD-Ventures-Company-Profile.pdf" download>
              Download company profile
            </a>
          </Button>
        </div>

        <div className="md:col-span-2">
          <p className="font-display font-bold text-sm mb-4">Navigate</p>
          <ul className="space-y-2 text-sm text-white/65">
            {primaryNav
              .filter((n) => n.href !== "/contact")
              .map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:text-white transition-colors">
                    {n.label}
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/track" className="hover:text-white transition-colors">
                Track a delivery
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="font-display font-bold text-sm mb-4">Products</p>
          <ul className="space-y-2 text-sm text-white/65">
            {products.slice(0, 6).map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="hover:text-white transition-colors">
                  {p.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="hover:text-white transition-colors">
                View all &rarr;
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="font-display font-bold text-sm mb-4">Contact</p>
          <ul className="space-y-2 text-sm text-white/65">
            <li>{contactInfo.addressLine}</li>
            <li>
              <a href={contactInfo.phoneHref} className="hover:text-white transition-colors">
                {contactInfo.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${contactInfo.email}`} className="hover:text-white transition-colors break-all">
                {contactInfo.email}
              </a>
            </li>
          </ul>
          <Button asChild className="mt-6">
            <Link href="/request-quote">Request a Quote</Link>
          </Button>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-white/45">
          <p>&copy; {year} KRD Ventures Ltd. All rights reserved.</p>
          <Link href="/privacy" className="hover:text-white transition-colors">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
