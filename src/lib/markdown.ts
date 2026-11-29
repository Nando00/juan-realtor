import { Marked } from "marked";

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]!,
  );
}

export function isSafeUrl(value: string, image = false) {
  if (/[\s\\\u0000-\u001f]/.test(value)) return false;
  return (
    /^\/(?!\/)/.test(value) ||
    /^https?:\/\//i.test(value) ||
    (!image && /^(#|mailto:|tel:)/i.test(value))
  );
}

const markdown = new Marked({
  gfm: true,
  renderer: {
    html() {
      return "";
    },
    heading({ tokens, depth }) {
      const level = Math.max(2, depth);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      if (!isSafeUrl(href)) return label;
      return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}>${label}</a>`;
    },
    image({ href, text }) {
      if (!isSafeUrl(href, true)) return escapeHtml(text);
      return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" />`;
    },
  },
});

export function renderMarkdown(content: string) {
  return markdown.parse(content, { async: false }) as string;
}
