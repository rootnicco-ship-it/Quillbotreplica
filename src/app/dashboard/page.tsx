import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard/dashboard";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}
