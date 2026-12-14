import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="font-display text-7xl font-extrabold text-cobalt/20">404</p>
      <h1 className="mt-2 text-3xl font-bold">This page doesn&apos;t exist</h1>
      <p className="mt-3 text-ink-soft">The link may be broken, or the page may have moved.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className={buttonClass("primary")}>Go to the homepage</Link>
        <Link href="/paraphraser" className={buttonClass("secondary")}>Open the Paraphraser</Link>
      </div>
    </div>
  );
}
