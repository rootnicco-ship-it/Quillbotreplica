"use client";

import { useState } from "react";
import Link from "next/link";

const EXAMPLES = [
  {
    id: "fluency",
    label: "Fluency",
    tool: "/paraphraser?mode=fluency",
    before: "The results of the experiment was very surprising for we, because nobody were expecting that the plants grows faster in the dark.",
    after: "The results of the experiment surprised us, because nobody expected the plants to grow faster in the dark.",
    note: "Fixes agreement errors and awkward phrasing while keeping the original idea.",
  },
  {
    id: "academic",
    label: "Academic",
    tool: "/paraphraser",
    before: "Lots of people think social media is bad for teens, and I think that's kind of true because it messes with their sleep.",
    after: "Many researchers argue that social media harms adolescents, and the evidence supports this view, particularly regarding its disruption of sleep patterns.",
    note: "Moves from conversational wording to an objective, essay-ready register.",
  },
  {
    id: "concise",
    label: "Concise",
    tool: "/paraphraser",
    before: "Due to the fact that the meeting was cancelled at the last minute, we were not able to make a decision about the budget at this point in time.",
    after: "Because the meeting was cancelled at the last minute, we couldn't decide on the budget yet.",
    note: "Cuts wordy phrases. 29 words become 16.",
  },
  {
    id: "grammar",
    label: "Grammar check",
    tool: "/grammar-checker",
    before: "i should of studied more for the test, its a lot more harder then I thought.",
    after: "I should have studied more for the test. It's a lot harder than I thought.",
    note: "Catches capitalization, “should of”, “its/it's”, double comparatives and then/than.",
  },
];

export function Examples() {
  const [active, setActive] = useState(EXAMPLES[0].id);
  const ex = EXAMPLES.find((e) => e.id === active)!;

  return (
    <div>
      <div role="tablist" aria-label="Examples" className="flex flex-wrap gap-2">
        {EXAMPLES.map((e) => (
          <button
            key={e.id}
            role="tab"
            type="button"
            aria-selected={active === e.id}
            onClick={() => setActive(e.id)}
            className={`h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
              active === e.id ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-soft hover:text-ink"
            }`}
          >
            {e.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" key={ex.id} className="mt-6 grid animate-rise gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line md:grid-cols-2">
        <div className="bg-surface p-6 sm:p-8">
          <p className="text-sm font-medium text-ink-faint">Before</p>
          <p className="mt-3 text-lg leading-relaxed text-ink-soft">{ex.before}</p>
        </div>
        <div className="bg-surface p-6 sm:p-8">
          <p className="text-sm font-medium text-cobalt">After</p>
          <p className="mt-3 text-lg leading-relaxed text-ink">{ex.after}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{ex.note}</p>
        <Link href={ex.tool} className="text-sm font-medium text-cobalt underline-offset-4 hover:underline">
          Try it with your own text
        </Link>
      </div>
    </div>
  );
}
