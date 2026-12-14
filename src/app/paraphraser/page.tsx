import type { Metadata } from "next";
import { Suspense } from "react";
import { Paraphraser } from "@/components/tools/paraphraser";

export const metadata: Metadata = {
  title: "Paraphraser",
  description: "Rewrite sentences and paragraphs in ten writing modes, from Standard to Academic.",
};

export default function Page() {
  return (
    <Suspense>
      <Paraphraser />
    </Suspense>
  );
}
