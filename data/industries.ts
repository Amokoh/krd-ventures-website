import type { IconName } from "@/components/icons";

export type Industry = {
  slug: string;
  title: string;
  icon: IconName;
  desc: string;
  productSlugs: string[];
  /** Path to a real photo in /public/images/industries/. Falls back to the icon if missing. */
  image: string;
};

export const industries: Industry[] = [
  {
    slug: "corporate",
    title: "Corporate",
    icon: "building",
    desc: "Office supplies, ICT, furniture and corporate wear for everyday business operations.",
    productSlugs: ["office-stationery", "ict-electronics", "furniture-office", "corporate-wear"],
    image: "/images/industries/corporate.jpg",
  },
  {
    slug: "healthcare",
    title: "Healthcare",
    icon: "cross",
    desc: "Medical equipment, clinical supplies, PPE and sanitation for hospitals and clinics.",
    productSlugs: ["medical-healthcare", "ppe-safety", "cleaning-hygiene"],
    image: "/images/industries/healthcare.jpg",
  },
  {
    slug: "education",
    title: "Education",
    icon: "book",
    desc: "Stationery, uniforms, ICT and institutional supplies for schools and training centres.",
    productSlugs: ["office-stationery", "corporate-wear", "ict-electronics"],
    image: "/images/industries/education.jpg",
  },
  {
    slug: "construction",
    title: "Construction",
    icon: "crane",
    desc: "Construction materials, hardware, electrical and plumbing supplies for building projects.",
    productSlugs: ["construction-hardware", "ppe-safety"],
    image: "/images/industries/construction.jpg",
  },
  {
    slug: "industrial",
    title: "Industrial",
    icon: "gear",
    desc: "Engineering equipment, spare parts, chemicals and workshop supplies for heavy operations.",
    productSlugs: ["industrial-engineering", "ppe-safety"],
    image: "/images/industries/industrial.jpg",
  },
];
