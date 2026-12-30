import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import TL from "../../rils-timeline.json";

/**
 * Schulte-table test reel, v2: one continuous take, she stays in frame.
 * A card with a 5×5 grid sits on the chest (face stays clear). Cells are closed (lotto tokens) until the timer
 * starts, flip open, flip closed again at 0. Safe zone: nothing above y=320 or below y=1600.
 */
const FPS = 30;
const F = (s: number) => Math.round(s * FPS);
type V = { src: number[]; card: number; testStart: number; test: number; out: number; dur: number; caps: [number, number, string][] };
const DATA = TL as unknown as Record<"A" | "B", V>;
export const rilsDuration = (v: "A" | "B") => F(DATA[v].dur);

const FONT = "RilsInter";
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) {
  loadFont({ family: FONT, url: staticFile(`inter/inter-700-${sub}.woff2`), weight: "700" });
}

const GRID = [
  [14, 17, 10, 6, 9],
  [20, 4, 18, 24, 15],
  [1, 7, 12, 21, 8],
  [23, 25, 22, 11, 5],
  [2, 13, 19, 16, 3],
];
const DARK = "#4A3A2A";
const RUST = "#B5603F";
const CARD_W = 600;
const CELL = 102;
const GAP = 8;
const PAD = (CARD_W - 5 * CELL - 4 * GAP) / 2;
const HEAD = 118;
const CARD_H = HEAD + 5 * CELL + 4 * GAP + PAD;
const CARD_TOP = 1590 - CARD_H; // bottom edge at y=1590

const Cell: React.FC<{ n: number; open: number }> = ({ n, open }) => {
  // open: 0 = closed (a smaller blue tile covers the number), 1 = full blue tile with the number. Flip around the vertical axis.
  const sx = Math.max(0.02, Math.abs(Math.cos(open * Math.PI)));
  const showNumber = open >= 0.5;
  return (
    <div style={{ width: CELL, height: CELL, borderRadius: 14, background: "#E8DFCF", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {showNumber ? (
        <div style={{ width: CELL, height: CELL, borderRadius: 14, background: "#A9C1D1", boxShadow: "0 3px 6px rgba(74,58,42,0.18)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scaleX(${sx})` }}>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 50, color: "#F4EFE5", lineHeight: 1 }}>{n}</span>
        </div>
      ) : (
        <div style={{ width: 78, height: 78, borderRadius: 12, background: "#A9C1D1", boxShadow: "0 3px 6px rgba(74,58,42,0.18)", transform: `scaleX(${sx})` }} />
      )}
    </div>
  );
};

const Card: React.FC<{ d: V; t: number; caption: string | null }> = ({ d, t, caption }) => {
  const tIn = d.card, tOut = d.out, T0 = d.testStart, T1 = d.testStart + d.test;
  const appear = interpolate(t, [tIn, tIn + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const leave = interpolate(t, [tOut - 0.25, tOut], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const s = Math.min(appear, leave);
  if (t < tIn || t > tOut) return null;
  const left = Math.max(0, d.test - (t - T0));
  const timing = t >= T0 && t <= T1 + 0.4;
  const color = left <= 10 ? RUST : DARK;
  const n = t >= T1 ? 0 : Math.ceil(left - 1e-6);
  const BAR = 360;
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - CARD_W) / 2,
        top: CARD_TOP,
        width: CARD_W,
        height: CARD_H,
        borderRadius: 26,
        background: "#F4EFE5",
        border: "2px solid rgba(74,58,42,0.35)",
        boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
        transform: `scale(${s})`,
        opacity: Math.min(1, s * 1.5),
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, width: CARD_W, height: HEAD, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {caption ? (
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 54, lineHeight: 1, color: DARK, whiteSpace: "nowrap" }}>{caption}</div>
        ) : timing ? (
          <>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 76, lineHeight: 1, color, fontVariantNumeric: "tabular-nums" }}>{n}</div>
            <div style={{ marginTop: 10, width: BAR, height: 7, borderRadius: 4, position: "relative", background: color === RUST ? "rgba(181,96,63,0.18)" : "rgba(74,58,42,0.14)" }}>
              <div style={{ position: "absolute", right: 0, top: 0, height: 7, width: (BAR * left) / d.test, background: color, borderRadius: 4 }} />
            </div>
          </>
        ) : null}
      </div>
      <div style={{ position: "absolute", top: HEAD, left: PAD, display: "grid", gridTemplateColumns: `repeat(5, ${CELL}px)`, gap: GAP }}>
        {GRID.flat().map((num, i) => {
          const r = Math.floor(i / 5), c = i % 5;
          const delay = (r + c) * 0.045;
          const o1 = interpolate(t, [T0 + delay, T0 + delay + 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const o2 = interpolate(t, [T1 + delay, T1 + delay + 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <Cell key={i} n={num} open={o1 - o2} />;
        })}
      </div>
    </div>
  );
};

/** 2–3 words at a time, no animation. Baseline ≈ y 1380 (moves into the card header while the card is up). */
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
  const f = useCurrentFrame();
  const t = f / FPS;
  const cap = d.caps.find(([a, b]) => f >= F(a) && f < F(b));
  const cardUp = t >= d.card && t <= d.out;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo src={staticFile(`rils-${v}-src.mov`)} startFrom={F(d.src[0])} muted style={{ width: "100%", height: "100%" }} />
      <Card d={d} t={t} caption={cardUp && cap ? cap[2] : null} />
      {!cardUp && cap ? <Caption text={cap[2]} /> : null}
    </AbsoluteFill>
  );
};
