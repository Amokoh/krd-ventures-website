"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Renders a real photo (from /public/images/...) if it exists, and falls back
 * to whatever `fallback` node is passed in if the file is missing or fails to
 * load. This means pages work correctly *before* KRD's real photography is
 * in place, and upgrade automatically the moment a matching file is dropped
 * into /public/images — no code changes required.
 */
export function PhotoOrFallback({
  src,
  alt,
  fallback,
  aspect,
  className,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  fallback: ReactNode;
  aspect?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return <>{fallback}</>;
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={aspect ? { aspectRatio: aspect } : undefined}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
        priority={priority}
        onError={() => setErrored(true)}
      />
    </div>
  );
}
