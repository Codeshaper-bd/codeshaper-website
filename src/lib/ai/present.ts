/** How an answer is laid out. Pure: no imports, so the tests can run it. */

/** A reply's closing question, taken out so the screen can keep it below any cards, where it is found. */
export function splitQuestion(text: string): { lead: string; question: string | null } {
  const whole = text.trim();
  if (!whole.endsWith("?")) return { lead: whole, question: null };
  // the last sentence: after the final end mark that is followed by a space
  const ends = [...whole.slice(0, -1).matchAll(/[.!?।]\s+/g)];
  const last = ends.at(-1);
  if (!last) return { lead: "", question: whole };
  const cut = last.index + last[0].length;
  return { lead: whole.slice(0, cut).trim(), question: whole.slice(cut) };
}

const OPENS_A_QUESTION = /^(who|what|which|where|when|why|how|can|could|do|does|is|are|would|will|should|shall)\b/i;

/**
 * What to show of a reply still arriving. A closing question is placed below the cards once the reply
 * is whole, so an unfinished or final sentence that reads like one is not shown above them first.
 */
export function visibleWhileStreaming(text: string): string {
  const whole = text.trim();
  const ends = [...whole.slice(0, -1).matchAll(/[.!?।]\s+/g)];
  const cut = ends.length ? ends[ends.length - 1].index + ends[ends.length - 1][0].length : 0;
  const tail = whole.slice(cut);
  const finishedOtherwise = /[.!।]$/.test(tail);
  return !finishedOtherwise && OPENS_A_QUESTION.test(tail) ? whole.slice(0, cut).trim() : whole;
}

const TABLE_RULE = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;

/**
 * Replies are plain text, but some models write Markdown anyway. This turns it into plain lines before it is
 * shown or copied: tables become "- first cell: other cells" lines (the header row and the rule line are
 * dropped), <br> becomes a line break or ", " inside a table, headings, bold, italics and code marks lose their
 * symbols, and links keep their words. Text without Markdown comes back unchanged.
 */
export function plainText(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (TABLE_RULE.test(line) && line.includes("-")) continue;
    if (TABLE_ROW.test(line)) {
      // a header row is the one directly above the rule line
      if (i + 1 < lines.length && TABLE_RULE.test(lines[i + 1])) continue;
      const cells = line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) =>
          c
            .replace(/<br\s*\/?>/gi, ", ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\s*,\s*/g, ", ")
            .replace(/(^|, )[•·*-] /g, "$1")
            .replace(/^,\s*|,\s*$/g, "")
            .trim(),
        )
        .filter(Boolean);
      if (cells.length) out.push(`- ${cells[0]}${cells.length > 1 ? `: ${cells.slice(1).join(" · ")}` : ""}`);
      continue;
    }
    out.push(line.replace(/<br\s*\/?>/gi, "\n").replace(/^\s{0,3}#{1,6}\s+/, ""));
  }
  return out
    .join("\n")
    .replace(/<\/?(?:b|i|u|em|strong|p|span|code)>/gi, "")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/__([^_\n]+)__/g, "$1")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, "$1$2")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/\[([^\]\n]+)\]\((?:https?:\/\/|\/)[^)\s]*\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\n{3,}/g, "\n\n");
}
