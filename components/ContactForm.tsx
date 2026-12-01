"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormValues } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [state, setState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  async function onSubmit(values: ContactFormValues) {
    setState("submitting");
    setErrorMessage(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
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
    setState("idle");
    setErrorMessage(null);
  }

  if (state === "success") {
    return (
      <div className="border border-border rounded-sm p-8 bg-brand-tealSoft">
        <p className="font-display font-bold text-lg text-brand-ink mb-2">Message received</p>
        <p className="text-brand-inkSoft">Thanks — we&apos;ll get back to you shortly.</p>
        <Button variant="secondary" className="mt-5" onClick={startOver}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Honeypot: invisible to people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" invalid={!!errors.name} {...register("name")} />
          {errors.name && <p className="text-[0.78rem] text-red-600 mt-1.5">{errors.name.message}</p>}
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" invalid={!!errors.email} {...register("email")} />
          {errors.email && <p className="text-[0.78rem] text-red-600 mt-1.5">{errors.email.message}</p>}
        </div>
      </div>
      <div className="mb-5">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" rows={5} invalid={!!errors.message} {...register("message")} />
        {errors.message && <p className="text-[0.78rem] text-red-600 mt-1.5">{errors.message.message}</p>}
      </div>

      {state === "error" && errorMessage && (
        <div className="mb-5 border border-red-300 bg-red-50 rounded-sm px-4 py-3">
          <p className="text-[0.85rem] text-red-700">{errorMessage}</p>
        </div>
      )}

      <Button type="submit" disabled={state === "submitting"}>
        {state === "submitting" ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}
