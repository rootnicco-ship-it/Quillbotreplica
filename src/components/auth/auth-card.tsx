import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="rounded-[var(--radius-panel)] border border-line bg-surface p-7 shadow-panel sm:p-9">
        <Link href="/" aria-label="Home" className="inline-block">
          <LogoMark className="h-10 w-10" />
        </Link>
        <h1 className="mt-5 text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
        <div className="mt-7">{children}</div>
      </div>
      {footer && <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>}
    </div>
  );
}

export function Field({ label, id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      <input
        id={id}
        className="mt-1.5 h-12 w-full rounded-[var(--radius-field)] border border-line bg-surface px-4 text-[15px] outline-none transition-colors placeholder:text-ink-faint hover:border-line-strong focus:border-cobalt focus:ring-4 focus:ring-cobalt/10"
        {...props}
      />
    </div>
  );
}

export function FormMessage({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-xl px-3.5 py-2.5 text-sm ${kind === "error" ? "bg-ember-wash text-ember" : "bg-moss-wash text-moss"}`}>
      {children}
    </p>
  );
}

export function AuthUnavailable() {
  return (
    <div className="space-y-3 text-sm text-ink-soft">
      <FormMessage kind="error">Accounts aren&apos;t set up on this site yet.</FormMessage>
      <p>
        The site owner needs to connect Supabase (see the README). Until then you can still use every tool without an
        account. Your work just won&apos;t be saved.
      </p>
      <Link href="/paraphraser" className="inline-block font-medium text-cobalt underline underline-offset-2">Go to the Paraphraser</Link>
    </div>
  );
}

/** Only allow redirects to paths on this site. */
export function safeNext(value: string | null, fallback = "/dashboard") {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Check them and try again.";
  if (m.includes("email not confirmed")) return "Confirm your email first. Check your inbox for the link we sent.";
  if (m.includes("already registered") || m.includes("already been registered")) return "An account with this email already exists. Sign in instead.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Wait a minute and try again.";
  if (m.includes("password")) return message;
  return "Something went wrong. Try again in a moment.";
}
