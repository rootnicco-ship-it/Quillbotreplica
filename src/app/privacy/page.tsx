import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <ProsePage title="Privacy policy" updated="December 13, 2026">
      <p>
        This policy explains what Wordloom collects when you use the site and how it is used. Replace this text with a
        policy reviewed for your own jurisdiction before launching publicly.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>The text you submit to a tool, so we can process it and return a result.</li>
        <li>If you create an account: your email address, your plan and your saved writing history.</li>
        <li>Basic technical data such as your IP address, used to apply fair-use limits and prevent abuse.</li>
      </ul>
      <h2>How your text is processed</h2>
      <p>
        When AI features are enabled, your text is sent to the configured AI provider (Anthropic or OpenAI) solely to
        generate your result. When the site runs in demo mode, text is processed by built-in rules on our server and is
        not sent to a third party.
      </p>
      <h2>Your history</h2>
      <p>
        History is stored only for signed-in users and is visible only to you. You can delete individual items or your
        entire history from the dashboard at any time. Deleting your account removes your history.
      </p>
      <h2>Payments</h2>
      <p>Payments are handled by Stripe. We never see or store your full card details.</p>
      <h2>Contact</h2>
      <p>For privacy questions or data requests, contact the site owner at the address listed in the project&apos;s repository.</p>
    </ProsePage>
  );
}
