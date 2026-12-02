import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BODY_SIZE,
  CREAM,
  GOLD,
  IN_F,
  LEADING,
  NOTE_SIZE,
  OUT_F,
  RISE,
  SANS,
  SERIF,
  TEXT_TOP,
  TEXT_X,
} from "./theme";

const EASE = Easing.bezier(0.22, 1, 0.36, 1);

/** fade + 12px rise in 250 ms; fade out in 200 ms. */
export const useReveal = (delay: number, life?: number) => {
  const frame = useCurrentFrame() - delay;
  const vIn = interpolate(frame, [0, IN_F], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const vOut =
    life === undefined
      ? 1
      : interpolate(frame, [life - OUT_F, life], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE,
        });
  return { o: vIn * vOut, dy: (1 - vIn) * RISE };
};

/**
 * The very weak darkening the brief asks for on bright backgrounds: a blurred
 * rectangle at 15%, never a solid plate.
 */
export const Scrim: React.FC<{ w: number; h: number; cx?: number; strong?: boolean }> = ({
  w,
  h,
  cx = 34,
  strong,
}) => (
  <div
    style={{
      position: "absolute",
      left: -150,
      top: -110,
      width: w + 300,
      height: h + 220,
      background: strong
        ? `radial-gradient(ellipse at ${cx}% 50%, rgba(12,12,14,0.70) 0%, rgba(12,12,14,0.52) 52%, rgba(12,12,14,0) 82%)`
        : `radial-gradient(ellipse at ${cx}% 50%, rgba(14,14,16,0.34) 0%, rgba(14,14,16,0.20) 48%, rgba(14,14,16,0) 76%)`,
      filter: strong ? "blur(46px)" : "blur(34px)",
      pointerEvents: "none",
    }}
  />
);

export type TextBeat = {
  lines: string[];
  note?: string;
  notePos?: "under" | "side";
  size?: number;
  align?: "left" | "center";
  serif?: boolean;
  top?: number;
  life: number;
  delay?: number;
};

export const TextBlock: React.FC<TextBeat> = ({
  lines,
  note,
  notePos = "under",
  size = BODY_SIZE,
  align = "left",
  serif,
  top = TEXT_TOP,
  life,
  delay = 0,
}) => {
  const { o, dy } = useReveal(delay, life);
  const centred = align === "center";
  const boxW = centred ? 1080 - TEXT_X * 2 : 860;
  const boxH = lines.length * size * LEADING + (note && notePos === "under" ? 54 : 0);

  return (
    <div
      style={{
        position: "absolute",
        left: TEXT_X,
        top,
        width: boxW,
        opacity: o,
        translate: `0px ${dy}px`,
        textAlign: centred ? "center" : "left",
      }}
    >
      <Scrim w={boxW} h={boxH} cx={centred ? 50 : 34} />
      <div style={{ position: "relative", display: centred ? "block" : "inline-block" }}>
        {lines.map((l) => (
          <div
            key={l}
            style={{
              fontFamily: serif ? SERIF : SANS,
              fontWeight: serif ? 500 : 400,
              fontSize: size,
              lineHeight: LEADING,
              color: CREAM,
              whiteSpace: "pre-wrap",
            }}
          >
            {l}
          </div>
        ))}
        {note && notePos === "under" ? (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 300,
              fontSize: NOTE_SIZE,
              color: CREAM,
              opacity: 0.82,
              marginTop: 16,
            }}
          >
            {note}
          </div>
        ) : null}
      </div>
      {note && notePos === "side" ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: lines.length * size * LEADING + 10,
            fontFamily: SANS,
            fontWeight: 300,
            fontSize: NOTE_SIZE,
            color: CREAM,
            opacity: 0.82,
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
};

/** Lines that accumulate, one per beat, in a column. */
export const StackBlock: React.FC<{
  steps: { at: number; line: string; gold?: boolean; size?: number; dx?: number }[];
  life: number;
  top?: number;
}> = ({ steps, life, top = TEXT_TOP }) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [life - OUT_F, life], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const boxH = steps.reduce((a, s) => a + (s.size ?? BODY_SIZE) * LEADING + 10, 0);

  return (
    <div style={{ position: "absolute", left: TEXT_X, top, width: 880, opacity: out }}>
      <Scrim w={880} h={boxH} />
      <div style={{ position: "relative" }}>
        {steps.map((s) => (
          <StackLine key={s.line} {...s} />
        ))}
      </div>
    </div>
  );
};

const StackLine: React.FC<{
  at: number;
  line: string;
  gold?: boolean;
  size?: number;
  dx?: number;
}> = ({ at, line, gold, size = BODY_SIZE, dx = 0 }) => {
  const { o, dy } = useReveal(at);
  return (
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: size,
        lineHeight: LEADING,
        color: gold ? GOLD : CREAM,
        marginLeft: dx,
        marginBottom: 10,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      {line}
    </div>
  );
};

/** One picture of a collage, with its own slow Ken Burns. */
const Piece: React.FC<{
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tilt: number;
  opacity: number;
  delay: number;
  life: number;
}> = ({ file, x, y, w, h, tilt, opacity, delay, life }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { o, dy } = useReveal(delay, life - delay);
  const scale = interpolate(frame - delay, [0, (life - delay) || 1], [1, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: o * opacity,
        rotate: `${tilt}deg`,
        translate: `0px ${dy}px`,
        boxShadow: "0 22px 60px rgba(14,14,16,0.42)",
        overflow: "hidden",
        borderRadius: 6,
        background: "#FFFFFF",
      }}
    >
      <Img
        src={staticFile(file)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          display: "block",
          scale: String(scale),
          transformOrigin: "center",
        }}
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        onError={() => undefined}
      />
      <span style={{ display: "none" }}>{fps}</span>
    </div>
  );
};

export const Collage: React.FC<{
  num: string;
  caption: string;
  items: {
    file: string;
    x: number;
    y: number;
    w: number;
    h: number;
    tilt: number;
    opacity: number;
    delayMs: number;
  }[];
  life: number;
}> = ({ num, caption, items, life }) => {
  const { fps } = useVideoConfig();
  const top = Math.min(...items.map((i) => i.y));
  const left = Math.min(...items.map((i) => i.x));
  const { o } = useReveal(0, life);

  return (
    <AbsoluteFill>
      {items.map((it) => (
        <Piece
          key={it.file}
          {...it}
          delay={Math.round((it.delayMs / 1000) * fps)}
          life={life}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left,
          top: top - 44,
          fontFamily: SANS,
          fontWeight: 300,
          fontSize: 24,
          color: CREAM,
          opacity: o * 0.78,
        }}
      >
        {caption}
      </div>
      <div
        style={{
          position: "absolute",
          left: Math.max(26, left - 78),
          top,
          fontFamily: SERIF,
          fontWeight: 500,
          fontSize: 34,
          color: GOLD,
          opacity: o,
        }}
      >
        {num}
      </div>
    </AbsoluteFill>
  );
};

/** Thin drawn lines, left to right over a second. */
export const Lines: React.FC<{
  shapes: { shape: "flat" | "up" | "down"; color: "cream" | "gold" }[];
  life: number;
}> = ({ shapes, life }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { o } = useReveal(0, life);
  const draw = interpolate(frame, [0, fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const W = 760;
  const Hh = shapes.length === 1 ? 120 : 340;
  const path = (s: "flat" | "up" | "down", i: number) => {
    const mid = shapes.length === 1 ? 60 : 56 + i * 112;
    const end = s === "flat" ? mid : s === "up" ? mid - 46 : mid + 46;
    return `M 0 ${mid} L ${W} ${end}`;
  };

  return (
    <div style={{ position: "absolute", left: TEXT_X, top: 1240, opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: -140,
          top: -120,
          width: W + 280,
          height: Hh + 240,
          background:
            "radial-gradient(ellipse at 45% 50%, rgba(14,14,16,0.34) 0%, rgba(14,14,16,0.18) 50%, rgba(14,14,16,0) 76%)",
          filter: "blur(34px)",
        }}
      />
      <svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`} fill="none" style={{ position: "relative" }}>
        {shapes.map((s, i) => (
          <path
            key={`${s.shape}-${i}`}
            d={path(s.shape, i)}
            stroke={s.color === "gold" ? GOLD : CREAM}
            strokeWidth={4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        ))}
      </svg>
    </div>
  );
};
