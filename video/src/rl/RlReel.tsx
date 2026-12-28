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
import { ACCENT, FPS, S, SANS } from "../jb/ui";
import caps from "../../rl-captions.json";

/** Reel «резюме / гірлянда». Source is pre-cut and lightly exposure-levelled in public/rl-cut.mp4. */
export const RL_DURATION = S(63.1);

// Cut points inside rl-cut.mp4 (seconds) — every jump cut alternates the framing.
const CUTS = [8.775, 13.395, 17.265, 20.225, 22.0, 24.37, 28.12, 29.165, 33.165, 35.225, 41.14, 47.905, 48.975];
const ZOOMS = [1.0, 1.09, 1.0, 1.1, 1.02, 1.1, 1.0, 1.08, 1.0, 1.1, 1.0, 1.09, 1.0, 1.08];

const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = CUTS.filter((c) => t >= c).length;
  const z = ZOOMS[i];
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile("rl-cut.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 48%" }}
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
              backgroundColor: ACCENT,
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

const KEYS: [number, number, string[], number?][] = [
  [0.0, 8.7, ["10 років досвіду,", "а звучить як *брехня*"], 92],
  [17.3, 24.3, ["я почала себе", "*применшувати*"]],
  [29.08, 33.15, ["наш фірмовий", "*комплекс меншовартості*"]],
  [35.26, 41.1, ["заплутаність не впливає", "на *здатність світити*"]],
  [41.16, 47.9, ["резюме, де є все.", "а *хто ти?*"]],
  [47.94, 57.8, ["різноманітний досвід —", "це *норма*"]],
  [57.88, 63.1, ["питання лише в тому,", "як це *пояснити*"]],
];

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
          top: 1190,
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
  { src: a, w: 500, h: 375, x: 40, y: 1360, rot: -1.5 },
  { src: b, w: 500, h: 375, x: 540, y: 1400, rot: 1.5 },
];
const ONE = (a: string, w = 640, h = 430): Photo[] => [{ src: a, w, h, x: (1080 - w) / 2, y: 1370 }];

const PHOTOS: [number, number, Photo[]][] = [
  [8.76, 10.7, PAIR("crew_set", "crew_out")],
  [
    10.7,
    12.08,
    [
      { src: "ad", w: 560, h: 314, x: 30, y: 1390, rot: -1.5 },
      { src: "team", w: 470, h: 313, x: 570, y: 1420, rot: 1.5 },
    ],
  ],
  [
    12.08,
    13.4,
    [
      { src: "lala_logo", w: 500, h: 250, x: 40, y: 1400, rot: -1.5, fit: "contain" },
      { src: "lala_room", w: 500, h: 300, x: 540, y: 1420, rot: 1.5 },
    ],
  ],
  [20.94, 24.3, ONE("caric", 400, 520)],
  [26.34, 29.05, PAIR("crew_out", "lala_room2")],
  [33.22, 35.2, ONE("g_tangle")],
  [37.4, 41.1, ONE("g_glow")],
  [54.56, 57.8, ONE("selfie", 600, 450)],
];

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
  const list = caps as [number, string][];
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
      {list.map(([t, text], k) => {
        const end = k + 1 < list.length ? list[k + 1][0] : 63.1;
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
