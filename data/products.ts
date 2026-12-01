import type { IconName } from "@/components/icons";

export type Product = {
  slug: string;
  title: string;
  icon: IconName;
  desc: string;
  items: string[];
  users: string[];
  /** Matches the label used in the Request a Quote category dropdown. */
  quoteCategory: string;
  /**
   * Path to a real photo in /public/images/products/. Optional — if the file
   * isn't there yet, the card falls back to the icon treatment automatically.
   */
  image: string;
};

export const products: Product[] = [
  {
    slug: "office-stationery",
    title: "Office Supplies & Stationery",
    icon: "pen",
    desc: "Comprehensive office supplies and stationery to keep workplaces organized and running.",
    items: [
      "Printing paper",
      "Desk accessories",
      "Toners",
      "Pens",
      "Filing solutions",
      "Custom branding materials",
    ],
    users: ["Businesses", "Schools", "Government facilities"],
    quoteCategory: "Office Supplies",
    image: "/images/products/office-stationery.jpg",
  },
  {
    slug: "corporate-wear",
    title: "Uniforms & Corporate Wear",
    icon: "shirt",
    desc: "Tailored corporate wear and uniform solutions for diverse sectors.",
    items: [
      "School uniforms",
      "Healthcare attire",
      "Hospitality garments",
      "Protective workwear",
      "Custom branded apparel",
    ],
    users: ["Schools", "Healthcare facilities", "Hospitality businesses", "Corporates"],
    quoteCategory: "Corporate Wear",
    image: "/images/products/corporate-wear.jpg",
  },
  {
    slug: "ict-electronics",
    title: "ICT Equipment & Electronics",
    icon: "chip",
    desc: "Reliable information and communication technology equipment for modern organizations.",
    items: [
      "Computers",
      "Laptops",
      "Networking equipment",
      "Printers",
      "Software",
      "Telecommunications devices",
      "CCTV security systems",
    ],
    users: ["Corporate offices", "Institutions", "Commercial premises"],
    quoteCategory: "ICT",
    image: "/images/products/ict-electronics.jpg",
  },
  {
    slug: "ppe-safety",
    title: "PPE & Safety Equipment",
    icon: "hardhat",
    desc: "Extensive personal protective equipment to prioritize workplace safety.",
    items: [
      "Helmets",
      "Safety boots",
      "Reflective jackets",
      "Industrial workwear",
      "First aid kits",
      "Fire safety equipment",
      "Respirators",
      "Gloves",
    ],
    users: ["Construction sites", "Industrial facilities", "Manufacturing plants"],
    quoteCategory: "PPE & Safety",
    image: "/images/products/ppe-safety.jpg",
  },
  {
    slug: "construction-hardware",
    title: "Construction & Hardware Materials",
    icon: "brick",
    desc: "Dependable construction materials and premium hardware supplies for building projects.",
    items: [
      "Cement",
      "Structural steel",
      "Plumbing materials",
      "Electrical supplies",
      "Paints",
      "Hand tools",
      "Power equipment",
    ],
    users: ["Construction firms", "Contractors", "Developers"],
    quoteCategory: "Construction",
    image: "/images/products/construction-hardware.jpg",
  },
  {
    slug: "medical-healthcare",
    title: "Medical & Healthcare Supplies",
    icon: "cross",
    desc: "Specialized medical equipment and essential clinical supplies for healthcare delivery.",
    items: [
      "Hospital equipment",
      "Surgical instruments",
      "Pharmaceuticals",
      "Laboratory supplies",
      "Sanitization products",
      "Healthcare PPE",
    ],
    users: ["Hospitals", "Clinics", "Laboratories"],
    quoteCategory: "Medical & Healthcare",
    image: "/images/products/medical-healthcare.jpg",
  },
  {
    slug: "cleaning-hygiene",
    title: "Cleaning & Hygiene Supplies",
    icon: "spray",
    desc: "Professional cleaning and hygiene supplies for commercial facility maintenance.",
    items: ["Detergents", "Tissue products", "Sanitization solutions", "Waste bins", "Cleaning machines"],
    users: ["Facilities management", "Offices", "Institutions"],
    quoteCategory: "Cleaning & Hygiene",
    image: "/images/products/cleaning-hygiene.jpg",
  },
  {
    slug: "food-beverage",
    title: "Food & Beverage Supplies",
    icon: "cup",
    desc: "Dependable food and beverage supply solutions for corporate hospitality.",
    items: [
      "Dry foods",
      "Cereals",
      "Packaged snacks",
      "Kitchen consumables",
      "Drinking water",
      "Soft drinks",
      "Tea supplies",
    ],
    users: ["Corporate offices", "Institutions", "Hospitality outlets"],
    quoteCategory: "Food & Beverage",
    image: "/images/products/food-beverage.jpg",
  },
  {
    slug: "furniture-office",
    title: "Furniture & Office Supplies",
    icon: "chair",
    desc: "Ergonomic furniture and modern office solutions for productive spaces.",
    items: ["Office chairs", "Desks", "Meeting room furniture", "Storage cabinets"],
    users: ["Corporate offices", "Institutions"],
    quoteCategory: "Furniture",
    image: "/images/products/furniture-office.jpg",
  },
  {
    slug: "industrial-engineering",
    title: "Industrial & Engineering Supplies",
    icon: "gear",
    desc: "Robust industrial supplies and technical hardware for manufacturing and engineering.",
    items: [
      "Mechanical tools",
      "Heavy electrical equipment",
      "Industrial chemicals",
      "Spare parts",
      "Workshop consumables",
    ],
    users: ["Manufacturing plants", "Engineering firms", "Heavy commercial sectors"],
    quoteCategory: "Industrial & Engineering",
    image: "/images/products/industrial-engineering.jpg",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
