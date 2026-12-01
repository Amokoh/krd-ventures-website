"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, getAdminConfig, safeEqual, verifyPassword } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import {
  LOGIN_MAX_FAILURES,
  LOGIN_WINDOW_MINUTES,
  countRecentLoginFailures,
  recordLoginFailure,
} from "@/lib/db/queries";
import type { FormState } from "@/lib/form-state";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const config = getAdminConfig();
  if (!config) {
    return {
      error:
        "The dashboard isn't configured yet. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and SESSION_SECRET (see DEPLOY-VERCEL.md).",
    };
  }
  if (!isDatabaseConfigured()) {
    return { error: "No database is connected yet. Set DATABASE_URL (see DEPLOY-VERCEL.md)." };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";

  try {
    if ((await countRecentLoginFailures(ip)) >= LOGIN_MAX_FAILURES) {
      return { error: `Too many failed attempts. Please try again in ${LOGIN_WINDOW_MINUTES} minutes.` };
    }
  } catch (err) {
    console.error("Login throttle check failed:", err);
    return { error: "Couldn't reach the database. Please try again." };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  // Always evaluate both so a wrong email takes as long as a wrong password.
  const emailOk = safeEqual(email, config.email);
  const passwordOk = await verifyPassword(password, config.passwordHash);

  if (!(emailOk && passwordOk)) {
    await recordLoginFailure(ip).catch((err) => console.error("Couldn't record login failure:", err));
    await sleep(600);
    return { error: "Incorrect email or password." };
  }

  await createSession(config.email);
  redirect("/admin");
}
