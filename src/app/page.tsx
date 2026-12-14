import Link from "next/link";
import {
  Clock, FileText, GraduationCap, Languages, PenLine, ShieldCheck, Sparkles, SpellCheck2, Wand2,
} from "lucide-react";
import { HeroEditor } from "@/components/home/hero-editor";
import { Examples } from "@/components/home/examples";
import { Faq } from "@/components/home/faq";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { buttonClass } from "@/components/ui/button";

const TOOLS = [
  { href: "/grammar-checker", icon: SpellCheck2, title: "Grammar Checker", body: "Fix spelling, grammar and punctuation with one click, and see a readability score as you go." },
  { href: "/summarizer", icon: FileText, title: "AI Summarizer", body: "Shrink long readings into a summary, bullet points and the main argument." },
  { href: "/translator", icon: Languages, title: "Translator", body: "Move text between 20 languages and keep the tone you wrote it in." },
  { href: "/writing-assistant", icon: Sparkles, title: "Writing Assistant", body: "Strengthen introductions, conclusions and transitions, or change the tone." },
];

const STEPS = [
  { title: "Paste or type your text", body: "Drop in a sentence, a paragraph or a whole essay. No sign-up needed to start." },
  { title: "Choose a tool and a mode", body: "Paraphrase in Academic mode, check grammar, summarize or translate. Each tool explains its options." },
  { title: "Review, accept and copy", body: "Changed words are highlighted so you stay in control. Accept what you like and copy the result." },
];

const BENEFITS = [
  { icon: Clock, title: "Hours back every week", body: "Rewrite a stubborn paragraph or digest a 20-page reading in a few seconds." },
  { icon: PenLine, title: "Still sounds like you", body: "Modes change the style, not your ideas, and every change is visible before you use it." },
  { icon: GraduationCap, title: "Learn as you write", body: "Each grammar suggestion explains the rule, so the same mistake stops coming back." },
  { icon: ShieldCheck, title: "Your writing stays yours", body: "History is private to your account and you can delete it at any time. We don't sell your text." },
];

/* A single saffron thread that weaves behind the hero: the page's one decorative flourish. */
function Thread() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-40 -z-10 hidden h-[560px] w-full lg:block" viewBox="0 0 1440 560" preserveAspectRatio="none" aria-hidden="true">
      <path d="M120 500 C 360 492, 580 450, 760 330 S 1150 70, 1460 190" fill="none" stroke="#f2a516" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <path d="M180 516 C 420 508, 620 480, 800 370 S 1180 140, 1460 260" fill="none" stroke="#2f45e0" strokeWidth="1.5" strokeLinecap="round" opacity="0.18" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Thread />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:pt-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-soft">
              <span className="h-2 w-2 rounded-full bg-saffron" /> Paraphraser, grammar checker, summarizer and translator
            </p>
            <h1 className="mt-6 text-[2.75rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.25rem]">
              Write it once. Make it clear, correct and yours.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
              Wordloom rewrites awkward sentences, fixes grammar, summarizes long readings and translates your work,
              all from one editor built for students.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/paraphraser" className={buttonClass("primary", "lg")}>
                <PenLine className="h-5 w-5" /> Start Writing
              </Link>
              <a href="#how-it-works" className={buttonClass("secondary", "lg")}>
                See how it works
              </a>
            </div>
          </div>
          <HeroEditor />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6">
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Five writing tools that share one editor</h2>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">Move your text between tools without copying and pasting it around.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/paraphraser"
            className="group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-panel)] bg-cobalt p-7 text-white md:row-span-2"
          >
            <div>
              <PenLine className="h-7 w-7" />
              <h3 className="mt-5 text-2xl font-bold">Paraphraser</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-white/80">
                Ten modes, from Simple to Academic. Every changed word is highlighted, and Rephrase gives you a fresh version
                whenever the first one isn&apos;t quite right.
              </p>
            </div>
            <div className="mt-10 flex flex-wrap gap-2">
              {["Standard", "Fluency", "Formal", "Academic", "Simple", "Creative", "Professional", "Concise", "Expand", "Natural"].map((m) => (
                <span key={m} className="rounded-full bg-white/12 px-3 py-1 text-sm">{m}</span>
              ))}
            </div>
          </Link>
          {TOOLS.map((tool) => (
            <Link key={tool.title} href={tool.href} className="group rounded-[var(--radius-panel)] border border-line bg-surface p-6 transition-colors hover:border-cobalt/40">
              <tool.icon className="h-6 w-6 text-cobalt" />
              <h3 className="mt-4 text-lg font-bold">{tool.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{tool.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="font-display text-5xl font-extrabold text-cobalt/15">{i + 1}</span>
                <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Why students write with Wordloom</h2>
            <p className="mt-3 text-lg text-ink-soft">Better drafts in less time, without handing your voice to a machine.</p>
            <Link href="/signup" className={buttonClass("secondary", "md", "mt-8")}>
              <Wand2 className="h-4 w-4" /> Create a free account
            </Link>
          </div>
          <dl className="grid gap-8 sm:grid-cols-2">
            {BENEFITS.map((b) => (
              <div key={b.title}>
                <dt className="flex items-center gap-3 font-semibold">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-cobalt-wash text-cobalt">
                    <b.icon className="h-5 w-5" />
                  </span>
                  {b.title}
                </dt>
                <dd className="mt-3 leading-relaxed text-ink-soft">{b.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="examples" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">Before and after</h2>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">Real sentences students struggle with, and what each mode does to them.</p>
        <div className="mt-8">
          <Examples />
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Simple pricing</h2>
          <p className="mt-3 text-lg text-ink-soft">Start free. Upgrade when your workload grows.</p>
        </div>
        <div className="mt-10">
          <PricingCards />
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-12 sm:px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">Frequently asked questions</h2>
        <div className="mt-8">
          <Faq />
        </div>
      </section>
    </>
  );
}
