// Small formatting helpers for content that is edited in the CMS as plain text.

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The opening marker must touch a non-space character and the closing marker
// must follow one, so stray asterisks ("4.5* rating", "2 * 3") are left alone.
const BOLD = /\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/g;
const ACCENT = /(?<![*\w])\*(?=[^\s*])([^*]+?)(?<=[^\s*])\*(?![*\w])/g;

/**
 * Inline emphasis for short copy:
 *   **text** -> <strong>    *text* -> <em class="acc"> (gradient accent)
 * Everything else is escaped, so the result is safe to use with set:html.
 */
export function inlineFormat(text: string = ""): string {
  // Bold is swapped for placeholders first so the accent rule cannot pair up
  // with the asterisks of a bold marker; nesting (***both***) still works.
  const accent = (s: string) => s.replace(ACCENT, '<em class="acc">$1</em>');
  const bold: string[] = [];
  const withBold = escapeHtml(text ?? "").replace(BOLD, (_m, inner) => {
    bold.push(accent(inner));
    return `\u0000${bold.length - 1}\u0000`;
  });
  return accent(withBold).replace(/\u0000(\d+)\u0000/g, (_m, i) => `<strong>${bold[Number(i)]}</strong>`);
}

/** Escapes text and keeps hyphenated words ("health-tech") on one line. */
export function noBreakHyphens(text: string = ""): string {
  return escapeHtml(text ?? "").replace(/\S+-\S+/g, '<span class="nb">$&</span>');
}

/** mailto: link with an optional subject. */
export function mailto(email: string, subject?: string): string {
  return subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
}

/** "Aisha — Biometric Health Assistant" -> "aisha"; "Real Estate Price Predictor" -> "real-estate-price-predictor". */
export function slugify(title: string = ""): string {
  const head = (title ?? "").split(/\s[—–|:]\s/)[0];
  return (
    head
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

/** Unique slugs for a list of titles, in order (a repeated title gets "-2", "-3"...). */
export function uniqueSlugs(titles: string[]): string[] {
  const seen = new Map<string, number>();
  return titles.map((t) => {
    const s = slugify(t);
    const n = (seen.get(s) ?? 0) + 1;
    seen.set(s, n);
    return n === 1 ? s : `${s}-${n}`;
  });
}

/**
 * Splits "2021 – 2025 · University" or "Issuer · Apr 2024 – Sep 2024" into the
 * part that looks like a date and the rest, whichever order they were typed in.
 */
export function splitWhen(subtitle: string = ""): { when: string; rest: string } {
  const parts = (subtitle ?? "").split(/\s+[·|]\s+/).map((p) => p.trim()).filter(Boolean);
  const isDate = (p: string) => /\b(19|20)\d{2}\b|\bpresent\b|\bongoing\b/i.test(p);
  const when = parts.filter(isDate).join(" · ");
  const rest = parts.filter((p) => !isDate(p)).join(" · ");
  return { when, rest };
}

/** Short call-to-action text for an outbound project link. */
export function linkLabel(url: string = ""): string {
  if (/github\.com/i.test(url)) return "View on GitHub";
  if (/linkedin\.com/i.test(url)) return "Find me on LinkedIn";
  if (/^mailto:/i.test(url)) return "Email me";
  return "View project";
}

/** True for links that leave the site. */
export const isExternal = (url: string = "") => /^https?:\/\//i.test(url);
