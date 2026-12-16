import type { RenderedHtml } from "~/lib/portfolio/types";

const richTextClass = [
  "break-keep text-secondary [overflow-wrap:anywhere]",
  "[&_p]:[text-wrap:balance] [&_li]:[text-wrap:balance] [&_strong]:font-semibold [&_strong]:text-ink",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li+li]:mt-1.5 [&_li::marker]:text-muted",
  "[&_blockquote]:border-line [&_blockquote]:border-l [&_blockquote]:pl-4",
  "[&_hr]:my-5 [&_hr]:border-line",
  "[&_code]:rounded-ui [&_code]:bg-surface [&_code]:px-1 [&_code]:font-mono [&_code]:text-caption",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-ui [&_pre]:border [&_pre]:border-line [&_pre]:bg-surface [&_pre]:p-4",
  "[&_pre_code]:bg-transparent [&_pre_code]:px-0",
].join(" ");

const variants = {
  body: "[&>*+*]:mt-3",
  statement: [
    "text-lead [&>*+*]:mt-5 story:[&>*]:animate-statement",
    "[&>p:first-child]:mb-10 [&>p:first-child]:font-display [&>p:first-child]:text-ink [&>p:first-child]:text-statement",
    "max-sm:[&>p:first-child]:mb-8",
  ].join(" "),
};

export function RichText(props: { children: RenderedHtml; variant?: keyof typeof variants }) {
  return <div class={`${richTextClass} ${variants[props.variant ?? "body"]}`} innerHTML={props.children} />;
}
