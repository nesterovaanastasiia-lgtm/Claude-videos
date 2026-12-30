import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import TL from "../../rils-timeline.json";

/** Schulte-table test reel. Hard cuts only, no effects. Safe zone: nothing above y=320 or below y=1600. */
const FPS = 30;
const F = (s: number) => Math.round(s * FPS);
type V = { intro: number[]; outro: number[]; testStart: number; test: number; dur: number; caps: [number, number, string][] };
const DATA = TL as unknown as Record<"A" | "B", V>;
export const rilsDuration = (v: "A" | "B") => F(DATA[v].dur);

const FONT = "RilsInter";
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) {
  loadFont({ family: FONT, url: staticFile(`inter/inter-700-${sub}.woff2`), weight: "700" });
}

/** Countdown 30 → 0 above the table, with a thin bar emptying from left to right. */
const Timer: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const left = Math.max(0, total - t);
  const n = f >= F(total) - 6 ? 0 : Math.ceil(left - 1e-6);
  const color = left <= 10 ? "#B5603F" : "#4A3A2A";
  const W = 420;
  return (
    <div style={{ position: "absolute", top: 340, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 130, lineHeight: 1, color, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <div style={{ marginTop: 14, width: W, height: 8, position: "relative", borderRadius: 4, background: color === "#B5603F" ? "rgba(181,96,63,0.18)" : "rgba(74,58,42,0.14)" }}>
        <div style={{ position: "absolute", right: 0, top: 0, height: 8, width: (W * left) / total, background: color, borderRadius: 4 }} />
      </div>
    </div>
  );
};

/** 2–3 words at a time, appear and disappear with no animation. Baseline ≈ y 1380. */
const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      width: 1000,
      top: 1380 - 70 * 0.92,
      textAlign: "center",
      whiteSpace: "nowrap",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 70,
      lineHeight: 1,
      color: "#F2EADC",
      textShadow: "0 0 18px rgba(0,0,0,0.6), 0 3px 8px rgba(0,0,0,0.6)",
    }}
  >
    {text}
  </div>
);

export const RilsReel: React.FC<{ v: "A" | "B" }> = ({ v }) => {
  const d = DATA[v];
  const src = staticFile(`rils-${v}-src.mov`);
  const L1 = F(d.intro[1] - d.intro[0]);
  const LT = F(d.test);
  const L2 = F(d.outro[1] - d.outro[0]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={L1}>
        <OffthreadVideo src={src} startFrom={F(d.intro[0])} muted style={{ width: "100%", height: "100%" }} />
      </Sequence>
      <Sequence from={L1} durationInFrames={LT}>
        <AbsoluteFill style={{ backgroundColor: "#F4EFE5" }}>
          <Img src={staticFile("rils/table.png")} style={{ width: "100%", height: "100%" }} />
          <Timer total={d.test} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={L1 + LT} durationInFrames={L2}>
        <OffthreadVideo src={src} startFrom={F(d.outro[0])} muted style={{ width: "100%", height: "100%" }} />
      </Sequence>
      {d.caps.map(([a, b, text], k) => (
        <Sequence key={k} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}>
          <Caption text={text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
