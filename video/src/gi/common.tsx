import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ACCENT, S, SANS, TopTitle } from "../jb/ui";
import { LOW } from "../bk/Books";

/* ---------- camera: punch-ins at sentence starts, slow drift inside ---------- */
export const Camera: React.FC<{ src: string; shots: [number, number][]; total: number; oy?: number }> = ({ src, shots, total, oy = 30 }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let i = 0;
  while (i + 1 < shots.length && shots[i + 1][0] <= t) i++;
  const [at, z] = shots[i];
  const end = i + 1 < shots.length ? shots[i + 1][0] : total / 30;
  const drift = interpolate(t, [at, end], [0, 0.03], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = interpolate(t, [at, at + 0.14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const prevEnd = (i > 0 ? shots[i - 1][1] : z) + 0.03;
  const scale = prevEnd + (z + drift - prevEnd) * k;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `50% ${oy}%` }}>
      <OffthreadVideo src={staticFile(src)} />
    </AbsoluteFill>
  );
};

export const Finish: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 70% 8%, rgba(235,240,255,0.10), transparent 70%)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,16,18,0) 70%, rgba(14,16,18,0.28) 100%)" }} />
  </AbsoluteFill>
);

const Word: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 1020, width: 1080, textAlign: "center", opacity: o }}>
      <span
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 48,
          color: "#F2EBDD",
          letterSpacing: 0.3,
          textShadow: "0 0 2px rgba(20,14,10,0.9), 0 2px 8px rgba(20,14,10,0.75), 0 6px 26px rgba(20,14,10,0.5)",
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const Captions: React.FC<{ pages: { text: string; from: number; dur: number }[] }> = ({ pages }) => (
  <>
    {pages.map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.dur} name={`w:${p.text}`} layout="none">
        <Word text={p.text} />
      </Sequence>
    ))}
  </>
);

export const PillStack: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = LOW, gap = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - 7, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: o }}>
      {children}
    </div>
  );
};

export type Beat = { name: string; from: number; to: number; render: (dur: number, rel: (sec: number) => number) => React.ReactNode };

export const T = (
  from: number,
  to: number,
  lines: string[],
  script: string,
  at: number,
  opts: Partial<{ color: string; size: number; ss: number }> = {},
): Beat => ({
  name: `t:${lines[0]}`,
  from,
  to,
  render: (d, rel) => (
    <TopTitle dur={d} lines={lines} script={script} scriptAt={rel(at)} scriptColor={opts.color ?? ACCENT} size={opts.size ?? 56} scriptSize={opts.ss ?? 110} top={150} />
  ),
});

export const Beats: React.FC<{ beats: Beat[] }> = ({ beats }) => (
  <>
    {beats.map((b, i) => {
      const from = S(b.from);
      const dur = S(b.to) - from;
      const rel = (sec: number) => S(sec) - from;
      return (
        <Sequence key={i} name={b.name} from={from} durationInFrames={dur}>
          {b.render(dur, rel)}
        </Sequence>
      );
    })}
  </>
);
