import type { Metadata } from "next";
import { Suspense } from "react";
import { Summarizer } from "@/components/tools/summarizer";

export const metadata: Metadata = {
  title: "AI Summarizer",
  description: "Summarize long text into short, medium or detailed summaries, bullet points and key ideas.",
};

export default function Page() {
  return (
    <Suspense>
      <Summarizer />
    </Suspense>
  );
}
