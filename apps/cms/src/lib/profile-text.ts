import type { ProfileSectionDto } from "@dbc/types";

/**
 * Board member profiles are edited as plain text:
 *
 *   ### Small label above the title (optional)
 *   ## Section title
 *   A paragraph.
 *
 *   Another paragraph.
 *   > A paragraph in the member's own words (shown as a quote section)
 *
 * Blank lines separate paragraphs; a "### " or "## " line after any
 * paragraph starts a new section.
 */
export function sectionsToText(sections: ProfileSectionDto[] | null | undefined): string {
  if (!sections?.length) return "";
  return sections
    .map((s) => {
      const lines: string[] = [];
      if (s.kicker) lines.push(`### ${s.kicker}`);
      if (s.title) lines.push(`## ${s.title}`);
      const paras = s.paragraphs.map((p) => (s.quote ? `> ${p}` : p));
      return [...lines, ...(lines.length ? [""] : []), paras.join("\n\n")].join("\n");
    })
    .join("\n\n");
}

export function textToSections(text: string | null | undefined): ProfileSectionDto[] | null {
  if (!text?.trim()) return null;
  const sections: ProfileSectionDto[] = [];
  let cur: ProfileSectionDto = { paragraphs: [] };
  let para: string[] = [];

  const flushPara = () => {
    const t = para.join(" ").trim();
    if (t) {
      if (t.startsWith(">")) {
        cur.quote = true;
        cur.paragraphs.push(t.replace(/^>\s*/, ""));
      } else cur.paragraphs.push(t);
    }
    para = [];
  };
  const flushSection = () => {
    flushPara();
    if (cur.paragraphs.length) sections.push(cur);
    cur = { paragraphs: [] };
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("### ")) {
      flushPara();
      if (cur.paragraphs.length || cur.kicker || cur.title) flushSection();
      cur.kicker = line.slice(4).trim();
    } else if (line.startsWith("## ")) {
      flushPara();
      if (cur.paragraphs.length || cur.title) flushSection();
      cur.title = line.slice(3).trim();
    } else if (!line) flushPara();
    else para.push(line);
  }
  flushSection();
  return sections.length ? sections : null;
}
