"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { primaryNav } from "@/data/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-transparent transition-colors duration-300",
        scrolled && "border-border bg-brand-bg/90 backdrop-blur-md"
      )}
    >
      <div className="mx-auto max-w-[1240px] px-6 md:px-10 flex items-center justify-between h-20">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark />
          <span className="font-display font-extrabold tracking-tight text-lg text-brand-ink">
            KRD <span className="text-brand-teal">VENTURES</span>
          </span>
        </Link>

        <nav className="hidden xl:flex items-center gap-7" aria-label="Primary">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "font-display font-semibold text-[0.82rem] tracking-wide uppercase relative py-2 transition-colors",
                pathname === item.href
                  ? "text-brand-ink"
                  : "text-brand-inkSoft hover:text-brand-ink"
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute left-0 right-0 -bottom-0.5 h-0.5 bg-brand-teal origin-left transition-transform duration-200",
                  pathname === item.href ? "scale-x-100" : "scale-x-0"
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="hidden xl:block">
          <Button asChild>
            <Link href="/request-quote">Request a Quote</Link>
          </Button>
        </div>

        <button
          className="xl:hidden p-2"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 6h18M3 12h18M3 18h18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 0.9, 0.3, 1] }}
            className="fixed inset-0 z-[60] bg-brand-navy flex flex-col"
          >
            <div className="mx-auto max-w-[1240px] w-full px-6 flex items-center justify-between h-20">
              <span className="font-display font-extrabold text-lg text-white">
                KRD <span className="text-brand-teal">VENTURES</span>
              </span>
              <button
                className="p-2"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="#fff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <nav className="flex flex-col mt-4 px-6" aria-label="Mobile">
              {primaryNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-display font-bold text-2xl text-white py-4 border-b border-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <Button asChild className="mt-6 justify-center">
                <Link href="/request-quote" onClick={() => setMenuOpen(false)}>
                  Request a Quote
                </Link>
              </Button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function BrandMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="18" stroke="var(--brand-cobalt)" strokeWidth="1.4" opacity=".55" />
      <path d="M8 24c4-6 10-9 16-9" stroke="var(--brand-cobalt)" strokeWidth="1.4" opacity=".55" fill="none" />
      <path d="M8 24c4 6 10 9 16 9" stroke="var(--brand-cobalt)" strokeWidth="1.4" opacity=".55" fill="none" />
      <path d="M12 24 L30 15 L24 24 L30 33 Z" fill="var(--brand-teal)" />
    </svg>
  );
}
