/**
 * Canonical site URL. Set SITE_URL in the hosting environment (e.g. https://www.example.co.ke);
 * the fallback below is a placeholder and only matters until a real domain is connected.
 */
function resolveSiteUrl() {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) return "https://www.krdventures.co.ke";
  return (/^https?:\/\//.test(raw) ? raw : `https://${raw}`).replace(/\/+$/, "");
}

/**
 * Search engines are told to stay away unless ALLOW_INDEXING=true. This keeps
 * staging/preview deployments (and a not-yet-launched production site) out of
 * Google. Set it on the production environment at launch.
 */
export const indexingAllowed = process.env.ALLOW_INDEXING === "true";

export const siteConfig = {
  name: "KRD Ventures",
  legalName: "KRD Ventures Ltd",
  tagline: "Procurement • Logistics • Distribution",
  description:
    "KRD Ventures provides procurement, logistics, distribution, import and export and supply solutions for institutional, commercial and industrial organizations.",
  url: resolveSiteUrl(),
};

export const contactInfo = {
  addressLine: "KIPRO Centre, Westlands",
  city: "Nairobi, Kenya",
  phoneDisplay: "+254 711 277 993",
  phoneHref: "tel:+254711277993",
  email: "info.krdventuresltd254@gmail.com",
  // Not supplied in the company profile. The Contact page hides each of these
  // until a value is set — e.g. businessHours: "Mon–Fri, 8:00–17:00"
  // (use \n for multiple lines).
  businessHours: null as string | null,
  // Google Maps → Share → Embed a map → copy the src="..." URL from the iframe.
  mapEmbedUrl: null as string | null,
};

export type NavItem = {
  label: string;
  href: string;
};

export const primaryNav: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Solutions", href: "/solutions" },
  { label: "Shipping", href: "/shipping" },
  { label: "Products", href: "/products" },
  { label: "Why KRD", href: "/why-krd" },
  { label: "Industries", href: "/industries" },
  { label: "Contact", href: "/contact" },
];
