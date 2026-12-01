import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { logoutAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="border-b border-border bg-brand-surface">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/admin" className="font-display font-extrabold tracking-tight text-brand-ink whitespace-nowrap">
              KRD <span className="text-brand-teal">ADMIN</span>
            </Link>
            <AdminNav />
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" target="_blank" className="text-brand-inkSoft hover:text-brand-ink transition-colors">
              View site
            </Link>
            <span className="hidden md:inline text-brand-inkSoft">{session.email}</span>
            <form action={logoutAction}>
              <button type="submit" className="font-display font-semibold text-brand-ink hover:text-brand-teal transition-colors">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1240px] px-6 md:px-10 py-10">
        {isDatabaseConfigured() ? (
          children
        ) : (
          <div className="border border-border rounded-sm bg-brand-surface p-8 max-w-xl">
            <p className="font-display font-bold text-lg text-brand-ink mb-2">No database connected</p>
            <p className="text-brand-inkSoft">
              Set <code>DATABASE_URL</code> to a Postgres connection string to use the dashboard. See
              DEPLOY-VERCEL.md.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
