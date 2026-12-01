"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trackingNumberSchema } from "@/lib/tracking-shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const schema = z.object({ number: trackingNumberSchema });
type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export function TrackingForm({ defaultNumber = "" }: { defaultNumber?: string }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { number: defaultNumber },
  });

  function onSubmit(values: FormOutput) {
    router.push(`/track?number=${encodeURIComponent(values.number)}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="tracking-number" className="sr-only">
        Tracking number
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          id="tracking-number"
          placeholder="Enter your tracking number"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          invalid={!!errors.number}
          aria-describedby={errors.number ? "tracking-number-error" : undefined}
          className="sm:flex-1 h-12"
          {...register("number")}
        />
        <Button type="submit" size="lg" disabled={isSubmitting}>
          Track delivery
        </Button>
      </div>
      {errors.number && (
        <p id="tracking-number-error" className="text-[0.78rem] text-red-600 mt-2">
          {errors.number.message}
        </p>
      )}
    </form>
  );
}
