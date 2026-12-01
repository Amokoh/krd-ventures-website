"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Copies a path (e.g. /track?number=...) as a full URL on this site. */
export function CopyLinkButton({ path, label = "Copy tracking link" }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", `${window.location.origin}${path}`);
    }
  }

  return (
    <Button type="button" variant="secondary" size="sm" onClick={copy}>
      {copied ? "Copied" : label}
    </Button>
  );
}
