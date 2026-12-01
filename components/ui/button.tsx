import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-display font-bold text-xs uppercase tracking-wide transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-teal text-white shadow-sm hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-10px_rgba(15,138,114,0.55)]",
        secondary:
          "border border-border-strong text-brand-ink bg-transparent hover:border-brand-teal hover:bg-brand-tealSoft",
        ghostOnNavy:
          "border border-white/15 text-white bg-transparent hover:border-brand-teal hover:bg-brand-teal/20",
        link: "text-brand-teal underline-offset-4 hover:underline normal-case font-semibold",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[0.7rem]",
        lg: "h-12 px-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
