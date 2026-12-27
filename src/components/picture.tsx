import type { PictureSource } from "~/lib/views";

export function Picture(props: {
  source: PictureSource;
  alt: string;
  sizes: string;
  class?: string;
  eager?: boolean;
  transitionName?: string;
}) {
  return (
    <picture>
      <source type="image/avif" srcset={props.source.avif} sizes={props.sizes} />
      <img
        src={props.source.fallback}
        alt={props.alt}
        width={props.source.width}
        height={props.source.height}
        loading={props.eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        class={props.class}
        style={{ "view-transition-name": props.transitionName }}
      />
    </picture>
  );
}
