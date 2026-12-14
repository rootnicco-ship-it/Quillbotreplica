import type { Metadata } from "next";
import { Suspense } from "react";
import { Translator } from "@/components/tools/translator";

export const metadata: Metadata = {
  title: "Translator",
  description: "Translate text between English, Spanish, French, German, Chinese, Japanese, Korean and more.",
};

export default function Page() {
  return (
    <Suspense>
      <Translator />
    </Suspense>
  );
}
