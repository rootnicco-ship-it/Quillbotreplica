// Demo-mode writing assistant: combines the local rewrite rules for each action.

import type { AssistAction, Tone } from "@/lib/config";
import type { AssistResult } from "@/lib/types";
import { demoParaphrase, demoRules, seededRandom } from "./paraphrase";
import { splitSentences } from "@/lib/text";

const TRANSITIONS = ["In addition,", "Moreover,", "As a result,", "For example,", "Similarly,", "Even so,", "Finally,"];
const HAS_TRANSITION = /^(however|moreover|furthermore|in addition|additionally|as a result|therefore|for example|for instance|similarly|finally|first|second|then|next|also|even so|in contrast|meanwhile|consequently|thus)\b/i;

const HEDGES: [RegExp, string][] = [
  [/\bI think (that )?/gi, ""], [/\bI feel like /gi, ""], [/\bmaybe /gi, ""], [/\bperhaps /gi, ""],
  [/\bkind of /gi, ""], [/\bsort of /gi, ""], [/\bjust /gi, ""], [/\bI guess /gi, ""],
  [/\bmight be able to\b/gi, "can"], [/\bcould possibly\b/gi, "can"], [/\btry to\b/gi, ""],
];

/** "in a safe way" → "safely" */
function adverb(adjective: string) {
  const a = adjective.toLowerCase();
  if (a.endsWith("y")) return `${a.slice(0, -1)}ily`;
  if (a.endsWith("le")) return `${a.slice(0, -1)}y`;
  if (a.endsWith("ic")) return `${a}ally`;
  return `${a}ly`;
}

const IMPROVE: [RegExp, string | ((...args: string[]) => string)][] = [
  [/\bI think that /gi, ""], [/\bI think /gi, ""], [/\bI feel that /gi, ""],
  [/\b([Aa])lso,? it\b/g, (_m, a) => (a === "A" ? "It also" : "it also")],
  [/\ba big part of\b/gi, "a central part of"], [/\ba lot of\b/gi, "many"], [/\blots of\b/gi, "many"],
  [/\bin an? (safe|quick|careful|clear|simple|easy|effective|responsible|healthy|creative|honest|polite|different|similar|natural) (way|manner)\b/gi, (_m, adj) => adverb(adj)],
  [/\bis used by (them|people|students|teenagers) to\b/gi, (_m, who) => `helps ${who} to`],
  [/\bthere (is|are) many (\w+) (that|who) /gi, (_m, _v, noun) => `many ${noun} `],
  [/\bgot\b/gi, "received"], [/\bstuff\b/gi, "material"], [/\bthings\b/gi, "aspects"],
];

function improve(text: string) {
  let out = text;
  for (const [pattern, replacement] of IMPROVE) {
    out = typeof replacement === "string" ? out.replace(pattern, replacement) : out.replace(pattern, replacement as (...a: string[]) => string);
  }
  return demoRules.fixSpacingAndCase(out);
}

function addTransitions(text: string, attempt: number) {
  const rand = seededRandom(`transitions:${attempt}:${text}`);
  const sentences = splitSentences(text);
  return sentences
    .map((s, i) => {
      if (i === 0 || HAS_TRANSITION.test(s) || i % 2 === 1) return s;
      const t = i === sentences.length - 1 && sentences.length > 3 ? "Finally," : TRANSITIONS[Math.floor(rand() * (TRANSITIONS.length - 1))];
      return `${t} ${s[0].toLowerCase()}${s.slice(1)}`;
    })
    .join(" ");
}

function tone(text: string, t: Tone, attempt: number) {
  switch (t) {
    case "Formal":
      return demoParaphrase(text, "formal", attempt);
    case "Casual":
    case "Friendly":
      return demoParaphrase(text, "natural", attempt);
    case "Confident":
    case "Persuasive":
      return demoRules.fixSpacingAndCase(HEDGES.reduce((acc, [p, r]) => acc.replace(p, r), text));
    case "Enthusiastic":
      return demoParaphrase(text, "creative", attempt);
    default:
      return demoParaphrase(text, "standard", attempt);
  }
}

export function demoAssist(text: string, action: AssistAction, toneChoice: Tone, attempt = 0): AssistResult {
  switch (action) {
    case "improve":
      return { text: improve(demoParaphrase(demoParaphrase(text, "fluency", attempt), "concise", attempt)) };
    case "natural":
      return { text: improve(demoParaphrase(text, "natural", attempt)) };
    case "shorten":
      return { text: demoParaphrase(text, "concise", attempt) };
    case "expand":
      return { text: demoParaphrase(text, "expand", attempt) };
    case "essay":
      return { text: addTransitions(improve(demoParaphrase(text, "fluency", attempt)), attempt) };
    case "introduction":
    case "conclusion":
      return { text: demoParaphrase(improve(demoParaphrase(text, "fluency", attempt)), "formal", attempt) };
    case "transitions":
      return { text: addTransitions(text, attempt) };
    case "tone":
      return { text: tone(text, toneChoice, attempt) };
    case "alternatives": {
      const alternatives = [
        demoParaphrase(text, "standard", attempt * 3 + 1),
        demoParaphrase(text, "concise", attempt * 3 + 2),
        demoParaphrase(text, "creative", attempt * 3 + 3),
      ];
      return { text: alternatives[0], alternatives };
    }
  }
}
