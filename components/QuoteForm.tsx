"use client";

import { useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  quoteFormSchema,
  QUOTE_CATEGORIES,
  MAX_ATTACHMENT_BYTES,
  type QuoteFormValues,
} from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function QuoteForm({ defaultCategory }: { defaultCategory?: string }) {
  const [state, setState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialCategory = QUOTE_CATEGORIES.includes(defaultCategory as (typeof QUOTE_CATEGORIES)[number])
    ? (defaultCategory as string)
    : undefined;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      fullName: "",
      company: "",
      email: "",
      phone: "",
      category: initialCategory ?? "",
      requirements: "",
      quantity: "",
      location: "",
      additional: "",
      website: "",
    },
  });

  async function onSubmit(values: QuoteFormValues, file: File | undefined) {
    setAttachmentError(null);

    if (file && file.size > MAX_ATTACHMENT_BYTES) {
      setAttachmentError(
        `That file is too large — please keep attachments under ${MAX_ATTACHMENT_BYTES / (1024 * 1024)}MB.`
      );
      return;
    }

    setState("submitting");
    setErrorMessage(null);

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });
    if (file) formData.append("attachment", file);

    try {
      const res = await fetch("/api/quote-request", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error || "Something went wrong. Please try again.");
        setState("error");
        return;
      }

      setState("success");
    } catch {
      setErrorMessage("Couldn't reach the server. Check your connection and try again.");
      setState("error");
    }
  }

  function startOver() {
    reset();
    if (fileInputRef.current) fileInputRef.current.value = "";
    setState("idle");
    setErrorMessage(null);
  }

  if (state === "success") {
    return (
      <div className="border border-border rounded-sm p-10 bg-brand-tealSoft">
        <p className="font-display font-bold text-xl text-brand-ink mb-2">Quote request received</p>
        <p className="text-brand-inkSoft">
          Thank you — a member of the KRD Ventures team will follow up with a quotation shortly.
        </p>
        <Button variant="secondary" className="mt-6" onClick={startOver}>
          Submit another request
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const file = fileInputRef.current?.files?.[0];
        void handleSubmit((values) => onSubmit(values, file))(e);
      }}
      noValidate
      className="max-w-3xl"
    >
      {/* Honeypot: invisible to people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <div>
          <Label htmlFor="fullName">Full Name *</Label>
          <Input id="fullName" invalid={!!errors.fullName} {...register("fullName")} />
          {errors.fullName && <FieldError message={errors.fullName.message} />}
        </div>
        <div>
          <Label htmlFor="company">Company *</Label>
          <Input id="company" invalid={!!errors.company} {...register("company")} />
          {errors.company && <FieldError message={errors.company.message} />}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input id="email" type="email" invalid={!!errors.email} {...register("email")} />
          {errors.email && <FieldError message={errors.email.message} />}
        </div>
        <div>
          <Label htmlFor="phone">Phone *</Label>
          <Input id="phone" type="tel" invalid={!!errors.phone} {...register("phone")} />
          {errors.phone && <FieldError message={errors.phone.message} />}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <div>
          <Label htmlFor="category">Product / Service Category *</Label>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="category" invalid={!!errors.category}>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {QUOTE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.category && <FieldError message={errors.category.message} />}
        </div>
        <div>
          <Label htmlFor="quantity">Quantity</Label>
          <Input id="quantity" placeholder="e.g. 200 units" {...register("quantity")} />
        </div>
      </div>

      <div className="mb-5">
        <Label htmlFor="requirements">Requirements *</Label>
        <Textarea
          id="requirements"
          rows={4}
          placeholder="Describe what you need"
          invalid={!!errors.requirements}
          {...register("requirements")}
        />
        {errors.requirements && <FieldError message={errors.requirements.message} />}
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <div>
          <Label htmlFor="location">Preferred Delivery Location</Label>
          <Input id="location" {...register("location")} />
        </div>
        <div>
          <Label htmlFor="attachment">Attachment</Label>
          <Input id="attachment" type="file" ref={fileInputRef} />
          {attachmentError && <FieldError message={attachmentError} />}
        </div>
      </div>

      <div className="mb-8">
        <Label htmlFor="additional">Additional Information</Label>
        <Textarea id="additional" rows={3} {...register("additional")} />
      </div>

      {state === "error" && errorMessage && (
        <div className="mb-5 border border-red-300 bg-red-50 rounded-sm px-4 py-3">
          <p className="text-[0.85rem] text-red-700">{errorMessage}</p>
        </div>
      )}

      <Button type="submit" disabled={state === "submitting"}>
        {state === "submitting" ? "Submitting..." : "Request a Quote"}
      </Button>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.78rem] text-red-600 mt-1.5">{message}</p>;
}
