import Link from "next/link";
import { BRAND } from "@/lib/config";

/** Wordloom mark: a "W" woven with a single saffron thread. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#2f45e0" />
      <path d="M7 10l4.5 12L16 12l4.5 10L25 10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 16.5c6-3 14-3 20 0" fill="none" stroke="#f2a516" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label={`${BRAND.name} home`}>
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight text-ink">{BRAND.name.toLowerCase()}</span>
    </Link>
  );
}
