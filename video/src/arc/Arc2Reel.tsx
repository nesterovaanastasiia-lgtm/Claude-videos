import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import TL from "../../arc2-timeline.json";

/** «Чотири архетипи» reel: same look as the Hedy Lamarr reel (text above the head, photos at chest level, white type). */
const FPS = 30;
const S = (sec: number) => Math.round(sec * FPS);
export const ARC2_DURATION = S(TL.dur);

const FONT = "Arc2InterTight";
for (const [file, style] of [
  ["intertight-cyrillic.woff2", "normal"],
  ["intertight-latin.woff2", "normal"],
  ["intertight-cyrillic-italic.woff2", "italic"],
  ["intertight-latin-italic.woff2", "italic"],
] as const) {
  loadFont({ family: FONT, url: staticFile(`card-fonts/${file}`), weight: "100 900", style });
}

const SHADOW = "0 2px 10px rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.35)";
const KEYS = TL.keys as [number, number, string[]][];
const ZOOMB = TL.zoom as number[];
const BOUNDS = ZOOMB;

/** Slow push-in / pull-out per meaning block; anchored near the top so the head never rises into the text. */
const Camera: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = BOUNDS.filter((c) => t >= c).length;
  const a = i === 0 ? 0 : BOUNDS[i - 1];
  const b = i < BOUNDS.length ? BOUNDS[i] : TL.dur;
  const p = Math.min(1, Math.max(0, (t - a) / Math.max(0.5, b - a)));
  const e = p * p * (3 - 2 * p);
  const z = i % 2 === 0 ? 1.0 + 0.05 * e : 1.05 - 0.05 * e;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile("arc2-cut.mov")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 12%" }}
      />
    </AbsoluteFill>
  );
};

/** Soft shade over the light wall so white type reads; no coloured plates. */
const TopShade: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(180deg, rgba(0,0,0,0.50) 0%, rgba(0,0,0,0.30) 8%, rgba(0,0,0,0.08) 13%, rgba(0,0,0,0) 16%)",
    }}
  />
);

const Rich: React.FC<{ text: string; accentScale?: number; accentWeight?: number }> = ({ text, accentScale = 1.1, accentWeight = 800 }) => (
  <>
    {text.split("*").map((p, k) =>
      k % 2 === 1 ? (
        <span key={k} style={{ fontStyle: "italic", fontWeight: accentWeight, fontSize: `${accentScale}em` }}>
          {p}
        </span>
      ) : (
        <span key={k}>{p}</span>
      ),
    )}
  </>
);

const useInOut = (dur: number, outF = 5) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 16, stiffness: 190 } });
  const out = interpolate(f, [dur - outF, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { f, s, o: Math.min(s * 1.4, out) };
};

/** Meaning of the block, above the head: light line + heavy italic accent; thin rule draws in underneath. */
const KeyLine: React.FC<{ lines: string[]; dur: number; reveal?: boolean }> = ({ lines, dur, reveal }) => {
  const { f, s, o } = useInOut(dur);
  const single = lines.length === 1;
  const rule = interpolate(f, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: reveal ? 92 : single ? 112 : 88,
          width: 1000,
          textAlign: "center",
          fontFamily: FONT,
          color: "#fff",
          textShadow: SHADOW,
          opacity: o,
          transform: `translateY(${(1 - s) * 14}px) scale(${reveal ? 0.92 + 0.08 * s : 1})`,
          letterSpacing: "-0.025em",
          lineHeight: 1.04,
        }}
      >
        {lines.map((l, k) => {
          const accent = l.includes("*");
          const size = reveal ? 88 : single ? 58 : accent ? 54 : 42;
          return (
            <div key={k} style={{ whiteSpace: "nowrap", fontWeight: reveal ? 800 : accent ? 600 : 400, fontStyle: reveal ? "italic" : "normal", letterSpacing: reveal ? "0.02em" : undefined, fontSize: size }}>
              <Rich text={l} />
            </div>
          );
        })}
        <div style={{ height: 2, width: 120 * rule, background: "rgba(255,255,255,0.85)", margin: "8px auto 0" }} />
      </div>
    </AbsoluteFill>
  );
};

/** One-line subtitle right under the key line, still above the hair. */
const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 2, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const inn = interpolate(f, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1012,
          whiteSpace: "nowrap",
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: text.length > 26 ? 42 : 46,
          letterSpacing: "-0.01em",
          color: "#fff",
          WebkitTextStroke: "5px rgba(15,15,15,0.7)",
          paintOrder: "stroke fill",
          textShadow: "0 2px 8px rgba(0,0,0,0.45)",
          opacity: Math.min(out, inn),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Photo(s) at chest level: thin white border, soft shadow, slow push inside the frame. */
const Photos: React.FC<{ files: string[]; dur: number; idx: number }> = ({ files, dur, idx }) => {
  const { f, s, o } = useInOut(dur, 6);
  const kb = interpolate(f, [0, dur], [1.0, 1.08]);
  const pair = files.length > 1;
  return (
    <AbsoluteFill>
      {files.map((file, k) => {
        const [iw, ih] = (TL.dims as Record<string, number[]>)[file];
        const maxW = pair ? 420 : 640, maxH = pair ? 360 : 460;
        const sc = Math.min(maxW / iw, maxH / ih);
        const W = Math.round(iw * sc), H = Math.round(ih * sc);
        const rot = pair ? (k === 0 ? -3 : 3) : idx % 2 === 0 ? -1.6 : 1.6;
        const left = pair ? (k === 0 ? 540 - 20 - W : 560) : (1080 - W) / 2;
        return (
          <div
            key={file}
            style={{
              position: "absolute",
              top: 1110 + (maxH - H) / 2 + (pair ? (k === 0 ? 0 : 50) : 0),
              left,
              width: W,
              height: H,
              padding: 8,
              background: "#fff",
              boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
              opacity: o,
              transform: `translateY(${(1 - s) * 40}px) rotate(${rot}deg) scale(${0.9 + 0.1 * s})`,
            }}
          >
            <div style={{ width: "100%", height: "100%", overflow: "hidden", background: "#111" }}>
              <Img
                src={staticFile(`arc/${file}`)}
                style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }}
              />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** The cycle of four archetypes at chest level; the active one lights up, an arc travels to it. */
const NAMES = ["дитина", "трикстер", "воїн", "господар"];
const Cycle: React.FC<{ dur: number; active: number; from: number }> = ({ dur, active, from }) => {
  const { f, o } = useInOut(dur, 8);
  const R = 170, cx = 380, cy = 230;
  const ang = (i: number) => (-90 + i * 90) * (Math.PI / 180);
  const pos = (i: number) => [cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))];
  const p = interpolate(f, [6, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const a0 = -90 + from * 90, a1 = -90 + (active < from ? active + 4 : active) * 90;
  const am = a0 + (a1 - a0) * p;
  const arc = (x0: number, x1: number) => {
    const r = (d: number) => (d * Math.PI) / 180;
    const [sx, sy] = [cx + R * Math.cos(r(x0)), cy + R * Math.sin(r(x0))];
    const [ex, ey] = [cx + R * Math.cos(r(x1)), cy + R * Math.sin(r(x1))];
    return `M ${sx} ${sy} A ${R} ${R} 0 ${x1 - x0 > 180 ? 1 : 0} 1 ${ex} ${ey}`;
  };
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <svg width={760} height={470} style={{ position: "absolute", top: 1110, opacity: o, overflow: "visible", filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.6))" }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} strokeDasharray="4 10" />
        {from !== active && <path d={arc(a0, Math.max(a0 + 0.1, am))} fill="none" stroke="#fff" strokeWidth={4} />}
        {NAMES.map((n, i) => {
          const [x, y] = pos(i);
          const on = i === active && (from === active || p > 0.95);
          const lx = i === 1 ? x + 26 : i === 3 ? x - 26 : x;
          const ly = i === 0 ? y - 28 : i === 2 ? y + 52 : y + 12;
          return (
            <g key={n}>
              <circle cx={x} cy={y} r={on ? 14 : 8} fill={on ? "#fff" : "rgba(255,255,255,0.55)"} />
              <text x={lx} y={ly} fill="#fff" fillOpacity={on ? 1 : 0.6} fontFamily={FONT} fontSize={on ? 40 : 32}
                fontWeight={on ? 800 : 400} fontStyle={on ? "italic" : "normal"} textAnchor={i === 1 ? "start" : i === 3 ? "end" : "middle"}>
                {n}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Arc2Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Camera />
    <TopShade />
    {(TL.photos as [number, number, string[]][]).map(([a, b, files], k) => (
      <Sequence key={`p${k}`} from={S(a)} durationInFrames={S(b - a)}>
        <Photos files={files} dur={S(b - a)} idx={k} />
      </Sequence>
    ))}
    {(TL.gfx as [number, number, number, number][]).map(([a, b, active, from], k) => (
      <Sequence key={`g${k}`} from={S(a)} durationInFrames={S(b - a)}>
        <Cycle dur={S(b - a)} active={active} from={from} />
      </Sequence>
    ))}
    {KEYS.map(([a, b, lines], k) => (
      <Sequence key={`k${k}`} from={S(a)} durationInFrames={S(b - a)}>
        <KeyLine lines={lines} dur={S(b - a)} reveal={lines.length === 1 && lines[0] === lines[0].toUpperCase()} />
      </Sequence>
    ))}
    {(TL.caps as [number, number, string][]).map(([a, b, text], k) => (
      <Sequence key={`c${k}`} from={S(a)} durationInFrames={Math.max(1, S(b) - S(a))}>
        <Caption text={text} dur={Math.max(1, S(b) - S(a))} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
