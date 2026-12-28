import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FPS, S, SANS } from "../jb/ui";

const CLOTH = "#1D5A3F"; // billiard-cloth / green velvet
import TL from "../../rl-timeline.json";

/** Reel «резюме / гірлянда». Source is pre-cut and lightly exposure-levelled in public/rl-cut.mp4. */
export const RL_DURATION = S(TL.dur);

// Cut points inside rl-cut.mp4 (seconds) — every jump cut and some sentence starts alternate the framing.
const CUTS: number[] = TL.cuts;

const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = CUTS.filter((c) => t >= c).length;
  const start = i === 0 ? 0 : CUTS[i - 1];
  const end = i < CUTS.length ? CUTS[i] : TL.dur;
  const p = Math.min(1, Math.max(0, (t - start) / Math.max(0.5, end - start)));
  const ease = p * p * (3 - 2 * p);
  // alternate: slow push-in on even shots, slow pull-out on odd shots (≈6–8 % over the shot)
  const z = i % 2 === 0 ? 1.0 + 0.07 * ease : 1.1 - 0.07 * ease;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile("rl-cut.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 42%" }}
      />
    </AbsoluteFill>
  );
};

/** Render "text with *highlight*" — highlighted part sits on a burgundy plate. */
const Rich: React.FC<{ text: string; pad?: number }> = ({ text, pad = 10 }) => {
  const parts = text.split("*");
  return (
    <>
      {parts.map((p, k) =>
        k % 2 === 1 ? (
          <span
            key={k}
            style={{
              backgroundColor: CLOTH,
              padding: `0 ${pad}px`,
              borderRadius: 6,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
              textShadow: "none",
              WebkitTextStroke: "0px transparent",
            }}
          >
            {p}
          </span>
        ) : (
          <span key={k}>{p}</span>
        ),
      )}
    </>
  );
};

const darkShadow = "0 2px 6px rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.45)";

/** Reference-style key line above the head: white, lowercase, tight leading. */
const KeyLine: React.FC<{ lines: string[]; dur: number; size?: number }> = ({ lines, dur, size = 76 }) => {
  const f = useCurrentFrame();
  const inn = spring({ frame: f, fps: FPS, config: { damping: 16, stiffness: 180 } });
  const out = interpolate(f, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 760,
          background: "linear-gradient(180deg, rgba(10,12,12,0.5) 0%, rgba(10,12,12,0.38) 45%, rgba(10,12,12,0) 100%)",
          opacity: Math.min(inn * 1.4, out),
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 300,
          width: 940,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: "-0.035em",
          color: "#FFFFFF",
          textShadow: darkShadow,
          opacity: Math.min(inn * 1.4, out),
          transform: `translateY(${(1 - inn) * 18}px)`,
        }}
      >
        {lines.map((l, k) => (
          <div key={k} style={{ marginTop: k ? 6 : 0 }}>
            <Rich text={l} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const KEYS = TL.keys as [number, number, string[], number?][];

/** One-line captions, centred a little below the middle of the frame. */
const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 18, stiffness: 260 } });
  const out = interpolate(f, [dur - 2, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1440,
          maxWidth: 1000,
          whiteSpace: "nowrap",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: text.replace(/\*/g, "").length > 25 ? 60 : 70,
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
          WebkitTextStroke: "9px rgba(18,18,18,0.92)",
          paintOrder: "stroke fill",
          textShadow: "0 3px 10px rgba(0,0,0,0.45)",
          opacity: out,
          transform: `scale(${0.92 + 0.08 * s})`,
        }}
      >
        <Rich text={text} pad={12} />
      </div>
    </AbsoluteFill>
  );
};

type Photo = { src: string; w: number; h: number; x: number; y: number; rot?: number; fit?: "cover" | "contain" };
const PAIR = (a: string, b: string): Photo[] => [
  { src: a, w: 330, h: 248, x: 200, y: 1550, rot: -1.5 },
  { src: b, w: 330, h: 248, x: 550, y: 1565, rot: 1.5 },
];
const ONE = (a: string, w = 400, h = 266): Photo[] => [{ src: a, w, h, x: (1080 - w) / 2, y: 1555 }];

const layout = (kind: string, imgs: string[]): Photo[] => {
  if (kind === "pair") return PAIR(imgs[0], imgs[1]);
  if (kind === "ad")
    return [
      { src: imgs[0], w: 400, h: 224, x: 150, y: 1560, rot: -1.5 },
      { src: imgs[1], w: 330, h: 220, x: 570, y: 1570, rot: 1.5 },
    ];
  if (kind === "lala")
    return [
      { src: imgs[0], w: 340, h: 170, x: 190, y: 1570, rot: -1.5, fit: "contain" },
      { src: imgs[1], w: 340, h: 204, x: 550, y: 1565, rot: 1.5 },
    ];
  if (imgs[0] === "caric") return ONE("caric", 230, 300);
  if (imgs[0] === "selfie") return ONE("selfie", 380, 285);
  return ONE(imgs[0]);
};
const PHOTOS: [number, number, Photo[]][] = (TL.photos as [number, number, string, string[]][]).map(
  ([a, b, kind, imgs]) => [a, b, layout(kind, imgs)],
);

const Photos: React.FC<{ items: Photo[]; dur: number }> = ({ items, dur }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {items.map((p, k) => {
        const s = spring({ frame: f - k * 4, fps: FPS, config: { damping: 14, stiffness: 200 } });
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: p.w,
              height: p.h,
              overflow: "hidden",
              opacity: Math.min(s * 1.5, out),
              transform: `scale(${0.85 + 0.15 * s}) rotate(${p.rot ?? 0}deg)`,
              boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
              backgroundColor: p.fit === "contain" ? "#fff" : "#111",
            }}
          >
            <Img
              src={staticFile(`rl/${p.src}.jpg`)}
              style={{ width: "100%", height: "100%", objectFit: p.fit ?? "cover", maxWidth: "none" }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const RlReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Camera />
      {PHOTOS.map(([a, b, items], k) => (
        <Sequence key={`p${k}`} from={S(a)} durationInFrames={S(b - a)}>
          <Photos items={items} dur={S(b - a)} />
        </Sequence>
      ))}
      {KEYS.map(([a, b, lines, size], k) => (
        <Sequence key={`k${k}`} from={S(a)} durationInFrames={S(b - a)}>
          <KeyLine lines={lines} dur={S(b - a)} size={size} />
        </Sequence>
      ))}
      {(TL.caps as [number, number, string][]).map(([t, end, text], k) => {
        const d = Math.max(1, S(end) - S(t));
        return (
          <Sequence key={`c${k}`} from={S(t)} durationInFrames={d}>
            <Caption text={text} dur={d} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
