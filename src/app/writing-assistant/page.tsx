import type { Metadata } from "next";
import { Suspense } from "react";
import { WritingAssistant } from "@/components/tools/writing-assistant";

export const metadata: Metadata = {
  title: "Writing Assistant",
  description: "Improve paragraphs, essays, introductions and conclusions, change tone and smooth transitions.",
};

export default function Page() {
  return (
    <Suspense>
      <WritingAssistant />
    </Suspense>
  );
}
