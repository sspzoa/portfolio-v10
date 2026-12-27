import { Link, Meta, Title } from "@solidjs/meta";
import { For, Show } from "solid-js";
import { extendedFontStylesheets } from "~/lib/extended-fonts";
import { profile } from "~/lib/profile";
import { canonicalUrl, siteUrl } from "~/lib/seo";

export function PageMetadata(props: {
  title: string;
  description: string;
  path: string;
  image: { url: string; width: number; height: number; alt: string };
  extendedFonts: boolean;
}) {
  return (
    <>
      <Title>{props.title}</Title>
      <Meta name="description" content={props.description} />
      <Meta name="author" content={profile.englishName} />
      <Meta name="robots" content="max-image-preview:large" />
      <Meta property="og:type" content="website" />
      <Meta property="og:title" content={props.title} />
      <Meta property="og:description" content={props.description} />
      <Meta property="og:url" content={canonicalUrl(props.path)} />
      <Meta property="og:site_name" content={`${profile.name} 포트폴리오`} />
      <Meta property="og:locale" content="ko_KR" />
      <Meta property="og:image" content={`${siteUrl}${props.image.url}`} />
      <Meta property="og:image:width" content={String(props.image.width)} />
      <Meta property="og:image:height" content={String(props.image.height)} />
      <Meta property="og:image:alt" content={props.image.alt} />
      <Meta name="twitter:card" content="summary_large_image" />
      <Show when={props.extendedFonts}>
        <For each={extendedFontStylesheets}>{(href) => <Link rel="stylesheet" href={href} />}</For>
      </Show>
    </>
  );
}
