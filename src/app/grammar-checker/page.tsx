import type { Metadata } from "next";
import { Suspense } from "react";
import { GrammarChecker } from "@/components/tools/grammar-checker";

export const metadata: Metadata = {
  title: "Grammar Checker",
  description: "Find and fix spelling, grammar and punctuation mistakes, and check readability.",
};

export default function Page() {
  return (
    <Suspense>
      <GrammarChecker />
    </Suspense>
  );
}
