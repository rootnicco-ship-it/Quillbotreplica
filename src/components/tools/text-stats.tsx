import { countWords } from "@/lib/text";

export function TextStats({ text, max }: { text: string; max?: number }) {
  const chars = text.length;
  const over = max !== undefined && chars > max;
  return (
    <p className="flex gap-3 text-xs tabular-nums text-ink-faint" aria-live="polite">
      <span>{countWords(text).toLocaleString()} words</span>
      <span className={over ? "font-semibold text-ember" : ""}>
        {chars.toLocaleString()}
        {max ? ` / ${max.toLocaleString()}` : ""} characters
      </span>
    </p>
  );
}
