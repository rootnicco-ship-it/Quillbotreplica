"use client";

import { useSearchParams } from "next/navigation";

export function CheckoutNotice() {
  const params = useSearchParams();
  if (params.get("canceled") !== "1") return null;
  return (
    <p role="status" className="mx-auto mt-6 max-w-xl rounded-2xl bg-paper px-4 py-3 text-center text-sm text-ink-soft">
      Checkout was canceled and you haven&apos;t been charged. You can upgrade whenever you&apos;re ready.
    </p>
  );
}
