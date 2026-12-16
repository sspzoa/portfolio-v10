import "server-only";
import MarkdownIt from "markdown-it";
import type { RenderedHtml } from "~/lib/portfolio/types";
import { safeUrl } from "~/lib/safe-url";

const linkProtocols = ["https:", "http:", "mailto:"];

const markdown = new MarkdownIt("commonmark", { html: false });
markdown.validateLink = () => true;
markdown.renderer.rules.link_open = (tokens, index) => {
  const href = safeUrl(String(tokens[index].attrGet("href") ?? ""), linkProtocols);
  let depth = 1;
  for (let end = index + 1; end < tokens.length; end++) {
    if (tokens[end].type === "link_open") depth++;
    if (tokens[end].type === "link_close" && --depth === 0) {
      tokens[end].meta = { allowed: href !== null };
      break;
    }
  }
  return href ? `<a href="${markdown.utils.escapeHtml(href)}" target="_blank" rel="noopener noreferrer">` : "";
};
markdown.renderer.rules.link_close = (tokens, index) => (tokens[index].meta?.allowed ? "</a>" : "");
markdown.renderer.rules.image = (tokens, index, options, env, renderer) =>
  markdown.utils.escapeHtml(renderer.renderInlineAsText(tokens[index].children ?? [], options, env));
markdown.renderer.rules.heading_open = () => "<p>";
markdown.renderer.rules.heading_close = () => "</p>\n";

markdown.renderer.rules.text = (tokens, index, _options, env) => {
  const text = markdown.utils.escapeHtml(tokens[index].content);
  if (!env?.highlightMetrics) return text;
  return text.replace(
    /(?<![\d.,])\d+(?:,\d{3})*(?:\.\d+)?[억만천]?여? *(?:등록 계정|페이지뷰|건|명|회|%)/g,
    "<strong>$&</strong>",
  );
};

export function renderMarkdown(content: string, options = { highlightMetrics: false }): RenderedHtml {
  return markdown.render(content.replace(/^([\t ]*)•[\t ]+/gm, "$1- "), options) as RenderedHtml;
}
