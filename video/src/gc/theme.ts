import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender, staticFile } from "remotion";

const handle = delayRender("Loading Manrope and Lora");
const CYRILLIC = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116";
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

Promise.all(
  (
    [
      ["Manrope", "cyrillic", CYRILLIC],
      ["Manrope", "latin", LATIN],
      ["Lora", "cyrillic", CYRILLIC],
      ["Lora", "latin", LATIN],
    ] as const
  ).map(([family, subset, unicodeRange]) =>
    loadFont({
      family,
      url: staticFile(`bl-fonts/${family}-${subset}.woff2`),
      weight: "100 900",
      format: "woff2",
      unicodeRange,
    }),
  ),
)
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));

export const SANS = "Manrope";
export const SERIF = "Lora";

/** From style.md. */
export const CREAM = "#F9F6F0";
export const GOLD = "#CAA463";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** Text lives in the upper third, flush left at 90px. */
export const TEXT_X = 90;
export const TEXT_TOP = 300;
export const BODY_SIZE = 46;
export const NOTE_SIZE = 26;
export const LEADING = 1.22;

/** 250 ms in, 200 ms out, with a 12px rise. */
export const IN_F = Math.round(0.25 * FPS);
export const OUT_F = Math.round(0.2 * FPS);
export const RISE = 12;
