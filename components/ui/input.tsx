import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, invalid, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        aria-invalid={invalid}
        className={cn(
          "flex h-11 w-full rounded-sm border border-border-strong bg-brand-surface px-3.5 py-2 text-sm text-brand-ink placeholder:text-brand-inkSoft/70 transition-colors",
          "focus-visible:outline-none focus-visible:border-brand-teal focus-visible:ring-2 focus-visible:ring-brand-tealSoft",
          "disabled:cursor-not-allowed disabled:opacity-50",
          invalid && "border-red-600 focus-visible:border-red-600 focus-visible:ring-red-100",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
