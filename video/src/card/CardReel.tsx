import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import TL from "../../card-timeline.json";

/** «Картка дня» series reel. Pure white typography: weight, size and italic carry the accents. */
const FPS = 30;
const S = (sec: number) => Math.round(sec * FPS);
export const CARD_DURATION = S(TL.dur);

const FONT = "CardInterTight";
for (const [file, style] of [
  ["intertight-cyrillic.woff2", "normal"],
  ["intertight-latin.woff2", "normal"],
  ["intertight-cyrillic-italic.woff2", "italic"],
  ["intertight-latin-italic.woff2", "italic"],
] as const) {
  loadFont({ family: FONT, url: staticFile(`card-fonts/${file}`), weight: "100 900", style });
}

const SHADOW = "0 2px 8px rgba(0,0,0,0.45), 0 0 26px rgba(0,0,0,0.35)";
const CUTS: number[] = TL.cuts;

/** Slow push-in / pull-out per shot, alternating; framing anchored on the face (top third). */
const Camera: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = CUTS.filter((c) => t >= c).length;
  const a = i === 0 ? 0 : CUTS[i - 1];
  const b = i < CUTS.length ? CUTS[i] : TL.dur;
  const p = Math.min(1, Math.max(0, (t - a) / Math.max(0.5, b - a)));
  const e = p * p * (3 - 2 * p);
  const z = i % 2 === 0 ? 1.0 + 0.07 * e : 1.1 - 0.07 * e;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile("card-cut.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 22%" }}
      />
    </AbsoluteFill>
  );
};

/** "plain *accent*" → accent set in heavy italic, slightly larger. */
const Rich: React.FC<{ text: string; accentScale?: number }> = ({ text, accentScale = 1.12 }) => (
  <>
    {text.split("*").map((p, k) =>
      k % 2 === 1 ? (
        <span key={k} style={{ fontStyle: "italic", fontWeight: 800, fontSize: `${accentScale}em` }}>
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
  return { s, o: Math.min(s * 1.4, out) };
};

/** Key meaning, set on the sweater below the face: light first line, heavy italic accent line. */
const KeyLine: React.FC<{ lines: string[]; dur: number; big?: boolean }> = ({ lines, dur, big }) => {
  const { s, o } = useInOut(dur);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: big ? 800 : 860,
          width: 980,
          textAlign: "center",
          fontFamily: FONT,
          color: "#fff",
          textShadow: SHADOW,
          opacity: o,
          transform: `translateY(${(1 - s) * 16}px)`,
          letterSpacing: "-0.025em",
          lineHeight: 1.04,
        }}
      >
        {lines.map((l, k) => (
          <div key={k} style={{ whiteSpace: "nowrap", fontWeight: k === 0 ? 400 : 600, fontSize: (big ? 74 : 66) * (k === 0 ? 1 : 1.04) }}>
            <Rich text={l} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** The card's question, read out loud — shown big, as the turn of the reel. */
const CardQuestion: React.FC<{ dur: number }> = ({ dur }) => {
  const { s, o } = useInOut(dur + 12, 8);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 790,
          width: 960,
          textAlign: "center",
          fontFamily: FONT,
          color: "#fff",
          textShadow: SHADOW,
          opacity: o,
          transform: `scale(${0.94 + 0.06 * s})`,
        }}
      >
        <div style={{ fontWeight: 500, fontSize: 40, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.9 }}>
          питання з картки
        </div>
        <div style={{ height: 2, width: 120, background: "#fff", margin: "18px auto 22px", opacity: 0.85 }} />
        <div style={{ fontWeight: 800, fontStyle: "italic", fontSize: 96, lineHeight: 1.0, letterSpacing: "-0.03em" }}>
          як залишити
          <br />
          хороше враження?
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** One-line subtitles a little below the middle of the frame. */
const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 18, stiffness: 260 } });
  const out = interpolate(f, [dur - 2, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const len = text.replace(/\*/g, "").length;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1200,
          whiteSpace: "nowrap",
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: len > 30 ? 52 : len > 24 ? 58 : 64,
          letterSpacing: "-0.015em",
          color: "#fff",
          WebkitTextStroke: "6px rgba(15,15,15,0.85)",
          paintOrder: "stroke fill",
          textShadow: "0 3px 10px rgba(0,0,0,0.4)",
          opacity: out,
          transform: `scale(${0.93 + 0.07 * s})`,
        }}
      >
        <Rich text={text} />
      </div>
    </AbsoluteFill>
  );
};

const DayTag: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 120,
      left: 64,
      fontFamily: FONT,
      fontWeight: 500,
      fontSize: 34,
      letterSpacing: "0.06em",
      color: "#fff",
      textShadow: SHADOW,
      opacity: 0.92,
    }}
  >
    {TL.day}
  </div>
);

export const CardReel: React.FC = () => {
  const [c0, c1] = TL.card;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Camera />
      <DayTag />
      {(TL.keys as [number, number, string[]][]).map(([a, b, lines], k) => (
        <Sequence key={`k${k}`} from={S(a)} durationInFrames={S(b - a)}>
          <KeyLine lines={lines} dur={S(b - a)} big={k === 0} />
        </Sequence>
      ))}
      <Sequence from={S(c0)} durationInFrames={S(c1 - c0) + 12}>
        <CardQuestion dur={S(c1 - c0)} />
      </Sequence>
      {(TL.caps as [number, number, string][]).map(([a, b, text], k) =>
        a >= c0 - 0.01 && a < c1 ? null : (
          <Sequence key={`c${k}`} from={S(a)} durationInFrames={Math.max(1, S(b) - S(a))}>
            <Caption text={text} dur={Math.max(1, S(b) - S(a))} />
          </Sequence>
        ),
      )}
    </AbsoluteFill>
  );
};
