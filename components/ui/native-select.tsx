import * as React from "react";
import { cn } from "@/lib/utils";

/** A plain <select> styled like Input — posts natively with server-action forms. */
const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }
>(({ className, invalid, children, ...props }, ref) => (
  <select
    ref={ref}
    aria-invalid={invalid}
    className={cn(
      "flex h-11 w-full rounded-sm border border-border-strong bg-brand-surface px-3 py-2 text-sm text-brand-ink transition-colors",
      "focus-visible:outline-none focus-visible:border-brand-teal focus-visible:ring-2 focus-visible:ring-brand-tealSoft",
      "disabled:cursor-not-allowed disabled:opacity-50",
      invalid && "border-red-600",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
NativeSelect.displayName = "NativeSelect";

export { NativeSelect };
