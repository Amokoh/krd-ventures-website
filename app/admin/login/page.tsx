import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");

  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center px-6 py-16 bg-brand-bgAlt">
      <div className="w-full max-w-sm">
        <p className="font-display font-extrabold tracking-tight text-lg text-brand-ink mb-1">
          KRD <span className="text-brand-teal">VENTURES</span>
        </p>
        <h1 className="font-display font-bold text-2xl text-brand-ink mb-6">Staff sign in</h1>
        <div className="border border-border rounded-sm bg-brand-surface p-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
