import { ChevronDown } from "lucide-react";

export const FAQS = [
  {
    q: "Is Wordloom free to use?",
    a: "Yes. Every tool has a free daily allowance and you don't need an account to try it. Premium raises the limits and unlocks all writing modes, detailed summaries, advanced grammar suggestions and every writing-assistant action.",
  },
  {
    q: "Which AI does Wordloom use?",
    a: "Wordloom connects to a large language model on its servers (Anthropic Claude or OpenAI, depending on how the site is configured). Your text is sent to that provider only to produce your result. If no provider is connected, the site runs in a clearly labelled demo mode that uses built-in rules instead.",
  },
  {
    q: "Is it plagiarism to use a paraphraser?",
    a: "Rewording someone else's ideas still requires a citation. Use the paraphraser to improve your own writing or to understand a source, and always credit the original author. Check your school's rules on AI tools before you submit work.",
  },
  {
    q: "Do you save what I write?",
    a: "Only if you're signed in. Signed-in users get a private history so they can revisit past work, and you can delete any item, or all of it, from your dashboard. We don't sell your writing.",
  },
  {
    q: "How many words can I paste at once?",
    a: "Free accounts can paraphrase up to 3,000 characters and summarize up to 8,000 characters per request. Premium raises these to 15,000 and 40,000 characters.",
  },
  {
    q: "Which languages does the translator support?",
    a: "Twenty languages, including English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Hindi and Russian.",
  },
  {
    q: "Can I cancel Premium at any time?",
    a: "Yes. Open your dashboard and choose Manage subscription. You keep Premium until the end of the period you've paid for.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-line rounded-[var(--radius-panel)] border border-line bg-surface">
      {FAQS.map((item) => (
        <details key={item.q} className="group p-5 sm:px-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-ink [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-ink-faint transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
