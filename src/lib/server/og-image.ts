import "server-only";
import { renderAsync } from "@resvg/resvg-js";
import satori, { type Font } from "satori";
import { socialImage, workSocialSize } from "~/lib/seo";
import type { socialCard } from "~/lib/server/social";
import voice from "../../../assets/fonts/hahmlet.woff?inline";
import text from "../../../assets/fonts/wanted-sans.woff?inline";

function font(name: string, source: string): Font {
  return { name, data: Buffer.from(source.slice(source.indexOf(",") + 1), "base64"), weight: 600 };
}

const fonts = [font("Wanted", text), font("Hahmlet", voice)];

function box(style: Record<string, unknown>, children: unknown) {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

export async function renderCard(card: ReturnType<typeof socialCard>) {
  const { lines, bars, work, byline } = card;
  const size = work ? workSocialSize : socialImage;
  const longest = Math.max(...lines.map((line) => Array.from(line).length));
  const fontSize = Math.min(60, 430 / lines.length, 690 / longest);
  const copy = box({ width: 734, padding: 44, flexDirection: "column", justifyContent: "center" }, [
    box({ fontSize: 24, marginBottom: 30, whiteSpace: "pre" }, byline),
    ...lines.map((line, i) =>
      box(
        work
          ? { fontSize: i ? 32 : 66, marginTop: 16, lineClamp: i ? 5 : 2, overflow: "hidden", wordBreak: "keep-all" }
          : {
              fontFamily: "Hahmlet",
              fontSize,
              letterSpacing: -0.055 * fontSize,
              lineHeight: 1.23,
              whiteSpace: "nowrap",
            },
        line,
      ),
    ),
  ]);
  const width = size.width - 734;
  const mark = Math.min(work ? 166 : 44, (width / bars.length) * 0.54);
  const strips = bars.map(({ color, symbol, initial }, i) => {
    const start = Math.round((width * i) / bars.length);
    const end = Math.round((width * (i + 1)) / bars.length);
    return box(
      {
        width: end - start,
        height: "100%",
        backgroundColor: color,
        color: "white",
        fontSize: mark,
        alignItems: "center",
        justifyContent: "center",
      },
      symbol
        ? { type: "img", props: { src: symbol, width: mark, height: mark, style: { objectFit: "contain" } } }
        : initial,
    );
  });
  const svg = await satori(
    box({ ...size, backgroundColor: "white", color: "#0c0c0d", fontFamily: "Wanted", fontWeight: 600 }, [
      copy,
      ...strips,
    ]),
    { ...size, fonts },
  );
  const image = await renderAsync(svg, { font: { loadSystemFonts: false } });
  return new Uint8Array(image.asPng());
}
