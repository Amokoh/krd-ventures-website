"use client";

import { useEffect, useRef } from "react";

export function HeroGraphic() {
  const pathRef = useRef<SVGPathElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const path = pathRef.current;
    const pulse = pulseRef.current;
    if (!path || !pulse) return;

    const len = path.getTotalLength();
    let t = 0;
    let frame: number;

    function step() {
      t += 0.0035;
      if (t > 1) t = 0;
      const pt = path!.getPointAtLength(t * len);
      pulse!.setAttribute("cx", String(pt.x));
      pulse!.setAttribute("cy", String(pt.y));
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg viewBox="0 0 480 420" className="w-full h-auto" aria-hidden="true">
      <g opacity="0.5" stroke="var(--border-strong)" strokeWidth="1">
        <line x1="0" y1="60" x2="480" y2="60" />
        <line x1="0" y1="150" x2="480" y2="150" />
        <line x1="0" y1="240" x2="480" y2="240" />
        <line x1="0" y1="330" x2="480" y2="330" />
      </g>
      <path
        ref={pathRef}
        d="M30 340 C 120 340, 110 210, 200 210 S 300 90, 380 90 S 430 60, 450 40"
        fill="none"
        stroke="var(--brand-cobalt)"
        strokeWidth="2"
        strokeDasharray="6 7"
        opacity=".7"
      />
      <circle cx="30" cy="340" r="6" fill="var(--brand-navy)" />
      <circle cx="200" cy="210" r="6" fill="var(--brand-navy)" />
      <circle cx="380" cy="90" r="6" fill="var(--brand-navy)" />
      <circle cx="450" cy="40" r="7" fill="var(--brand-teal)" />
      <circle ref={pulseRef} cx="30" cy="340" r="5.5" fill="var(--brand-teal)" />
      <g transform="translate(120,250)">
        <rect width="70" height="52" rx="2" fill="var(--brand-surface)" stroke="var(--border-strong)" />
        <rect width="70" height="14" fill="var(--brand-tealSoft)" />
        <line x1="0" y1="26" x2="70" y2="26" stroke="var(--border)" />
        <line x1="35" y1="14" x2="35" y2="52" stroke="var(--border)" />
      </g>
      <g transform="translate(250,120)">
        <rect width="86" height="60" rx="2" fill="var(--brand-surface)" stroke="var(--border-strong)" />
        <rect width="86" height="16" fill="var(--brand-cobalt)" opacity=".18" />
        <line x1="0" y1="30" x2="86" y2="30" stroke="var(--border)" />
        <line x1="43" y1="16" x2="43" y2="60" stroke="var(--border)" />
        <line x1="0" y1="45" x2="86" y2="45" stroke="var(--border)" />
      </g>
      <g transform="translate(300,290)" opacity=".9">
        <rect width="120" height="4" fill="var(--border-strong)" />
        <rect y="10" width="120" height="4" fill="var(--border-strong)" />
        <rect y="20" width="80" height="4" fill="var(--border-strong)" />
      </g>
    </svg>
  );
}
