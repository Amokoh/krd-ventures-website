"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { COUNTRIES } from "@/data/countries";
import {
  DANGEROUS_GOODS,
  DANGEROUS_LABELS,
  SERVICE_LABELS,
  SERVICE_MODES,
  shipmentRequestSchema,
  type ServiceMode,
  type ShipmentRequestValues,
} from "@/lib/shipment-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function ShipmentRequestForm({ defaultService }: { defaultService?: string }) {
  const [state, setState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const initialService = (SERVICE_MODES as readonly string[]).includes(defaultService ?? "")
    ? (defaultService as ServiceMode)
    : ("" as never);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ShipmentRequestValues>({
    resolver: zodResolver(shipmentRequestSchema),
    defaultValues: {
      fullName: "",
      company: "",
      email: "",
      phone: "",
      service: initialService,
      originCountry: "",
      originCity: "",
      destinationCountry: "",
      destinationCity: "",
      cargo: "",
      packages: "",
      weightKg: "",
      dimensions: "",
      dangerousGoods: "" as never,
      pickupDate: "",
      additional: "",
      website: "",
    },
  });

  async function onSubmit(values: ShipmentRequestValues) {
    setState("submitting");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/shipment-request", {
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

  if (state === "success") {
    return (
      <div className="border border-border rounded-sm p-8 md:p-10 bg-brand-tealSoft max-w-3xl">
        <p className="font-display font-bold text-xl text-brand-ink mb-2">Shipment request received</p>
        <p className="text-brand-inkSoft leading-relaxed">
          Thank you. The KRD Ventures team will review your request and reply with a quotation. Once your shipment is
          booked, you&apos;ll be given a tracking number to follow it on our{" "}
          <Link href="/track" className="text-brand-teal font-semibold underline underline-offset-2">
            tracking page
          </Link>
          .
        </p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            reset();
            setState("idle");
          }}
        >
          Request another shipment
        </Button>
      </div>
    );
  }

  const err = (key: keyof ShipmentRequestValues) =>
    errors[key]?.message ? <p className="text-[0.78rem] text-red-600 mt-1.5">{String(errors[key]?.message)}</p> : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-10">
      {/* Honeypot: invisible to people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <fieldset className="space-y-5">
        <legend className="font-display font-bold text-lg text-brand-ink mb-1">Your details</legend>
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <Label htmlFor="fullName">Full name *</Label>
            <Input id="fullName" invalid={!!errors.fullName} {...register("fullName")} />
            {err("fullName")}
          </div>
          <div>
            <Label htmlFor="company">Company</Label>
            <Input id="company" invalid={!!errors.company} {...register("company")} />
            {err("company")}
          </div>
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
            {err("email")}
          </div>
          <div>
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" type="tel" autoComplete="tel" invalid={!!errors.phone} {...register("phone")} />
            {err("phone")}
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display font-bold text-lg text-brand-ink mb-1">Service</legend>
        <div className="max-w-sm">
          <Label htmlFor="service">How would you like it moved? *</Label>
          <NativeSelect id="service" invalid={!!errors.service} {...register("service")}>
            <option value="">Select a service</option>
            {SERVICE_MODES.map((m) => (
              <option key={m} value={m}>
                {SERVICE_LABELS[m]}
              </option>
            ))}
          </NativeSelect>
          {err("service")}
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display font-bold text-lg text-brand-ink mb-1">Route</legend>
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <Label htmlFor="originCountry">Collect from: country *</Label>
            <NativeSelect id="originCountry" invalid={!!errors.originCountry} {...register("originCountry")}>
              <option value="">Select a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </NativeSelect>
            {err("originCountry")}
          </div>
          <div>
            <Label htmlFor="originCity">Collect from: city or town *</Label>
            <Input id="originCity" invalid={!!errors.originCity} {...register("originCity")} />
            {err("originCity")}
          </div>
          <div>
            <Label htmlFor="destinationCountry">Deliver to: country *</Label>
            <NativeSelect id="destinationCountry" invalid={!!errors.destinationCountry} {...register("destinationCountry")}>
              <option value="">Select a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </NativeSelect>
            {err("destinationCountry")}
          </div>
          <div>
            <Label htmlFor="destinationCity">Deliver to: city or town *</Label>
            <Input id="destinationCity" invalid={!!errors.destinationCity} {...register("destinationCity")} />
            {err("destinationCity")}
          </div>
        </div>
        <p className="text-[0.82rem] text-brand-inkSoft">
          A city or town is enough for now. We&apos;ll confirm exact addresses when we reply.
        </p>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display font-bold text-lg text-brand-ink mb-1">Cargo</legend>
        <div>
          <Label htmlFor="cargo">What are you shipping? *</Label>
          <Textarea
            id="cargo"
            rows={4}
            placeholder="e.g. 20 pallets of packaged tea, or 3 laptops and a printer"
            invalid={!!errors.cargo}
            {...register("cargo")}
          />
          {err("cargo")}
        </div>
        <div className="grid sm:grid-cols-3 gap-5">
          <div>
            <Label htmlFor="packages">Number of packages</Label>
            <Input id="packages" inputMode="numeric" invalid={!!errors.packages} {...register("packages")} />
            {err("packages")}
          </div>
          <div>
            <Label htmlFor="weightKg">Total weight (kg)</Label>
            <Input id="weightKg" inputMode="decimal" invalid={!!errors.weightKg} {...register("weightKg")} />
            {err("weightKg")}
          </div>
          <div>
            <Label htmlFor="dimensions">Dimensions</Label>
            <Input id="dimensions" placeholder="e.g. 120 × 80 × 100 cm" invalid={!!errors.dimensions} {...register("dimensions")} />
            {err("dimensions")}
          </div>
        </div>
        <div className="max-w-sm">
          <Label htmlFor="dangerousGoods">Does it include dangerous goods? *</Label>
          <NativeSelect id="dangerousGoods" invalid={!!errors.dangerousGoods} {...register("dangerousGoods")}>
            <option value="">Select</option>
            {DANGEROUS_GOODS.map((d) => (
              <option key={d} value={d}>
                {DANGEROUS_LABELS[d]}
              </option>
            ))}
          </NativeSelect>
          <p className="text-[0.78rem] text-brand-inkSoft mt-1.5">
            For example batteries, flammable liquids, chemicals or pressurised items. Carriers need to know up front.
          </p>
          {err("dangerousGoods")}
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display font-bold text-lg text-brand-ink mb-1">Timing and notes</legend>
        <div className="max-w-sm">
          <Label htmlFor="pickupDate">Preferred pickup date</Label>
          <Input id="pickupDate" type="date" invalid={!!errors.pickupDate} {...register("pickupDate")} />
          {err("pickupDate")}
        </div>
        <div>
          <Label htmlFor="additional">Anything else we should know?</Label>
          <Textarea id="additional" rows={3} invalid={!!errors.additional} {...register("additional")} />
          {err("additional")}
        </div>
      </fieldset>

      {state === "error" && errorMessage && (
        <div role="alert" className="border border-red-300 bg-red-50 rounded-sm px-4 py-3">
          <p className="text-[0.85rem] text-red-700">{errorMessage}</p>
        </div>
      )}

      <div>
        <Button type="submit" size="lg" disabled={state === "submitting"}>
          {state === "submitting" ? "Submitting..." : "Request a shipment"}
        </Button>
        <p className="text-[0.82rem] text-brand-inkSoft mt-4 max-w-[60ch]">
          This is a request, not a booking. KRD will review it and reply with a quotation before anything is arranged.
        </p>
      </div>
    </form>
  );
}
