export type Value = {
  n: string;
  title: string;
  desc: string;
};

export const values: Value[] = [
  {
    n: "01",
    title: "Adaptive Scalability",
    desc: "Flexible procurement frameworks that absorb market fluctuations and support enterprise expansion.",
  },
  {
    n: "02",
    title: "Structural Reliability",
    desc: "Consistent supply chain execution so critical project milestones stay undisturbed.",
  },
  {
    n: "03",
    title: "Customer Satisfaction",
    desc: "Prioritizing your unique needs with exceptional service and tailored products.",
  },
  {
    n: "04",
    title: "Operational Efficacy",
    desc: "Streamlined distribution to accelerate turnaround times and minimize overhead costs.",
  },
  {
    n: "05",
    title: "Stringent Compliance",
    desc: "Superior standards, combining premium quality with competitive pricing.",
  },
];

export type WhyKrdPoint = {
  title: string;
  icon: "network" | "shield" | "chart" | "blocks" | "coin";
  desc: string;
};

export const whyKrd: WhyKrdPoint[] = [
  {
    title: "Consolidated Vendor Networks",
    icon: "network",
    desc: "Centralized procurement through connected supplier networks — one relationship instead of many.",
  },
  {
    title: "Risk Mitigation Protocols",
    icon: "shield",
    desc: "Proactive frameworks designed to reduce supply-chain disruption before it reaches you.",
  },
  {
    title: "Data-Driven Execution",
    icon: "chart",
    desc: "Smarter forecasting and inventory planning based on real demand patterns.",
  },
  {
    title: "Scalable Infrastructure",
    icon: "blocks",
    desc: "Solutions capable of supporting your organization as it grows.",
  },
  {
    title: "Cost-Efficiency Optimization",
    icon: "coin",
    desc: "Efficient sourcing and logistics designed to improve operational costs.",
  },
];
