import type { MetadataRoute } from "next";
import { indexingAllowed, siteConfig } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  // Until ALLOW_INDEXING=true, ask every crawler to stay out entirely.
  if (!indexingAllowed) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
