// Small formatting helpers for content that is edited in the CMS as plain text.

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The opening marker must touch a non-space character and the closing marker
// must follow one, so stray asterisks ("4.5* rating", "2 * 3") are left alone.
const BOLD = /\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/g;
const ACCENT = /(?<![*\w])\*(?=[^\s*])([^*]+?)(?<=[^\s*])\*(?![*\w])/g;

/**
 * Inline emphasis for short copy:
 *   **text** -> bold    *text* -> accent colour
 * Everything else is escaped, so the result is safe to use with set:html.
 */
export function inlineFormat(text: string = ""): string {
  // Bold is swapped for placeholders first so the accent rule cannot pair up
  // with the asterisks of a bold marker; nesting (***both***) still works.
  const accent = (s: string) => s.replace(ACCENT, '<span class="font-medium text-sky-400">$1</span>');
  const bold: string[] = [];
  const withBold = escapeHtml(text ?? "").replace(BOLD, (_m, inner) => {
    bold.push(accent(inner));
    return `\u0000${bold.length - 1}\u0000`;
  });
  return accent(withBold)
    .replace(/\u0000(\d+)\u0000/g, (_m, i) => `<strong class="font-semibold text-white/90">${bold[Number(i)]}</strong>`);
}

// Order matters: strings are matched before comments so "//" or "#" inside a
// string is not treated as a comment.
//   1 string   "..."  '...'  `...`
//   2 comment  // ...  (not after ":" or a word char, so URLs survive)
//              # ...   (only at line start or after whitespace, followed by a space, "!" or end of line)
//   3 annotation / decorator  @Name
//   4 keyword
//   5 class or interface name
//   6 function or method name being declared or called
const CODE_TOKENS =
  /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|((?<![:\w])\/\/.*$|(?<=^|\s)#(?=[ !]|$).*$)|(@\w+)|\b(public|private|protected|class|interface|return|new|static|final|void|if|else|for|while|import|package|def|async|await|const|let|var|function|from|extends|implements|throws|try|catch)\b|(?<=\b(?:class|interface)\s+)(\w+)|(?<![.@\w])([a-z_]\w*)(?=\()/gm;

/** Lightweight syntax colouring for the home page code window. Returns safe HTML. */
export function highlightCode(code: string = ""): string {
  // A CMS textarea may save Windows line endings; "$" would not match before "\r".
  const src = (code ?? "").replace(/\r\n?/g, "\n");
  let out = "";
  let last = 0;
  for (const m of src.matchAll(CODE_TOKENS)) {
    const [match, str, comment, annotation, keyword, className, fn] = m;
    const cls = str
      ? "text-emerald-300"
      : comment
        ? "text-slate-500"
        : annotation
          ? "text-indigo-400"
          : keyword
            ? "text-sky-400"
            : className
              ? "text-amber-300"
              : fn
                ? "text-blue-300"
                : "";
    out += escapeHtml(src.slice(last, m.index));
    out += `<span class="${cls}">${escapeHtml(match)}</span>`;
    last = (m.index ?? 0) + match.length;
  }
  return out + escapeHtml(src.slice(last));
}

/** mailto: link with an optional subject. */
export function mailto(email: string, subject?: string): string {
  return subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
}
