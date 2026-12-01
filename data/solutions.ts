import type { IconName } from "@/components/icons";

export type Solution = {
  slug: string;
  title: string;
  icon: IconName;
  short: string;
  long: string;
};

export const solutions: Solution[] = [
  {
    slug: "logistics",
    title: "Logistics",
    icon: "truck",
    short:
      "KRD Ventures engineers freight and transportation solutions designed to move critical assets securely and efficiently.",
    long: "We coordinate freight and transportation so critical assets move securely and on schedule. Route planning and shipment tracking are handled end-to-end, reducing the coordination burden on your own team and keeping delivery timelines predictable.",
  },
  {
    slug: "import-export",
    title: "Import & Export",
    icon: "globe",
    short:
      "KRD Ventures supports cross-border sourcing and trade activities while navigating international requirements.",
    long: "We support cross-border sourcing and trade, helping partners navigate the documentation and compliance requirements that come with international procurement — so goods keep moving instead of stalling at the border.",
  },
  {
    slug: "distribution",
    title: "Distribution",
    icon: "warehouse",
    short: "KRD Ventures provides distribution solutions designed to move goods efficiently from source to destination.",
    long: "From warehouse to final destination, our distribution network is built to move goods efficiently across multiple sites — reducing last-mile delays and keeping inventory where it needs to be.",
  },
  {
    slug: "procurement-supplies",
    title: "Procurement & Supplies",
    icon: "clipboard",
    short:
      "KRD Ventures provides sourcing and procurement solutions across multiple institutional, commercial and industrial categories.",
    long: "We source and procure across ten product categories spanning institutional, commercial and industrial needs — consolidating what would otherwise be a fragmented vendor list into a single, accountable supply relationship.",
  },
];
