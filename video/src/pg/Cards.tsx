import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Scrim, useReveal } from "../gc/ui";
import { CREAM, SANS, SERIF } from "../gc/theme";
import { MEME } from "../bl/theme";

/** The archive register for the Gucci story. */
export const OXBLOOD = "#8E2B34";
export const BRASS = "#C9A24A";
const BAR = "rgba(10,10,12,0.9)";

/** A statement that carries the trigger: heavy caps on a bar. */
export const Punch: React.FC<{
  lines: string[];
  top: number;
  size?: number;
  accent?: boolean;
  life: number;
}> = ({ lines, top, size = 68, accent, life }) => {
  const { o, dy } = useReveal(0, life);
  return (
    <div
      style={{ position: "absolute", left: 56, top, width: 970, opacity: o, translate: `0px ${dy}px` }}
    >
      {lines.map((l, i) => (
        <div
          key={l}
          style={{
            display: "table",
            background: accent && i === lines.length - 1 ? OXBLOOD : BAR,
            color: "#FFFFFF",
            fontFamily: MEME,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.15,
            padding: "6px 20px",
            marginBottom: 7,
            textTransform: "uppercase",
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

/** Archive photo or an article cutting, pinned on the frame. */
export const Cut: React.FC<{
  file: string;
  x: number;
  y: number;
  w: number;
  h?: number;
  tilt?: number;
  caption?: string;
  life: number;
}> = ({ file, x, y, w, h, tilt = 0, caption, life }) => {
  const frame = useCurrentFrame();
  const { o, dy } = useReveal(0, life);
  const scale = interpolate(frame, [0, Math.max(1, life)], [1, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{ position: "absolute", left: x, top: y, width: w, opacity: o, rotate: `${tilt}deg`, translate: `0px ${dy}px` }}
    >
      <div
        style={{
          width: w,
          height: h,
          overflow: "hidden",
          background: "#FFFFFF",
          border: "7px solid #FFFFFF",
          borderRadius: 4,
          boxSizing: "border-box",
          boxShadow: "0 28px 72px rgba(10,10,12,0.55)",
        }}
      >
        <Img
          src={staticFile(`pg/${file}`)}
          style={{
            width: "100%",
            height: h ? "100%" : undefined,
            objectFit: h ? "cover" : undefined,
            display: "block",
            scale: String(scale),
          }}
        />
      </div>
      {caption ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 300,
            fontSize: 20,
            color: CREAM,
            opacity: 0.8,
            marginTop: 8,
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};

/** A dated fact, the way a case file states one. */
export const Fact: React.FC<{
  year: string;
  text: string;
  x: number;
  y: number;
  w?: number;
  life: number;
}> = ({ year, text, x, y, w = 560, life }) => {
  const { o, dy } = useReveal(0, life);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: o, translate: `0px ${dy}px` }}>
      <Scrim w={w} h={170} cx={40} strong />
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: MEME, fontWeight: 700, fontSize: 58, color: BRASS, lineHeight: 1 }}>
          {year}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 400,
            fontSize: 34,
            lineHeight: 1.28,
            color: CREAM,
            marginTop: 10,
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

/** Quiet supporting copy. */
export const Soft: React.FC<{
  lines: string[];
  top: number;
  size?: number;
  kicker?: string;
  serif?: boolean;
  left?: number;
  width?: number;
  life: number;
}> = ({ lines, top, size = 44, kicker, serif, left = 80, width = 920, life }) => {
  const { o, dy } = useReveal(0, life);
  const h = lines.length * size * 1.3 + (kicker ? 48 : 0);
  return (
    <div style={{ position: "absolute", left, top, width, opacity: o, translate: `0px ${dy}px` }}>
      <Scrim w={width} h={h} cx={40} strong />
      <div style={{ position: "relative" }}>
        {kicker ? (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: 3,
              color: BRASS,
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            {kicker}
          </div>
        ) : null}
        {lines.map((l) => (
          <div
            key={l}
            style={{
              fontFamily: serif ? SERIF : SANS,
              fontWeight: serif ? 500 : 400,
              fontSize: size,
              lineHeight: 1.3,
              color: CREAM,
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

/** The list of what she does for him — the spine of both reels. */
export const Tally: React.FC<{
  kicker: string;
  items: string[];
  top: number;
  step: number;
  life: number;
}> = ({ kicker, items, top, step, life }) => {
  const { o } = useReveal(0, life);
  return (
    <div style={{ position: "absolute", left: 80, top, width: 920, opacity: o }}>
      <Scrim w={920} h={items.length * 62 + 56} cx={40} strong />
      <div style={{ position: "relative" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3,
            color: BRASS,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          {kicker}
        </div>
        {items.map((t, i) => (
          <Row key={t} text={t} delay={i * step} />
        ))}
      </div>
    </div>
  );
};

const Row: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const { o, dy } = useReveal(delay);
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "baseline",
        marginBottom: 12,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <div style={{ color: OXBLOOD, fontSize: 30 }}>—</div>
      <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 40, color: CREAM }}>{text}</div>
    </div>
  );
};

/** The closing thesis, given the frame. */
export const Final: React.FC<{ lines: string[]; life: number }> = ({ lines, life }) => {
  const { o, dy } = useReveal(0, life);
  return (
    <div style={{ position: "absolute", left: 70, top: 1200, width: 940, opacity: o, translate: `0px ${dy}px` }}>
      <Scrim w={940} h={330} cx={44} strong />
      <div style={{ position: "relative" }}>
        <div style={{ width: 90, height: 3, background: BRASS, marginBottom: 22 }} />
        {lines.map((l) => (
          <div
            key={l}
            style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 54, lineHeight: 1.26, color: CREAM }}
          >
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Drawn paper, not borrowed texture: each sheet states one of the things her
 * investment does not have.
 */
export const Doc: React.FC<{
  kind: "cv" | "contract" | "share" | "years";
  x: number;
  y: number;
  w: number;
  h: number;
  tilt?: number;
  life: number;
}> = ({ kind, x, y, w, h, tilt = 0, life }) => {
  const frame = useCurrentFrame();
  const { o, dy } = useReveal(0, life);
  const mark = interpolate(frame, [10, 28], [0, 1], {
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
        opacity: o,
        rotate: `${tilt}deg`,
        translate: `0px ${dy}px`,
        background: "#F4F1EA",
        borderRadius: 6,
        boxShadow: "0 26px 70px rgba(10,10,12,0.5)",
        padding: "30px 32px",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 21,
          letterSpacing: 2.6,
          color: "rgba(20,20,22,0.55)",
          textTransform: "uppercase",
        }}
      >
        {kind === "cv" ? "резюме" : kind === "contract" ? "договір" : kind === "share" ? "частка" : "роки"}
      </div>

      {kind === "share" ? (
        <div style={{ marginTop: 54, textAlign: "center" }}>
          <div style={{ fontFamily: MEME, fontWeight: 700, fontSize: 150, color: OXBLOOD, lineHeight: 1 }}>
            0%
          </div>
          <div style={{ fontFamily: SANS, fontSize: 26, color: "rgba(20,20,22,0.6)", marginTop: 14 }}>
            твоя доля в проєкті
          </div>
        </div>
      ) : kind === "years" ? (
        <div style={{ marginTop: 40, display: "flex", flexWrap: "wrap", gap: 9 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 20,
                height: 58,
                background: i / 10 < mark ? OXBLOOD : "rgba(20,20,22,0.14)",
                transform: `rotate(${i % 5 === 4 ? -58 : 0}deg)`,
              }}
            />
          ))}
          <div style={{ fontFamily: SANS, fontSize: 26, color: "rgba(20,20,22,0.6)", marginTop: 18, width: "100%" }}>
            10 років, яких немає чим підтвердити
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 34 }}>
          {[0.9, 0.72, 0.84, 0.6].map((wd, i) => (
            <div
              key={i}
              style={{
                width: `${wd * 100}%`,
                height: 9,
                borderRadius: 5,
                background: "rgba(20,20,22,0.16)",
                marginBottom: 16,
              }}
            />
          ))}
          <div
            style={{
              marginTop: 26,
              borderTop: `3px dashed rgba(142,43,52,${0.3 + 0.6 * mark})`,
              paddingTop: 16,
            }}
          >
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 28,
                color: OXBLOOD,
                opacity: mark,
              }}
            >
              {kind === "cv" ? "твого рядка тут немає" : "підпису немає"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
