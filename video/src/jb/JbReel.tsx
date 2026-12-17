import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Easing } from "remotion";
import pages from "../../jb-captions.json";
import { DirectCta, FunnelCard, KcalCounter, MemoryCard, MonthsTitle, SheetCard, StagesCard } from "./Cards";
import { ACCENT, GREEN, MUTED, Pill, RED, S, SANS, Sticker, TopTitle } from "./ui";

export const JB_DURATION = 2508; // 83.6 s at 30 fps

/* ---------- camera: cuts between framings plus a slow drift inside each ---------- */
type Shot = { at: number; from: number; to: number; oy?: number };
const SHOTS: Shot[] = [
  { at: 0, from: 1.0, to: 1.05 },
  { at: 5.1, from: 1.12, to: 1.16 },
  { at: 9.28, from: 1.2, to: 1.22 },
  { at: 11.5, from: 1.0, to: 1.02 },
  { at: 14.3, from: 1.08, to: 1.12 },
  { at: 20.26, from: 1.18, to: 1.21 },
  { at: 22.88, from: 1.03, to: 1.07 },
  { at: 26.96, from: 1.14, to: 1.16 },
  { at: 28.98, from: 1.0, to: 1.03, oy: 30 },
  { at: 43.28, from: 1.1, to: 1.12, oy: 30 },
  { at: 46.1, from: 1.0, to: 1.03, oy: 30 },
  { at: 56.28, from: 1.06, to: 1.08, oy: 30 },
  { at: 63.06, from: 1.0, to: 1.03, oy: 30 },
  { at: 72.04, from: 1.08, to: 1.1, oy: 30 },
  { at: 75.92, from: 1.18, to: 1.2, oy: 30 },
  { at: 78.16, from: 1.05, to: 1.08 },
  { at: 80.78, from: 1.12, to: 1.15, oy: 30 },
];

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1].at <= t) i++;
  const sh = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : JB_DURATION / 30;
  const p = interpolate(t, [sh.at, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // a short ease into each new framing so cuts feel like a punch, not a jump-cut glitch
  const k = interpolate(t, [sh.at, sh.at + 0.12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const prev = i > 0 ? SHOTS[i - 1] : sh;
  const prevEnd = prev.to;
  const target = sh.from + (sh.to - sh.from) * p;
  const scale = prevEnd + (target - prevEnd) * k;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `50% ${sh.oy ?? 34}%` }}>
      <OffthreadVideo src={staticFile("jb-source.mp4")} />
    </AbsoluteFill>
  );
};

/* ---------- one word at a time, like the reference ---------- */
const Word: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 1020, width: 1080, textAlign: "center", opacity: o }}>
      <span
        style={{
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 46,
          color: "#FFFFFF",
          letterSpacing: 0.3,
          textShadow: "0 0 2px rgba(20,14,10,0.9), 0 2px 8px rgba(20,14,10,0.75), 0 6px 26px rgba(20,14,10,0.5)",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const Captions: React.FC = () => (
  <>
    {(pages as { text: string; from: number; dur: number }[]).map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.dur} name={`w:${p.text}`} layout="none">
        <Word text={p.text} />
      </Sequence>
    ))}
  </>
);

/* ---------- beats ---------- */
type Beat = { name: string; from: number; to: number; render: (dur: number, rel: (sec: number) => number) => React.ReactNode };

const beats: Beat[] = [
  {
    name: "Я майже нічого не їм",
    from: 0.25,
    to: 5.0,
    render: (d, rel) => (
      <TopTitle dur={d} lines={["«я майже нічого не їм", "і займаюсь спортом»"]} script="а вага стоїть" scriptAt={rel(4.02)} scriptSize={104} />
    ),
  },
  { name: "3 500 ккал", from: 5.6, to: 11.45, render: (d, rel) => <KcalCounter dur={d} countAt={rel(9.28)} /> },
  {
    name: "Перекуси",
    from: 11.5,
    to: 14.3,
    render: (d, rel) => (
      <PillStack dur={d}>
        <Pill emoji="🍪" text="перекуси" at={rel(11.58)} tilt={-2} />
        <Pill emoji="☕" text="кава з сиропом" at={rel(12.18)} tilt={1.5} />
        <Pill emoji="🍝" text="доїдене за дитиною" at={rel(13.0)} tilt={-1} />
      </PillStack>
    ),
  },
  { name: "Обід vs печиво", from: 15.6, to: 20.1, render: (d, rel) => <MemoryCard dur={d} a={rel(16.5)} b={rel(17.86)} /> },
  {
    name: "Так само з роботою",
    from: 20.26,
    to: 22.85,
    render: (d, rel) => <TopTitle dur={d} lines={["так само"]} script="з пошуком роботи" scriptAt={rel(21.6)} size={62} scriptSize={110} top={190} />,
  },
  {
    name: "4-5-6 місяців",
    from: 23.3,
    to: 28.9,
    render: (d, rel) => <MonthsTitle dur={d} at={[rel(23.46), rel(23.96), rel(24.22)]} label={rel(24.9)} zero={rel(25.84)} />,
  },
  {
    name: "Етапи",
    from: 29.4,
    to: 46.0,
    render: (d, rel) => (
      <>
        <StagesCard
          dur={d}
          at={[rel(31.96), rel(32.8), rel(33.6), rel(34.9), rel(36.42), rel(39.78), rel(40.36)]}
          warnAt={rel(44.16)}
        />
        <Sequence from={rel(43.28)} durationInFrames={d - rel(43.28)} layout="none">
          <TopTitle dur={d - rel(43.28)} lines={["на кожному етапі"]} script="щось може піти не так" scriptAt={10} scriptColor={RED} size={56} scriptSize={96} top={150} />
        </Sequence>
      </>
    ),
  },
  {
    name: "Табличка",
    from: 46.1,
    to: 72.0,
    render: (d, rel) => (
      <>
        <Sequence durationInFrames={rel(52.0)} layout="none">
          <TopTitle dur={rel(52.0)} lines={["аналітична табличка"]} script="безкоштовно" scriptAt={rel(47.36)} size={56} scriptSize={110} top={150} />
        </Sequence>
        <SheetCard
          dur={d}
          freeAt={rel(47.36)}
          hls={[
            { col: 1, color: ACCENT, from: rel(53.0), to: rel(54.4), label: "всі подачі" },
            { col: 2, color: ACCENT, from: rel(54.4), to: rel(56.2), label: "відгуки" },
            { rows: [1, 3], color: MUTED, from: rel(57.7), to: rel(60.1), label: "без відгуку" },
            { rows: [2, 5], col: 4, color: RED, from: rel(60.6), to: rel(63.0), label: "відмови і причини" },
            { col: 3, rows: [0, 2, 4, 5], color: "#5B6FD8", from: rel(63.0), to: rel(66.0), label: "співбесіди" },
            { rows: [0, 4], col: 4, color: GREEN, from: rel(66.0), to: rel(71.9), label: "офери та умови" },
          ]}
        />
      </>
    ),
  },
  {
    name: "Де збій",
    from: 72.04,
    to: 78.0,
    render: (d, rel) => (
      <>
        <TopTitle dur={d} lines={["на якому етапі"]} script="збій?" scriptAt={rel(75.92)} scriptColor={RED} size={56} scriptSize={140} top={150} />
        <FunnelCard dur={d} breakAt={rel(75.92)} />
      </>
    ),
  },
  {
    name: "Корисно і безкоштовно",
    from: 78.16,
    to: 80.7,
    render: (d, rel) => (
      <PillStack dur={d} top={190} gap={26}>
        <Sticker text="корисно" at={rel(78.9)} color={GREEN} tilt={-5} size={56} />
        <Sticker text="безкоштовно" at={rel(79.94)} color={ACCENT} tilt={4} size={56} />
      </PillStack>
    ),
  },
  { name: "CTA", from: 80.72, to: 83.6, render: (d) => <DirectCta dur={d} /> },
];

const PillStack: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = 70, gap = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - 7, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: o }}>
      {children}
    </div>
  );
};

export const JbReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Camera />
    {beats.map((b) => {
      const from = S(b.from);
      const dur = S(b.to) - from;
      const rel = (sec: number) => S(sec) - from;
      return (
        <Sequence key={b.name} name={b.name} from={from} durationInFrames={dur}>
          {b.render(dur, rel)}
        </Sequence>
      );
    })}
    <Captions />
  </AbsoluteFill>
);
