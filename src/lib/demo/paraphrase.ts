// Demo-mode paraphrasing engine. Runs locally with word lists and rewrite rules.
// It is intentionally labelled "demo" in the UI: it cannot understand meaning the way
// an AI model can, but it does produce real, mode-specific rewrites.

import type { ParaphraseMode } from "@/lib/config";

type Pair = [RegExp, string];

/** Seeded random so the same text + attempt gives the same result, and "Rephrase" varies it. */
export function seededRandom(seedText: string) {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function matchCase(source: string, replacement: string) {
  if (source === source.toUpperCase() && source.length > 1) return replacement.toUpperCase();
  if (source[0] === source[0].toUpperCase()) return replacement[0].toUpperCase() + replacement.slice(1);
  return replacement;
}

function applyPairs(text: string, pairs: Pair[]) {
  return pairs.reduce(
    (acc, [pattern, replacement]) => acc.replace(pattern, (m) => matchCase(m, replacement)),
    text,
  );
}

const w = (word: string) => new RegExp(`\\b${word}\\b`, "gi");

/* Synonym sets: any word in a set may be swapped for another in the same set. */
const SYNONYMS: string[][] = [
  ["important", "significant", "essential", "crucial"],
  ["show", "demonstrate", "reveal", "illustrate"],
  ["shows", "demonstrates", "reveals", "illustrates"],
  ["help", "assist", "support", "aid"],
  ["helps", "assists", "supports", "aids"],
  ["big", "large", "major", "substantial"],
  ["small", "minor", "modest", "slight"],
  ["many", "numerous", "a great many", "plenty of"],
  ["often", "frequently", "regularly", "commonly"],
  ["quickly", "rapidly", "swiftly", "promptly"],
  ["easy", "simple", "straightforward", "effortless"],
  ["hard", "difficult", "challenging", "tough"],
  ["begin", "start", "commence", "launch"],
  ["began", "started", "commenced", "launched"],
  ["change", "alter", "modify", "adjust"],
  ["changes", "alters", "modifies", "adjusts"],
  ["think", "believe", "consider", "feel"],
  ["idea", "notion", "concept", "thought"],
  ["ideas", "notions", "concepts", "thoughts"],
  ["problem", "issue", "challenge", "difficulty"],
  ["problems", "issues", "challenges", "difficulties"],
  ["result", "outcome", "consequence", "effect"],
  ["results", "outcomes", "consequences", "effects"],
  ["main", "primary", "principal", "chief"],
  ["clear", "evident", "obvious", "apparent"],
  ["clearly", "evidently", "obviously", "plainly"],
  ["makes", "creates", "produces", "builds"],
  ["gives", "provides", "offers", "supplies"],
  ["very", "extremely", "highly", "remarkably"],
  ["good", "positive", "beneficial", "favorable"],
  ["bad", "negative", "harmful", "poor"],
  ["people", "individuals", "persons", "folks"],
  ["students", "learners", "pupils"],
  ["world", "globe", "planet"],
  ["ways", "methods", "approaches", "means"],
  ["increase", "rise", "growth", "boost"],
  ["decrease", "decline", "drop", "reduction"],
  ["improve", "enhance", "strengthen", "refine"],
  ["improves", "enhances", "strengthens", "refines"],
  ["explain", "clarify", "describe"],
  ["understand", "grasp", "comprehend", "follow"],
  ["choose", "select", "pick", "opt for"],
  ["find", "discover", "identify", "uncover"],
  ["found", "discovered", "identified", "uncovered"],
  ["allow", "enable", "permit", "let"],
  ["allows", "enables", "permits", "lets"],
  ["various", "diverse", "different", "assorted"],
  ["especially", "particularly", "notably", "specifically"],
  ["usually", "typically", "generally", "normally"],
  ["perhaps", "maybe", "possibly", "potentially"],
  ["whole", "entire", "complete", "full"],
  ["benefit", "advantage", "gain", "plus"],
  ["benefits", "advantages", "gains", "rewards"],
  ["goal", "aim", "objective", "target"],
  ["goals", "aims", "objectives", "targets"],
  ["fast", "quick", "speedy", "rapid"],
  ["happy", "glad", "pleased", "delighted"],
  ["sad", "unhappy", "downcast", "sorrowful"],
  ["answer", "response", "reply", "solution"],
  ["area", "field", "domain", "sphere"],
  ["research", "study", "investigation", "inquiry"],
  ["information", "data", "details", "facts"],
  ["create", "develop", "design", "form"],
  ["affect", "influence", "impact", "shape"],
  ["affects", "influences", "impacts", "shapes"],
];

const SYNONYM_INDEX = new Map<string, string[]>();
for (const set of SYNONYMS) {
  for (const word of set) if (!word.includes(" ")) SYNONYM_INDEX.set(word, set);
}

function swapSynonyms(text: string, rand: () => number, chance: number) {
  return text.replace(/\b[A-Za-z]+\b/g, (word) => {
    const set = SYNONYM_INDEX.get(word.toLowerCase());
    if (!set || rand() > chance) return word;
    const options = set.filter((s) => s !== word.toLowerCase());
    const pick = options[Math.floor(rand() * options.length)];
    return matchCase(word, pick);
  });
}

const CONTRACT: Pair[] = [
  [w("do not"), "don't"], [w("does not"), "doesn't"], [w("did not"), "didn't"],
  [w("is not"), "isn't"], [w("are not"), "aren't"], [w("was not"), "wasn't"],
  [w("were not"), "weren't"], [w("cannot"), "can't"], [w("can not"), "can't"],
  [w("will not"), "won't"], [w("would not"), "wouldn't"], [w("should not"), "shouldn't"],
  [w("could not"), "couldn't"], [w("have not"), "haven't"], [w("has not"), "hasn't"],
  [w("it is"), "it's"], [w("that is"), "that's"], [w("there is"), "there's"],
  [w("I am"), "I'm"], [w("you are"), "you're"], [w("they are"), "they're"], [w("we are"), "we're"],
  [w("I have"), "I've"], [w("we have"), "we've"], [w("they have"), "they've"], [w("I will"), "I'll"],
];

const EXPAND_CONTRACTIONS: Pair[] = [
  [w("don't"), "do not"], [w("doesn't"), "does not"], [w("didn't"), "did not"],
  [w("isn't"), "is not"], [w("aren't"), "are not"], [w("wasn't"), "was not"],
  [w("weren't"), "were not"], [w("can't"), "cannot"], [w("won't"), "will not"],
  [w("wouldn't"), "would not"], [w("shouldn't"), "should not"], [w("couldn't"), "could not"],
  [w("haven't"), "have not"], [w("hasn't"), "has not"], [w("it's"), "it is"],
  [w("that's"), "that is"], [w("there's"), "there is"], [w("I'm"), "I am"],
  [w("you're"), "you are"], [w("they're"), "they are"], [w("we're"), "we are"],
  [w("I've"), "I have"], [w("we've"), "we have"], [w("they've"), "they have"],
  [w("I'll"), "I will"], [w("let's"), "let us"],
];

const CONCISE: Pair[] = [
  [w("in order to"), "to"], [w("due to the fact that"), "because"], [w("owing to the fact that"), "because"],
  [w("at this point in time"), "now"], [w("at the present time"), "now"], [w("in the event that"), "if"],
  [w("for the purpose of"), "for"], [w("in spite of the fact that"), "although"], [w("a large number of"), "many"],
  [w("a majority of"), "most"], [w("the majority of"), "most"], [w("is able to"), "can"], [w("are able to"), "can"],
  [w("has the ability to"), "can"], [w("in the near future"), "soon"], [w("each and every"), "every"],
  [w("first and foremost"), "first"], [w("it is important to note that "), ""], [w("it should be noted that "), ""],
  [w("needless to say, "), ""], [w("basically "), ""], [w("actually "), ""], [w("really "), ""],
  [w("very "), ""], [w("quite "), ""], [w("in my opinion, "), ""], [w("the fact that"), "that"],
  [w("with regard to"), "about"], [w("in regard to"), "about"], [w("with respect to"), "about"],
  [w("in terms of"), "in"], [w("make a decision"), "decide"], [w("come to a conclusion"), "conclude"],
  [w("give consideration to"), "consider"], [w("take into consideration"), "consider"],
];

const SIMPLE: Pair[] = [
  [w("utilize"), "use"], [w("utilizes"), "uses"], [w("utilization"), "use"], [w("approximately"), "about"],
  [w("demonstrate"), "show"], [w("demonstrates"), "shows"], [w("facilitate"), "help"], [w("commence"), "start"],
  [w("terminate"), "end"], [w("subsequently"), "later"], [w("numerous"), "many"], [w("sufficient"), "enough"],
  [w("assist"), "help"], [w("assistance"), "help"], [w("obtain"), "get"], [w("purchase"), "buy"],
  [w("additional"), "more"], [w("individuals"), "people"], [w("however"), "but"], [w("therefore"), "so"],
  [w("consequently"), "so"], [w("nevertheless"), "still"], [w("endeavor"), "try"], [w("comprehend"), "understand"],
  [w("indicate"), "show"], [w("indicates"), "shows"], [w("significant"), "big"], [w("regarding"), "about"],
  [w("prior to"), "before"], [w("in addition"), "also"], [w("furthermore"), "also"], [w("moreover"), "also"],
  [w("objective"), "goal"], [w("methodology"), "method"], [w("acquire"), "get"], [w("inquire"), "ask"],
  ...CONCISE,
];

const FORMAL: Pair[] = [
  ...EXPAND_CONTRACTIONS,
  [w("a lot of"), "a considerable amount of"], [w("lots of"), "a great deal of"], [w("kids"), "children"],
  [w("get"), "obtain"], [w("gets"), "obtains"], [w("got"), "obtained"], [w("buy"), "purchase"],
  [w("show"), "demonstrate"], [w("shows"), "demonstrates"], [w("need"), "require"], [w("needs"), "requires"],
  [w("help"), "assist"], [w("start"), "commence"], [w("enough"), "sufficient"],
  [w("but"), "however,"], [w("also"), "furthermore"],
  [w("really"), "truly"], [w("maybe"), "perhaps"], [w("okay"), "acceptable"], [w("ok"), "acceptable"],
  [w("stuff"), "material"], [w("things"), "matters"], [w("thing"), "matter"], [w("big"), "substantial"],
  [w("anyway"), "regardless"], [w("check out"), "examine"], [w("find out"), "determine"], [w("set up"), "establish"],
];

const ACADEMIC: Pair[] = [
  ...FORMAL,
  [w("I think that"), "it can be argued that"], [w("I think"), "it can be argued that"],
  [w("I believe"), "it is reasonable to conclude that"], [w("we can see"), "it is evident"],
  [w("proves"), "suggests"], [w("prove"), "suggest"],
  [w("look at"), "examine"], [w("looks at"), "examines"], [w("talk about"), "discuss"], [w("talks about"), "discusses"],
  [w("important"), "significant"], [w("very important"), "critical"], [w("way"), "approach"],
  [w("problem"), "issue"], [w("tell"), "indicate"], [w("tells"), "indicates"], [w("main"), "principal"],
];

const PROFESSIONAL: Pair[] = [
  ...EXPAND_CONTRACTIONS,
  [w("ASAP"), "as soon as possible"], [w("FYI"), "for your information"], [w("a lot of"), "many"],
  [w("get back to you"), "follow up with you"], [w("hey"), "hello"], [w("thanks"), "thank you"],
  [w("problem"), "issue"], [w("problems"), "issues"], [w("I think"), "I recommend that"],
  [w("try to"), "aim to"], [w("kind of"), "somewhat"], [w("sort of"), "somewhat"], [w("stuff"), "items"],
  [w("fix"), "resolve"], [w("fixed"), "resolved"], [w("use"), "leverage"],
  [w("sorry"), "apologies"], [w("make sure"), "ensure"], [w("find out"), "confirm"],
];

const CREATIVE: Pair[] = [
  [w("said"), "remarked"], [w("walked"), "wandered"], [w("walk"), "stroll"], [w("looked"), "gazed"],
  [w("look"), "glance"], [w("big"), "immense"], [w("small"), "tiny"], [w("happy"), "overjoyed"],
  [w("sad"), "heartbroken"], [w("good"), "wonderful"], [w("bad"), "dreadful"], [w("very"), "remarkably"],
  [w("beautiful"), "breathtaking"], [w("ran"), "dashed"], [w("run"), "sprint"], [w("dark"), "shadowy"],
  [w("bright"), "radiant"], [w("cold"), "icy"], [w("hot"), "scorching"], [w("quiet"), "hushed"],
  [w("loud"), "thunderous"], [w("fast"), "lightning-quick"], [w("slowly"), "unhurriedly"], [w("interesting"), "captivating"],
  [w("important"), "pivotal"], [w("change"), "transform"], [w("changed"), "transformed"], [w("start"), "spark"],
];

const EXPAND: Pair[] = [
  ...EXPAND_CONTRACTIONS,
  [w("because"), "due to the fact that"], [w("many"), "a great many"],
  [w("now"), "at this point"], [w("if"), "in the event that"],
  [w("but"), "but at the same time"], [w("also"), "in addition to this"], [w("most"), "the vast majority of"],
];

const FLUENCY: Pair[] = [
  [/\b(\w+)\s+\1\b/gi, "$1"],
  [/\s+([,.;:!?])/g, "$1"],
  [/ {2,}/g, " "],
  [w("could of"), "could have"], [w("should of"), "should have"], [w("would of"), "would have"],
  [w("alot"), "a lot"], [w("irregardless"), "regardless"], [w("in order to"), "to"],
  [w("very unique"), "unique"], [w("more better"), "better"], [w("most best"), "best"],
];

const NATURAL: Pair[] = [
  ...CONTRACT,
  [w("in order to"), "to"], [w("utilize"), "use"], [w("utilizes"), "uses"], [w("commence"), "start"],
  [w("furthermore"), "also"], [w("moreover"), "plus"], [w("therefore"), "so"], [w("however"), "but"],
  [w("additionally"), "also"], [w("subsequently"), "then"], [w("purchase"), "buy"], [w("individuals"), "people"],
];

function fixSpacingAndCase(text: string) {
  return text
    .replace(/ {2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/,\s*,/g, ",")
    .replace(/\bhowever,,/gi, "however,")
    .replace(/(^\s*|[.!?]\s+)([a-z])/g, (_m, p, c) => p + c.toUpperCase())
    .replace(/\ba ((?!eu|one|once|uni|use|usu|uti)[aeio])/gi, (m, v) => (m[0] === "A" ? "An " : "an ") + v)
    .replace(/\ban ([bcdfgjklmnpqrstvwxz])/gi, (m, c) => (m[0] === "A" ? "A " : "a ") + c)
    .trim();
}

/** Splits long sentences at natural joints for the Simple mode. */
function splitLongSentences(text: string) {
  return text.replace(/([^.!?]{60,}?),\s+(and|but|so|which)\s+([^.!?]{20,}[.!?])/g, (_m, a, conj, b) => {
    const start = conj.toLowerCase() === "which" ? "This" : conj[0].toUpperCase() + conj.slice(1);
    return `${a}. ${start} ${b}`;
  });
}

export function demoParaphrase(text: string, mode: ParaphraseMode, attempt = 0): string {
  const rand = seededRandom(`${mode}:${attempt}:${text}`);
  let out = text;
  switch (mode) {
    case "standard":
      out = swapSynonyms(out, rand, 0.55);
      break;
    case "fluency":
      out = swapSynonyms(applyPairs(out, FLUENCY), rand, 0.2);
      break;
    case "natural":
      out = swapSynonyms(applyPairs(out, NATURAL), rand, 0.25);
      break;
    case "simple":
      out = splitLongSentences(applyPairs(out, SIMPLE));
      break;
    case "formal":
      out = swapSynonyms(applyPairs(out, FORMAL), rand, 0.2);
      break;
    case "academic":
      out = swapSynonyms(applyPairs(out, ACADEMIC), rand, 0.15);
      break;
    case "professional":
      out = swapSynonyms(applyPairs(out, PROFESSIONAL), rand, 0.2);
      break;
    case "creative":
      out = swapSynonyms(applyPairs(out, CREATIVE), rand, 0.6);
      break;
    case "concise":
      out = applyPairs(out, CONCISE);
      break;
    case "expand":
      out = swapSynonyms(applyPairs(out, EXPAND), rand, 0.3);
      break;
  }
  return fixSpacingAndCase(out);
}

/* Exposed for the writing assistant demo. */
export const demoRules = { applyPairs, fixSpacingAndCase, CONCISE };
