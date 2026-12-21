// Pure helpers: turn the plain-text description written in the admin into
// blocks for the event page, and into a short summary for the landing.

export type DescriptionBlock =
  | { kind: "text"; text: string }
  | { kind: "schedule"; title: string; items: { time: string; text: string }[] }
  | { kind: "list"; title: string; items: string[] };

const SCHEDULE_RE = /^(\d{1,2}:\d{2}\s?[ap]\.?\s?m\.?)\s*[·–—-]\s*(.+)$/i;
const BULLET_RE = /^[•*-]\s+(.+)$/;
const MAX_TITLE = 40;

function isTitle(line: string): boolean {
  return line.length <= MAX_TITLE && /\p{Lu}/u.test(line) && line === line.toUpperCase();
}

/**
 * A section is an ALL-CAPS line directly above "10:00 a.m. · …" lines (a
 * schedule) or "• …" lines (a list). Everything else stays plain text.
 */
export function parseEventDescription(description: string): DescriptionBlock[] {
  const lines = description.replace(/\r\n?/g, "\n").split("\n");
  const blocks: DescriptionBlock[] = [];
  let text: string[] = [];

  const flushText = () => {
    const joined = text.join("\n").trim();
    if (joined) blocks.push({ kind: "text", text: joined });
    text = [];
  };

  for (let i = 0; i < lines.length; ) {
    const title = lines[i].trim();
    const itemRe = isTitle(title)
      ? [SCHEDULE_RE, BULLET_RE].find((re) => re.test(lines[i + 1]?.trim() ?? ""))
      : undefined;
    if (!itemRe) {
      text.push(lines[i]);
      i += 1;
      continue;
    }

    flushText();
    i += 1;
    const matches: RegExpExecArray[] = [];
    for (let match; i < lines.length && (match = itemRe.exec(lines[i].trim())); i += 1) matches.push(match);
    blocks.push(
      itemRe === SCHEDULE_RE
        ? { kind: "schedule", title, items: matches.map(([, time, what]) => ({ time, text: what })) }
        : { kind: "list", title, items: matches.map(([, what]) => what) },
    );
  }
  flushText();
  return blocks;
}

/**
 * Short version for the landing: the text before the first section, cut at the
 * last whole sentence that fits. `trimmed` = the event page has more to read.
 */
export function eventSummary(description: string, max = 260): { text: string; trimmed: boolean } {
  const blocks = parseEventDescription(description);
  const intro = blocks[0]?.kind === "text" ? blocks[0].text : "";
  if (intro.length <= max) return { text: intro, trimmed: blocks.length > 1 || !intro };

  const head = intro.slice(0, max + 1);
  const sentences = [...head.matchAll(/[.!?…](?=\s)/g)];
  const last = sentences.at(-1);
  if (last) return { text: head.slice(0, last.index + 1), trimmed: true };

  const cut = head.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return { text: `${cut.slice(0, space > 0 ? space : max).replace(/[\s,;:]+$/, "")}…`, trimmed: true };
}
