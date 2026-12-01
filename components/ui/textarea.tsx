import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid}
        className={cn(
          "flex w-full rounded-sm border border-border-strong bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-inkSoft/70 transition-colors",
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
Textarea.displayName = "Textarea";

export { Textarea };
