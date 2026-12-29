import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import TL from "../../hl-timeline.json";

/** Hedy Lamarr story reel. No cuts: text above the head, photos at chest level, white typography only. */
const FPS = 30;
const S = (sec: number) => Math.round(sec * FPS);
export const HL_DURATION = S(TL.dur);

const FONT = "HlInterTight";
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
const BOUNDS = KEYS.map((k) => k[0]).slice(1);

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
        src={staticFile("hl-src.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 12%" }}
      />
    </AbsoluteFill>
  );
};

/** Soft shade over the light wall so white type reads; no coloured plates. */
const TopShade: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(180deg, rgba(0,0,0,0.50) 0%, rgba(0,0,0,0.34) 12%, rgba(0,0,0,0.12) 19%, rgba(0,0,0,0) 24%)",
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
          top: single ? 158 : 132,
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
          const size = reveal && accent ? 84 : single ? 68 : accent ? 62 : 50;
          return (
            <div key={k} style={{ whiteSpace: "nowrap", fontWeight: accent ? 600 : 400, fontSize: size }}>
              <Rich text={l} />
            </div>
          );
        })}
        <div style={{ height: 2, width: 140 * rule, background: "rgba(255,255,255,0.85)", margin: "12px auto 0" }} />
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
          top: 300,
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
        const maxW = pair ? 420 : 660, maxH = pair ? 380 : 520;
        const sc = Math.min(maxW / iw, maxH / ih);
        const W = Math.round(iw * sc), H = Math.round(ih * sc);
        const rot = pair ? (k === 0 ? -3 : 3) : idx % 2 === 0 ? -1.6 : 1.6;
        const left = pair ? (k === 0 ? 540 - 20 - W : 560) : (1080 - W) / 2;
        return (
          <div
            key={file}
            style={{
              position: "absolute",
              top: 1150 + (maxH - H) / 2 + (pair ? (k === 0 ? 0 : 50) : 0),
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
                src={staticFile(`hl/${file}`)}
                style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }}
              />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Frequency hopping: the signal dot jumps between channel lines every beat, leaving a trail. */
const Hop: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, o } = useInOut(dur, 8);
  const W = 760, H = 380, N = 7;
  const seq = [3, 0, 5, 2, 6, 1, 4, 2, 5, 0, 3, 6, 1, 4, 0, 5, 2, 6, 3, 1, 4, 6, 0, 2, 5, 3, 1];
  const step = 9; // frames per hop
  const shown = Math.min(seq.length, Math.floor(f / step) + 1);
  const x = (i: number) => 30 + (i * (W - 60)) / (seq.length - 1);
  const y = (c: number) => 30 + (c * (H - 60)) / (N - 1);
  const pts = seq.slice(0, shown).flatMap((c, i) => {
    const xs = x(i), xe = i + 1 < seq.length ? x(i + 1) : xs;
    return [`${xs},${y(c)}`, `${xe},${y(c)}`];
  });
  const cur = seq[shown - 1];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <svg width={W} height={H} style={{ position: "absolute", top: 1180, opacity: o, filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.6))" }}>
        {Array.from({ length: N }).map((_, c) => (
          <line key={c} x1={20} x2={W - 20} y1={y(c)} y2={y(c)} stroke="rgba(255,255,255,0.35)" strokeWidth={2} strokeDasharray="4 10" />
        ))}
        <polyline points={pts.join(" ")} fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
        <circle cx={x(shown - 1)} cy={y(cur)} r={13} fill="#fff" />
        <circle cx={x(shown - 1)} cy={y(cur)} r={13 + (f % step) * 2.2} fill="none" stroke="#fff" strokeOpacity={1 - (f % step) / step} strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};

export const HlReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Camera />
    <TopShade />
    {(TL.photos as [number, number, string[]][]).map(([a, b, files], k) => (
      <Sequence key={`p${k}`} from={S(a)} durationInFrames={S(b - a)}>
        <Photos files={files} dur={S(b - a)} idx={k} />
      </Sequence>
    ))}
    {(TL.gfx as [number, number, string][]).map(([a, b], k) => (
      <Sequence key={`g${k}`} from={S(a)} durationInFrames={S(b - a)}>
        <Hop dur={S(b - a)} />
      </Sequence>
    ))}
    {KEYS.map(([a, b, lines], k) => (
      <Sequence key={`k${k}`} from={S(a)} durationInFrames={S(b - a)}>
        <KeyLine lines={lines} dur={S(b - a)} reveal={lines.some((l) => l.includes("Геді Ламар"))} />
      </Sequence>
    ))}
    {(TL.caps as [number, number, string][]).map(([a, b, text], k) => (
      <Sequence key={`c${k}`} from={S(a)} durationInFrames={Math.max(1, S(b) - S(a))}>
        <Caption text={text} dur={Math.max(1, S(b) - S(a))} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
