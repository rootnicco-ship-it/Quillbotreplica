"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Sparkles, X } from "lucide-react";
import { Logo } from "./logo";
import { buttonClass } from "@/components/ui/button";
import { useSession } from "@/components/session-provider";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/paraphraser", label: "Paraphraser" },
  { href: "/grammar-checker", label: "Grammar Checker" },
  { href: "/summarizer", label: "AI Summarizer" },
  { href: "/translator", label: "Translator" },
  { href: "/writing-assistant", label: "Writing Assistant" },
  { href: "/pricing", label: "Pricing" },
];

export function Navbar() {
  const pathname = usePathname();
  const { me, loading } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const user = me?.user;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden flex-1 items-center gap-0.5 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-[14px] font-medium transition-colors ${
                isActive(item.href) ? "bg-cobalt-wash text-cobalt" : "text-ink-soft hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 xl:flex">
          {loading ? (
            <div className="h-9 w-40 animate-pulse rounded-full bg-line/60" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface pl-1.5 pr-3 text-sm font-medium hover:border-line-strong"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-cobalt text-xs font-semibold uppercase text-white">
                  {(user.email ?? "?")[0]}
                </span>
                {me?.plan === "premium" && <Sparkles className="h-4 w-4 text-saffron" aria-label="Premium" />}
                <ChevronDown className="h-4 w-4 text-ink-faint" />
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-60 animate-rise rounded-2xl border border-line bg-surface p-1.5 shadow-panel">
                  <p className="truncate px-3 py-2 text-xs text-ink-faint">{user.email}</p>
                  <Link role="menuitem" href="/dashboard" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-paper">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <form action="/auth/signout" method="post">
                    <button role="menuitem" type="submit" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ember hover:bg-ember-wash">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className={buttonClass("ghost", "sm")}>
                Sign in
              </Link>
              <Link href="/signup" className={buttonClass("primary", "sm")}>
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="ml-auto grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-cobalt-wash xl:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="animate-rise border-t border-line bg-surface px-4 pb-6 pt-3 xl:hidden">
          <ul className="grid gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block rounded-xl px-3 py-2.5 text-[15px] font-medium ${
                    isActive(item.href) ? "bg-cobalt-wash text-cobalt" : "text-ink hover:bg-paper"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2 border-t border-line pt-4">
            {user ? (
              <>
                <Link href="/dashboard" className={buttonClass("secondary", "md", "flex-1")}>
                  Dashboard
                </Link>
                <form action="/auth/signout" method="post" className="flex-1">
                  <button type="submit" className={buttonClass("danger", "md", "w-full")}>
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className={buttonClass("secondary", "md", "flex-1")}>
                  Sign in
                </Link>
                <Link href="/signup" className={buttonClass("primary", "md", "flex-1")}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
