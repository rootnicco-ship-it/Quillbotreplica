// Demo-mode translator: a small word-by-word glossary. It is NOT real translation
// (no grammar, word order or context). The UI labels it clearly as a demo.

import type { TranslateResult } from "@/lib/types";
import { languageLabel } from "@/lib/config";

type Lang = "es" | "fr" | "de" | "it" | "pt";
const SUPPORTED: Lang[] = ["es", "fr", "de", "it", "pt"];

// english: [spanish, french, german, italian, portuguese]
const GLOSSARY: Record<string, [string, string, string, string, string]> = {
  hello: ["hola", "bonjour", "hallo", "ciao", "olá"],
  hi: ["hola", "salut", "hallo", "ciao", "oi"],
  goodbye: ["adiós", "au revoir", "auf wiedersehen", "arrivederci", "adeus"],
  thanks: ["gracias", "merci", "danke", "grazie", "obrigado"],
  "thank you": ["gracias", "merci", "danke", "grazie", "obrigado"],
  please: ["por favor", "s'il vous plaît", "bitte", "per favore", "por favor"],
  yes: ["sí", "oui", "ja", "sì", "sim"],
  no: ["no", "non", "nein", "no", "não"],
  "good morning": ["buenos días", "bonjour", "guten morgen", "buongiorno", "bom dia"],
  "good night": ["buenas noches", "bonne nuit", "gute nacht", "buona notte", "boa noite"],
  i: ["yo", "je", "ich", "io", "eu"],
  you: ["tú", "tu", "du", "tu", "você"],
  we: ["nosotros", "nous", "wir", "noi", "nós"],
  they: ["ellos", "ils", "sie", "loro", "eles"],
  he: ["él", "il", "er", "lui", "ele"],
  she: ["ella", "elle", "sie", "lei", "ela"],
  is: ["es", "est", "ist", "è", "é"],
  are: ["son", "sont", "sind", "sono", "são"],
  am: ["soy", "suis", "bin", "sono", "sou"],
  have: ["tengo", "ai", "habe", "ho", "tenho"],
  the: ["el", "le", "der", "il", "o"],
  a: ["un", "un", "ein", "un", "um"],
  and: ["y", "et", "und", "e", "e"],
  or: ["o", "ou", "oder", "o", "ou"],
  but: ["pero", "mais", "aber", "ma", "mas"],
  with: ["con", "avec", "mit", "con", "com"],
  for: ["para", "pour", "für", "per", "para"],
  in: ["en", "dans", "in", "in", "em"],
  of: ["de", "de", "von", "di", "de"],
  to: ["a", "à", "zu", "a", "para"],
  my: ["mi", "mon", "mein", "mio", "meu"],
  your: ["tu", "ton", "dein", "tuo", "seu"],
  friend: ["amigo", "ami", "freund", "amico", "amigo"],
  friends: ["amigos", "amis", "freunde", "amici", "amigos"],
  family: ["familia", "famille", "familie", "famiglia", "família"],
  house: ["casa", "maison", "haus", "casa", "casa"],
  home: ["hogar", "maison", "zuhause", "casa", "lar"],
  school: ["escuela", "école", "schule", "scuola", "escola"],
  student: ["estudiante", "étudiant", "student", "studente", "estudante"],
  students: ["estudiantes", "étudiants", "studenten", "studenti", "estudantes"],
  teacher: ["profesor", "professeur", "lehrer", "insegnante", "professor"],
  book: ["libro", "livre", "buch", "libro", "livro"],
  water: ["agua", "eau", "wasser", "acqua", "água"],
  food: ["comida", "nourriture", "essen", "cibo", "comida"],
  time: ["tiempo", "temps", "zeit", "tempo", "tempo"],
  day: ["día", "jour", "tag", "giorno", "dia"],
  today: ["hoy", "aujourd'hui", "heute", "oggi", "hoje"],
  tomorrow: ["mañana", "demain", "morgen", "domani", "amanhã"],
  yesterday: ["ayer", "hier", "gestern", "ieri", "ontem"],
  good: ["bueno", "bon", "gut", "buono", "bom"],
  bad: ["malo", "mauvais", "schlecht", "cattivo", "mau"],
  big: ["grande", "grand", "groß", "grande", "grande"],
  small: ["pequeño", "petit", "klein", "piccolo", "pequeno"],
  new: ["nuevo", "nouveau", "neu", "nuovo", "novo"],
  happy: ["feliz", "heureux", "glücklich", "felice", "feliz"],
  love: ["amor", "amour", "liebe", "amore", "amor"],
  like: ["gusta", "aime", "mag", "piace", "gosto"],
  want: ["quiero", "veux", "will", "voglio", "quero"],
  need: ["necesito", "besoin", "brauche", "ho bisogno", "preciso"],
  write: ["escribir", "écrire", "schreiben", "scrivere", "escrever"],
  read: ["leer", "lire", "lesen", "leggere", "ler"],
  learn: ["aprender", "apprendre", "lernen", "imparare", "aprender"],
  work: ["trabajo", "travail", "arbeit", "lavoro", "trabalho"],
  city: ["ciudad", "ville", "stadt", "città", "cidade"],
  world: ["mundo", "monde", "welt", "mondo", "mundo"],
  language: ["idioma", "langue", "sprache", "lingua", "idioma"],
  where: ["dónde", "où", "wo", "dove", "onde"],
  what: ["qué", "quoi", "was", "cosa", "o que"],
  how: ["cómo", "comment", "wie", "come", "como"],
  why: ["por qué", "pourquoi", "warum", "perché", "por que"],
  very: ["muy", "très", "sehr", "molto", "muito"],
  morning: ["mañana", "matin", "morgen", "mattina", "manhã"],
  night: ["noche", "nuit", "nacht", "notte", "noite"],
  cat: ["gato", "chat", "katze", "gatto", "gato"],
  dog: ["perro", "chien", "hund", "cane", "cão"],
};

function lookupFromEnglish(target: Lang) {
  const idx = SUPPORTED.indexOf(target);
  const map = new Map<string, string>();
  for (const [en, row] of Object.entries(GLOSSARY)) map.set(en, row[idx]);
  return map;
}

function lookupToEnglish(source: Lang) {
  const idx = SUPPORTED.indexOf(source);
  const map = new Map<string, string>();
  for (const [en, row] of Object.entries(GLOSSARY)) if (!map.has(row[idx])) map.set(row[idx], en);
  return map;
}

function replaceTerms(text: string, map: Map<string, string>) {
  // Longest phrases first so "thank you" wins over "you".
  const terms = [...map.keys()].sort((a, b) => b.length - a.length);
  let translated = 0;
  let out = text;
  const placeholders: string[] = [];
  for (const term of terms) {
    const pattern = new RegExp(`(?<![\\p{L}])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "giu");
    out = out.replace(pattern, (m) => {
      translated++;
      const value = map.get(term)!;
      placeholders.push(m[0] === m[0].toUpperCase() && m[0] !== m[0].toLowerCase() ? value[0].toUpperCase() + value.slice(1) : value);
      return `\u0000${placeholders.length - 1}\u0000`;
    });
  }
  out = out.replace(/\u0000(\d+)\u0000/g, (_m, i) => placeholders[Number(i)]);
  return { out, translated };
}

export function demoTranslate(text: string, source: string, target: string): TranslateResult | null {
  let result: { out: string; translated: number } | null = null;
  if (source === "en" && SUPPORTED.includes(target as Lang)) {
    result = replaceTerms(text, lookupFromEnglish(target as Lang));
  } else if (target === "en" && SUPPORTED.includes(source as Lang)) {
    result = replaceTerms(text, lookupToEnglish(source as Lang));
  } else if (SUPPORTED.includes(source as Lang) && SUPPORTED.includes(target as Lang)) {
    const toEn = replaceTerms(text, lookupToEnglish(source as Lang));
    result = replaceTerms(toEn.out, lookupFromEnglish(target as Lang));
  }
  if (!result) return null;
  return {
    text: result.out,
    note: `Demo glossary: ${result.translated} common word${result.translated === 1 ? "" : "s"} replaced word by word into ${languageLabel(target)}. Grammar and word order are not translated. Connect an AI provider for full translation.`,
  };
}
