"use client";

import { Button, type ButtonProps } from "@/components/ui/button";

/** Submit button that asks "are you sure?" first — used for destructive actions. */
export function ConfirmButton({ message, children, ...props }: ButtonProps & { message: string }) {
  return (
    <Button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
