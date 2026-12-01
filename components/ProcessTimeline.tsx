"use client";

import { motion, useReducedMotion } from "framer-motion";

const STEPS = ["Procurement", "Sourcing", "Logistics", "Distribution", "Delivery"];

export function ProcessTimeline() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div>
      <div className="grid grid-cols-5 gap-2 mb-3">
        {STEPS.map((step, i) => (
          <div key={step} className="text-center">
            <motion.div
              initial={shouldReduceMotion ? undefined : { borderColor: "var(--border-strong)", backgroundColor: "var(--brand-surface)" }}
              whileInView={
                shouldReduceMotion
                  ? undefined
                  : { borderColor: "var(--brand-teal)", backgroundColor: "var(--brand-teal)" }
              }
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.4, delay: i * 0.18 + 0.3 }}
              className="w-2.5 h-2.5 rounded-full border-2 mx-auto mb-3"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--brand-surface)",
              }}
            />
            <p className="font-display font-bold text-xs md:text-sm text-brand-ink">{step}</p>
          </div>
        ))}
      </div>
      <div className="relative h-[2px] bg-border">
        <motion.div
          initial={{ width: "0%" }}
          whileInView={{ width: "100%" }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.4, ease: [0.22, 0.9, 0.3, 1] }}
          className="absolute inset-0 bg-brand-teal"
        />
      </div>
    </div>
  );
}
