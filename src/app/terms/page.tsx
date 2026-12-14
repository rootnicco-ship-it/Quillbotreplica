import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <ProsePage title="Terms of service" updated="December 13, 2026">
      <p>
        By using Wordloom you agree to these terms. Replace this text with terms reviewed for your own business before
        launching publicly.
      </p>
      <h2>Using the tools</h2>
      <ul>
        <li>AI suggestions can be inaccurate. Review every result before you rely on it or submit it.</li>
        <li>Follow your school&apos;s or employer&apos;s rules on AI-assisted writing and cite your sources.</li>
        <li>Don&apos;t use the service to create spam, harassment, or content that breaks the law.</li>
      </ul>
      <h2>Fair use and limits</h2>
      <p>Daily limits apply to each plan. Automated or abusive use may be blocked.</p>
      <h2>Subscriptions</h2>
      <p>
        Premium renews automatically each month or year until you cancel. You can cancel from your dashboard and keep
        Premium until the end of the paid period.
      </p>
      <h2>Your content</h2>
      <p>You keep ownership of the text you submit and the results you receive.</p>
    </ProsePage>
  );
}
