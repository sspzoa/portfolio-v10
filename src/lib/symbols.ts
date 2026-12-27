import bapNet from "../../tools/thumbnails/projects/bap-net/logo.svg?raw";
import bapsang from "../../tools/thumbnails/projects/bapsang/logo.svg?raw";
import dimigoin from "../../tools/thumbnails/projects/dimigoin-lite/logo.svg?raw";
import dimipay from "../../tools/thumbnails/projects/dimipay-v2/logo.svg?raw";
import dpos from "../../tools/thumbnails/projects/dpos/logo.svg?raw";
import horang from "../../tools/thumbnails/projects/horang/logo.svg?raw";
import tnote from "../../tools/thumbnails/projects/tnote/logo.svg?raw";

export const symbols = new Map(
  Object.entries({
    "bap-net": bapNet,
    bapsang,
    "dimigoin-lite": dimigoin,
    "dimipay-v2": dimipay,
    dpos,
    horang,
    tnote,
  }).map(([slug, svg]) => [slug, `data:image/svg+xml;base64,${btoa(svg.replace(/#[a-f0-9]{6}/gi, "#ffffff"))}`]),
);
