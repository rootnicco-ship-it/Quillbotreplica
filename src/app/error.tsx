"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-ink-soft">This page hit an unexpected error. Try loading it again.</p>
      <Button className="mt-8" onClick={reset}>Try again</Button>
    </div>
  );
}
