// Demo-mode grammar checker: a rule-based checker that runs without an AI provider.
// It catches common spelling, grammar and punctuation mistakes. AI mode catches far more.

import type { GrammarIssue, IssueType } from "@/lib/types";

const MISSPELLINGS: Record<string, string> = {
  teh: "the", recieve: "receive", recieved: "received", definately: "definitely", definatly: "definitely",
  seperate: "separate", seperately: "separately", occured: "occurred", occurence: "occurrence", untill: "until",
  wich: "which", beleive: "believe", belive: "believe", alot: "a lot", thier: "their", becuase: "because",
  beacuse: "because", goverment: "government", enviroment: "environment", accomodate: "accommodate",
  arguement: "argument", begining: "beginning", calender: "calendar", wierd: "weird", tommorow: "tomorrow",
  tomorow: "tomorrow", truely: "truly", neccessary: "necessary", necesary: "necessary", existance: "existence",
  publically: "publicly", successfull: "successful", sucessful: "successful", unfortunatly: "unfortunately",
  independant: "independent", completly: "completely", dissapoint: "disappoint", embarass: "embarrass",
  foriegn: "foreign", grammer: "grammar", harrass: "harass", knowlege: "knowledge", libary: "library",
  millenium: "millennium", noticable: "noticeable", persue: "pursue", posession: "possession",
  prefered: "preferred", reccomend: "recommend", recomend: "recommend", refered: "referred", relevent: "relevant",
  rythm: "rhythm", sieze: "seize", suprise: "surprise", threshhold: "threshold", tounge: "tongue",
  writting: "writing", acheive: "achieve", acheived: "achieved", adress: "address", agressive: "aggressive",
  apparantly: "apparently", basicly: "basically", buisness: "business", catagory: "category", comming: "coming",
  commitee: "committee", concious: "conscious", curiousity: "curiosity", decieve: "deceive", diffrent: "different",
  enviromental: "environmental", existant: "existent", familar: "familiar", finaly: "finally", freind: "friend",
  freinds: "friends", gaurd: "guard", happend: "happened", immediatly: "immediately", intresting: "interesting",
  interupt: "interrupt", lenght: "length", maintainance: "maintenance", mispell: "misspell", neice: "niece",
  occassion: "occasion", oppurtunity: "opportunity", peice: "piece", posible: "possible", probaly: "probably",
  realy: "really", recieving: "receiving", remeber: "remember", resistence: "resistance", responsability: "responsibility",
  sentance: "sentence", similiar: "similar", strenght: "strength", studing: "studying", succesful: "successful",
  temperture: "temperature", thru: "through", tottaly: "totally", usualy: "usually", vaccum: "vacuum",
  wether: "whether", whith: "with", wil: "will", yeild: "yield", dont: "don't", doesnt: "doesn't",
  didnt: "didn't", cant: "can't", isnt: "isn't", wasnt: "wasn't", werent: "weren't", couldnt: "couldn't",
  shouldnt: "shouldn't", wouldnt: "wouldn't", havent: "haven't", hasnt: "hasn't", im: "I'm", ive: "I've",
  theyre: "they're", youre: "you're", thats: "that's", whats: "what's", lets: "let's", becasue: "because",
  probelm: "problem", importnat: "important", improtant: "important", infomation: "information", reserach: "research",
};

const PHRASES: { pattern: RegExp; fix: (m: string) => string; type: IssueType; message: string }[] = [
  { pattern: /\b(could|should|would|must|might) of\b/gi, fix: (m) => m.replace(/ of$/i, " have"), type: "grammar", message: "Use “have” after modal verbs, not “of”." },
  { pattern: /\byour welcome\b/gi, fix: (m) => keepCase(m, "you're welcome"), type: "grammar", message: "“You're” (you are) is needed here." },
  { pattern: /\bits a\b/gi, fix: (m) => keepCase(m, "it's a"), type: "grammar", message: "Use “it's” (it is) here." },
  { pattern: /\bit's own\b/gi, fix: (m) => keepCase(m, "its own"), type: "grammar", message: "The possessive form is “its”, without an apostrophe." },
  { pattern: /\b(better|worse|more|less|rather|greater|smaller|larger|faster|slower|higher|lower|easier|harder|bigger|longer|shorter|older|younger|stronger|weaker|cheaper|nicer|simpler|quicker|happier|busier|louder|safer|warmer|colder|heavier|lighter|smarter) then\b/gi, fix: (m) => m.replace(/then$/i, "than"), type: "grammar", message: "Use “than” for comparisons." },
  { pattern: /\b(he|she|it) don't\b/gi, fix: (m) => m.replace(/don't$/i, "doesn't"), type: "grammar", message: "Subject and verb don't agree. Use “doesn't”." },
  { pattern: /\b(they|we|you) was\b/gi, fix: (m) => m.replace(/was$/i, "were"), type: "grammar", message: "Subject and verb don't agree. Use “were”." },
  { pattern: /\b(he|she|it) have\b/gi, fix: (m) => m.replace(/have$/i, "has"), type: "grammar", message: "Subject and verb don't agree. Use “has”." },
  { pattern: /\b(he|she|it) were\b/gi, fix: (m) => m.replace(/were$/i, "was"), type: "grammar", message: "Subject and verb don't agree. Use “was”." },
  { pattern: /\bI is\b/g, fix: () => "I am", type: "grammar", message: "Use “am” with “I”." },
  { pattern: /\b(there|their|they're) (is|are) (alot|a lot) of\b/gi, fix: (m) => m.replace(/alot/i, "a lot"), type: "spelling", message: "“A lot” is two words." },
  { pattern: /\bme and (him|her|them|my \w+) (went|are|were|did|have|had)\b/gi, fix: (m) => m.replace(/^me and (\S+(?: \w+)?)/i, (_x, who) => `${who.replace(/^him$/i, "he").replace(/^her$/i, "she").replace(/^them$/i, "they")} and I`), type: "grammar", message: "Use “… and I” as the subject of a sentence." },
  { pattern: /\bmore (easier|harder|better|worse|faster|bigger|smaller)\b/gi, fix: (m) => m.replace(/^more /i, ""), type: "grammar", message: "Don't combine “more” with a comparative." },
  { pattern: /\birregardless\b/gi, fix: (m) => keepCase(m, "regardless"), type: "grammar", message: "“Regardless” is the standard form." },
  { pattern: /\bwho's (car|house|book|idea|turn|fault|phone|bag)\b/gi, fix: (m) => m.replace(/who's/i, "whose"), type: "grammar", message: "Use “whose” to show possession." },
];

const STYLE: { pattern: RegExp; replacement: string; message: string }[] = [
  { pattern: /\bin order to\b/gi, replacement: "to", message: "“To” says the same thing more briefly." },
  { pattern: /\bdue to the fact that\b/gi, replacement: "because", message: "Wordy phrase. Try “because”." },
  { pattern: /\bat this point in time\b/gi, replacement: "now", message: "Wordy phrase. Try “now”." },
  { pattern: /\bin the event that\b/gi, replacement: "if", message: "Wordy phrase. Try “if”." },
  { pattern: /\ba large number of\b/gi, replacement: "many", message: "Wordy phrase. Try “many”." },
  { pattern: /\bvery (good|nice)\b/gi, replacement: "excellent", message: "Use a stronger word instead of “very”." },
  { pattern: /\bvery (bad|poor)\b/gi, replacement: "terrible", message: "Use a stronger word instead of “very”." },
  { pattern: /\bvery (big|large)\b/gi, replacement: "huge", message: "Use a stronger word instead of “very”." },
  { pattern: /\bvery (small|little)\b/gi, replacement: "tiny", message: "Use a stronger word instead of “very”." },
  { pattern: /\bvery important\b/gi, replacement: "essential", message: "Use a stronger word instead of “very”." },
  { pattern: /\breally (good|great)\b/gi, replacement: "excellent", message: "Use a stronger word instead of “really”." },
  { pattern: /\bit is important to note that\s*/gi, replacement: "", message: "This phrase adds length without meaning." },
  { pattern: /\beach and every\b/gi, replacement: "every", message: "Redundant phrase. “Every” is enough." },
  { pattern: /\bfirst and foremost\b/gi, replacement: "first", message: "Redundant phrase. “First” is enough." },
  { pattern: /\bend result\b/gi, replacement: "result", message: "Redundant phrase. “Result” is enough." },
  { pattern: /\bpast history\b/gi, replacement: "history", message: "Redundant phrase. “History” is enough." },
];

const AN_EXCEPTIONS = /^(uni|use|usu|uti|eu|one|once|ewe|ufo|uk|us\b|url|ura)/i;
const A_EXCEPTIONS = /^(hour|honest|honou?r|heir|herb\b)/i;

function keepCase(source: string, replacement: string) {
  return source[0] === source[0].toUpperCase() ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
}

export function demoGrammar(text: string, advanced: boolean): GrammarIssue[] {
  const issues: GrammarIssue[] = [];
  const add = (start: number, original: string, replacement: string, type: IssueType, message: string) => {
    issues.push({ id: "", start, end: start + original.length, original, replacement, type, message });
  };

  // Spelling
  for (const m of text.matchAll(/\b[A-Za-z]+\b/g)) {
    const word = m[0];
    const fix = MISSPELLINGS[word.toLowerCase()];
    if (fix) {
      if (word.toLowerCase() === "lets" && !/^lets (go|see|try|start|do|get|make|talk|be)\b/i.test(text.slice(m.index!))) continue;
      const replacement = fix === "I'm" || fix === "I've" ? fix : keepCase(word, fix);
      add(m.index!, word, replacement, "spelling", `Possible spelling mistake. Did you mean “${replacement}”?`);
    }
  }

  // Lowercase "i" as a pronoun
  for (const m of text.matchAll(/(^|[\s(“"])(i)(?=['’\s,.!?;:]|$)/g)) {
    add(m.index! + m[1].length, "i", "I", "grammar", "The pronoun “I” is always capitalized.");
  }

  // Repeated words
  for (const m of text.matchAll(/\b([A-Za-z]+)\s+(\1)\b/gi)) {
    if (/^(had|that|is|very|bye|ha|no|so)$/i.test(m[1])) continue;
    add(m.index!, m[0], m[1], "grammar", `The word “${m[1]}” is repeated.`);
  }

  // Articles
  for (const m of text.matchAll(/\b(a|an)\s+([A-Za-z]+)/gi)) {
    const [whole, article, next] = m;
    const vowelSound = /^[aeiou]/i.test(next) ? !AN_EXCEPTIONS.test(next) : A_EXCEPTIONS.test(next);
    if (article.toLowerCase() === "a" && vowelSound) {
      add(m.index!, whole, `${keepCase(article, "an")} ${next}`, "grammar", `Use “an” before a word that starts with a vowel sound.`);
    } else if (article.toLowerCase() === "an" && !vowelSound) {
      add(m.index!, whole, `${keepCase(article, "a")} ${next}`, "grammar", `Use “a” before a word that starts with a consonant sound.`);
    }
  }

  // Phrase rules
  for (const rule of PHRASES) {
    for (const m of text.matchAll(rule.pattern)) add(m.index!, m[0], rule.fix(m[0]), rule.type, rule.message);
  }

  // Punctuation and spacing
  for (const m of text.matchAll(/ {2,}/g)) add(m.index!, m[0], " ", "punctuation", "Extra spaces between words.");
  for (const m of text.matchAll(/(\w) +([,.;:!?])([A-Za-z])/g)) {
    add(m.index! + 1, m[0].slice(1), `${m[2]} ${m[3]}`, "punctuation", "Put the punctuation mark right after the word, followed by a space.");
  }
  for (const m of text.matchAll(/(\w) +([,.;:!?])(?!\w)/g)) {
    add(m.index! + 1, m[0].slice(1), m[2], "punctuation", "Remove the space before this punctuation mark.");
  }
  for (const m of text.matchAll(/([a-z])([,;])([A-Za-z])/g)) {
    add(m.index! + 1, `${m[2]}${m[3]}`, `${m[2]} ${m[3]}`, "punctuation", "Add a space after the punctuation mark.");
  }
  for (const m of text.matchAll(/([a-z]{2,})\.([A-Z][a-z])/g)) {
    add(m.index! + m[1].length, `.${m[2]}`, `. ${m[2]}`, "punctuation", "Add a space after the period.");
  }
  for (const m of text.matchAll(/([!?.]){2,}/g)) {
    if (m[0] === "...") continue;
    add(m.index!, m[0], m[0][0], "punctuation", "Use a single punctuation mark.");
  }

  // Capital letter at the start of each sentence
  for (const m of text.matchAll(/(^|[.!?]\s+)([a-z][a-z]*)/g)) {
    if (/^(e\.g|i\.e|etc)$/i.test(m[2])) continue;
    const start = m.index! + m[1].length;
    if (start > 0 && /\b(e\.g|i\.e|etc|vs|Mr|Mrs|Dr|St)\.\s+$/i.test(text.slice(Math.max(0, start - 6), start))) continue;
    add(start, m[2], m[2][0].toUpperCase() + m[2].slice(1), "grammar", "Start each sentence with a capital letter.");
  }

  // Missing end punctuation
  const trimmed = text.trimEnd();
  if (trimmed.length > 20 && /[A-Za-z0-9)"”]$/.test(trimmed)) {
    const lastWord = trimmed.match(/\S+$/)![0];
    add(trimmed.length - lastWord.length, lastWord, `${lastWord}.`, "punctuation", "The last sentence needs closing punctuation.");
  }

  if (advanced) {
    for (const rule of STYLE) {
      for (const m of text.matchAll(rule.pattern)) {
        add(m.index!, m[0], keepCase(m[0], rule.replacement || " ").trimEnd() || "", "style", rule.message);
      }
    }
    // Very long sentences
    let cursor = 0;
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      const idx = text.indexOf(sentence, cursor);
      cursor = idx + sentence.length;
      const words = sentence.trim().split(/\s+/).length;
      if (words > 30 && idx >= 0) {
        const preview = sentence.trim().split(/\s+/).slice(0, 6).join(" ");
        add(idx, "", "", "clarity", `The sentence starting “${preview}…” has ${words} words. Consider splitting it in two.`);
      }
    }
  }

  return dedupe(issues);
}

/** Sort issues and drop any that overlap an earlier one. */
export function dedupe(issues: GrammarIssue[]): GrammarIssue[] {
  const sorted = [...issues].sort((a, b) => a.start - b.start || b.end - a.end);
  const result: GrammarIssue[] = [];
  let lastEnd = -1;
  for (const issue of sorted) {
    const isNote = issue.original === "" && issue.replacement === "";
    if (isNote) {
      result.push({ ...issue, end: issue.start, id: `n${result.length}-${issue.start}` });
      continue;
    }
    if (issue.start < lastEnd || issue.original === issue.replacement) continue;
    result.push({ ...issue, id: `i${result.length}-${issue.start}` });
    lastEnd = issue.end;
  }
  return result;
}

export function applyIssues(text: string, issues: GrammarIssue[]) {
  let out = "";
  let cursor = 0;
  for (const issue of [...issues].sort((a, b) => a.start - b.start)) {
    if (issue.start < cursor) continue;
    out += text.slice(cursor, issue.start) + issue.replacement;
    cursor = issue.end;
  }
  return out + text.slice(cursor);
}
