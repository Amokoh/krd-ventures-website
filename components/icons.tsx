import type { SVGProps } from "react";

export type IconName =
  | "truck"
  | "globe"
  | "warehouse"
  | "clipboard"
  | "pen"
  | "shirt"
  | "chip"
  | "hardhat"
  | "brick"
  | "cross"
  | "spray"
  | "cup"
  | "chair"
  | "gear"
  | "network"
  | "shield"
  | "chart"
  | "blocks"
  | "coin"
  | "building"
  | "book"
  | "crane"
  | "plane"
  | "ship";

const paths: Record<IconName, React.ReactNode> = {
  truck: (
    <>
      <path d="M2 16V7a1 1 0 0 1 1-1h11v10" />
      <path d="M14 10h5l3 3.5V16h-8" />
      <circle cx="7" cy="18" r="1.7" />
      <circle cx="18" cy="18" r="1.7" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.8 2.7 4 5.7 4 9s-1.2 6.3-4 9c-2.8-2.7-4-5.7-4-9s1.2-6.3 4-9z" />
    </>
  ),
  warehouse: (
    <>
      <path d="M3 10 12 4l9 6v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="1.4" />
      <rect x="9" y="2.4" width="6" height="3.2" rx="1" />
      <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20l1-4.2L15.8 5a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.2 19z" />
      <path d="M13.5 7.3l3.2 3.2" />
    </>
  ),
  shirt: <path d="M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3-2 2h-4z" />,
  chip: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.2" />
      <path d="M9 7V3M15 7V3M9 21v-4M15 21v-4M7 9H3M7 15H3M21 9h-4M21 15h-4" />
    </>
  ),
  hardhat: (
    <>
      <path d="M4 16a8 8 0 0 1 16 0z" />
      <path d="M2 16h20" />
      <path d="M12 5v3" />
    </>
  ),
  brick: <path d="M3 8h8v4H3zM13 8h8v4h-8zM7 12v4h8v-4" />,
  cross: (
    <>
      <path d="M12 4v16M4 12h16" strokeLinecap="round" />
      <rect x="4" y="4" width="16" height="16" rx="3" />
    </>
  ),
  spray: (
    <>
      <path d="M9 8h4l1-3h-6z" />
      <rect x="7" y="8" width="7" height="12" rx="1.4" />
      <path d="M17 6l2-1M18 9h2.4M17 12l2 1" strokeLinecap="round" />
    </>
  ),
  cup: (
    <>
      <path d="M5 8h11v6a5.5 5.5 0 0 1-5.5 5.5h0A5.5 5.5 0 0 1 5 14z" />
      <path d="M16 9.5h1.6a2.4 2.4 0 0 1 0 4.8H16" />
      <path d="M8 5.2c0-.8.6-1 .6-1.8M11 5.2c0-.8.6-1 .6-1.8" />
    </>
  ),
  chair: (
    <>
      <path d="M6 4h12l-1 8H7z" />
      <path d="M6 12l-1.5 8M18 12l1.5 8M7.5 12v0M16.5 12v0" />
      <path d="M6.5 16h11" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3v2.4M12 18.6V21M21 12h-2.4M5.4 12H3M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6" />
    </>
  ),
  network: (
    <>
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="18" r="2" />
      <path d="M12 7v5M12 12 6.5 16.5M12 12l5.5 4.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M4 20h16" />,
  blocks: (
    <>
      <rect x="3" y="10" width="7" height="7" />
      <rect x="14" y="10" width="7" height="7" />
      <rect x="8.5" y="3" width="7" height="7" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v9M9.3 15.2c0 1.2 1.2 1.8 2.7 1.8s2.7-.6 2.7-1.9c0-2.7-5.4-1.2-5.4-3.9 0-1.3 1.2-1.9 2.7-1.9s2.7.6 2.7 1.8" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="16" height="18" />
      <path d="M8 7h1.4M14.6 7H16M8 11h1.4M14.6 11H16M8 15h1.4M14.6 15H16M10 21v-4h4v4" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z" />
      <path d="M4 5.5v15.5" />
    </>
  ),
  plane: (
    <path d="M12 2c.8 0 1.5 1 1.5 2.5V9l8 4.5V16l-8-2v4l2 1.5V22l-3.5-1L8.5 22v-1.5l2-1.5v-4l-8 2v-2.5l8-4.5V4.5C10.5 3 11.2 2 12 2z" />
  ),
  ship: (
    <>
      <path d="M3 16l1.8 3.5h14.4L21 16z" />
      <path d="M6 16V10h12v6" />
      <path d="M9 10V7h6v3M12 7V4" />
    </>
  ),
  crane: (
    <>
      <path d="M4 21V9l10-6v6M14 3l6 6h-6" />
      <path d="M4 9h10M20 9v7M20 16l-3 5M20 16l3 5" strokeLinecap="round" />
    </>
  ),
};

export function Icon({
  name,
  className,
  ...props
}: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
