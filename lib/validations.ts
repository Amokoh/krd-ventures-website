import { z } from "zod";

export const quoteFormSchema = z.object({
  fullName: z.string().min(1, "Please enter your full name."),
  company: z.string().min(1, "Please enter your company name."),
  email: z.string().min(1, "Please enter your email address.").email("Please enter a valid email address."),
  phone: z.string().min(6, "Please enter a valid phone number."),
  category: z.string().min(1, "Please select a category."),
  requirements: z.string().min(1, "Please describe your requirements."),
  quantity: z.string().optional(),
  location: z.string().optional(),
  additional: z.string().optional(),
  /** Honeypot — hidden from people; anything in here means the submission is a bot. */
  website: z.string().optional(),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export const contactFormSchema = z.object({
  name: z.string().min(1, "Please enter your name."),
  email: z.string().min(1, "Please enter your email address.").email("Please enter a valid email."),
  message: z.string().min(1, "Please enter a message."),
  /** Honeypot — hidden from people; anything in here means the submission is a bot. */
  website: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

/** Max attachment size accepted by the Request a Quote form, in bytes (8 MB). */
export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;

export const QUOTE_CATEGORIES = [
  "Office Supplies",
  "Corporate Wear",
  "ICT",
  "PPE & Safety",
  "Construction",
  "Medical & Healthcare",
  "Cleaning & Hygiene",
  "Food & Beverage",
  "Furniture",
  "Industrial & Engineering",
  "Logistics",
  "Import & Export",
  "Distribution",
  "Other",
] as const;
