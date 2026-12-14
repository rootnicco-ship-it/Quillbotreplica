import Link from "next/link";
import { BRAND } from "@/lib/config";
import { LogoMark } from "./logo";

const COLUMNS = [
  {
    title: "Tools",
    links: [
      { href: "/paraphraser", label: "Paraphraser" },
      { href: "/grammar-checker", label: "Grammar Checker" },
      { href: "/summarizer", label: "AI Summarizer" },
      { href: "/translator", label: "Translator" },
      { href: "/writing-assistant", label: "Writing Assistant" },
    ],
  },
  {
    title: "Product",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#faq", label: "FAQ" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/signup", label: "Create an account" },
      { href: "/login", label: "Sign in" },
      { href: "/forgot-password", label: "Reset password" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_2fr]">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-display text-xl font-bold">{BRAND.name.toLowerCase()}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Paraphrase, proofread, summarize and translate in one place. Built for students and anyone who writes.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">{col.title}</h2>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-ink-soft hover:text-cobalt">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-ink-faint sm:px-6">
          © 2026 {BRAND.name}. AI suggestions can be wrong. Always review your writing before you submit it.
        </p>
      </div>
    </footer>
  );
}
