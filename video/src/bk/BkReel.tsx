import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import pages from "../../bk-captions.json";
import { ACCENT, GREEN, Pill, RED, S, SANS, Sticker, TopTitle } from "../jb/ui";
import { BookCard, ChatCard, CommitteeCard, CoversFan, FollowCta, ListCard, LOW, NoteCard, SaveCta, Stamp } from "./Books";

export const BK_DURATION = 3727; // 124.23 s at 30 fps

type Shot = { at: number; z: number; oy?: number };
const SHOTS: Shot[] = [
  { at: 0, z: 1.0 },
  { at: 1.68, z: 1.1 },
  { at: 3.7, z: 1.02 },
  { at: 6.86, z: 1.14 },
  { at: 8.18, z: 1.22 },
  { at: 10.06, z: 1.0 },
  { at: 12.36, z: 1.06 },
  { at: 18.08, z: 1.14 },
  { at: 21.8, z: 1.0 },
  { at: 25.0, z: 1.06 },
  { at: 30.16, z: 1.13 },
  { at: 34.88, z: 1.2 },
  { at: 37.74, z: 1.03 },
  { at: 43.84, z: 1.1 },
  { at: 45.6, z: 1.0 },
  { at: 48.7, z: 1.05 },
  { at: 55.0, z: 1.12 },
  { at: 60.14, z: 1.0 },
  { at: 63.38, z: 1.07 },
  { at: 68.62, z: 1.15 },
  { at: 71.46, z: 1.03 },
  { at: 75.58, z: 1.1 },
  { at: 79.32, z: 1.18 },
  { at: 83.0, z: 1.04 },
  { at: 89.02, z: 1.0 },
  { at: 93.0, z: 1.08 },
  { at: 96.42, z: 1.02 },
  { at: 101.46, z: 1.12 },
  { at: 104.16, z: 1.18 },
  { at: 109.38, z: 1.05 },
  { at: 114.28, z: 1.0 },
  { at: 116.58, z: 1.12 },
  { at: 118.22, z: 1.03 },
  { at: 121.58, z: 1.1 },
];

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1].at <= t) i++;
  const sh = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : BK_DURATION / 30;
  const drift = interpolate(t, [sh.at, end], [0, 0.03], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = interpolate(t, [sh.at, sh.at + 0.14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const prev = i > 0 ? SHOTS[i - 1] : sh;
  const prevEnd = prev.z + 0.03;
  const scale = prevEnd + (sh.z + drift - prevEnd) * k;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `50% ${sh.oy ?? 30}%` }}>
      <OffthreadVideo src={staticFile("bk-source.mp4")} />
    </AbsoluteFill>
  );
};

/* subtle warm light + edge darkening, the "expensive" finish */
const Finish: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 70% 8%, rgba(255,214,150,0.16), transparent 70%)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,16,10,0) 70%, rgba(20,16,10,0.28) 100%)" }} />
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

const Captions: React.FC = () => (
  <>
    {(pages as { text: string; from: number; dur: number }[]).map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.dur} name={`w:${p.text}`} layout="none">
        <Word text={p.text} />
      </Sequence>
    ))}
  </>
);

const PillStack: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = LOW, gap = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - 7, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: o }}>
      {children}
    </div>
  );
};

type Beat = { name: string; from: number; to: number; render: (dur: number, rel: (sec: number) => number) => React.ReactNode };

const T = (from: number, to: number, lines: string[], script: string, at: number, opts: Partial<{ color: string; size: number; ss: number }> = {}): Beat => ({
  name: `t:${lines[0]}`,
  from,
  to,
  render: (d, rel) => (
    <TopTitle dur={d} lines={lines} script={script} scriptAt={rel(at)} scriptColor={opts.color ?? ACCENT} size={opts.size ?? 56} scriptSize={opts.ss ?? 110} top={150} />
  ),
});

const beats: Beat[] = [
  /* hook */
  T(0.0, 6.8, ["співбесіда пройшла"], "чудово", 1.08, { color: GREEN, size: 60, ss: 130 }),
  {
    name: "сміялись / кивали",
    from: 1.9,
    to: 6.8,
    render: (d, rel) => (
      <PillStack dur={d}>
        <Pill emoji="😊" text="ви сміялись" at={rel(2.06)} />
        <Pill emoji="👍" text="вам кивали" at={rel(2.96)} />
        <Pill emoji="💬" text="«ми з вами зв'яжемося»" at={rel(4.24)} />
      </PillStack>
    ),
  },
  T(6.86, 8.1, ["а через тиждень"], "", 99),
  { name: "ВІДМОВА", from: 7.4, to: 10.0, render: (d, rel) => <Stamp dur={d} text="відмова" at={rel(7.64)} /> },
  T(8.18, 10.0, ["що сталося"], "насправді?", 9.04, { color: RED, ss: 130 }),
  T(10.06, 12.3, ["найкраще це пояснюють"], "3 книжки", 11.46, { ss: 140 }),
  { name: "fan 1", from: 10.3, to: 12.3, render: (d, rel) => <CoversFan dur={d} at={[rel(10.5), rel(11.0), rel(11.46)]} /> },
  {
    name: "про мене",
    from: 12.36,
    to: 18.0,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="хто розповідає"
        items={[
          { icon: "💼", text: "підприємниця", at: rel(12.72) },
          { icon: "⚙️", text: "операційний директор", at: rel(13.52) },
          { icon: "👥", text: "наймаю людей у різні команди", at: rel(15.64) },
        ]}
      />
    ),
  },
  T(18.08, 21.7, ["що насправді думає"], "наймаючий менеджер", 20.26, { ss: 96 }),

  /* book 1 */
  T(21.8, 27.4, ["книга перша"], "як наймає Google", 26.94, { color: GREEN, ss: 100 }),
  {
    name: "Бок",
    from: 22.2,
    to: 27.45,
    render: (d, rel) => (
      <BookCard
        dur={d}
        n={1}
        img="bock.jpg"
        title="Робота рулить!"
        author="Ласло Бок"
        titleAt={rel(24.04)}
        badges={[{ text: "керував персоналом Google", at: rel(25.46) }]}
      />
    ),
  },
  T(27.52, 34.8, ["рішення про найм"], "ухвалює комісія", 30.16, { ss: 100 }),
  { name: "комісія", from: 27.6, to: 34.8, render: (d, rel) => <CommitteeCard dur={d} blindAt={rel(31.64)} /> },
  T(34.88, 37.7, ["приємна розмова"], "нічого не означає", 36.56, { color: RED, ss: 100 }),
  T(37.74, 43.8, ["важить лише те,"], "що про вас запишуть", 39.68, { ss: 92 }),
  { name: "нотатка", from: 38.4, to: 48.6, render: (d, rel) => <NoteCard dur={d} at={[rel(43.84), rel(44.44), rel(44.96)]} /> },
  T(43.84, 48.6, ["говоріть так,"], "щоб легко записати", 43.9, { color: GREEN, ss: 92 }),
  {
    name: "ланцюжок",
    from: 48.7,
    to: 60.0,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="як це працює в Україні"
        arrows
        items={[
          { icon: "🎧", text: "розмова з рекрутером / HR", at: rel(48.7) },
          { icon: "📝", text: "нотатки впродовж розмови", at: rel(52.0) },
          { icon: "👔", text: "передають комусь вище", at: rel(55.0) },
          { icon: "✅", text: "рішення: далі чи ні", at: rel(56.9), color: GREEN },
        ]}
      />
    ),
  },
  T(51.2, 60.0, ["HR на 100%"], "робить нотатки", 52.46, { color: GREEN, ss: 100 }),

  /* book 2 */
  T(60.14, 66.3, ["книга друга"], "як ми вирішуємо", 61.66, { color: GREEN, ss: 96 }),
  {
    name: "Канеман",
    from: 60.3,
    to: 71.4,
    render: (d, rel) => (
      <BookCard
        dur={d}
        n={2}
        img="kahneman.png"
        title="Мислення швидке й повільне"
        author="Деніел Канеман"
        titleAt={rel(61.66)}
        badges={[
          { text: "непроста", at: rel(63.94) },
          { text: "не маленька", at: rel(64.94) },
          { text: "про рішення", at: rel(68.62), color: ACCENT, dark: true },
        ]}
      />
    ),
  },
  T(66.34, 71.4, ["не про роботу, але"], "про найважливіше", 68.62, { ss: 96 }),
  {
    name: "дві системи",
    from: 71.46,
    to: 79.2,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="як мозок оцінює вас"
        items={[
          { icon: "⚡", text: "швидка частина", sub: "робить висновок за секунди", at: rel(71.46) },
          { icon: "🔍", text: "повільна частина", sub: "шукає цьому підтвердження", at: rel(75.58) },
        ]}
      />
    ),
  },
  T(73.1, 79.2, ["висновок про вас"], "за секунди", 74.0, { color: RED, ss: 130 }),
  T(79.32, 88.9, ["на співбесіді найважливіше"], "перші 3 фрази", 81.8, { ss: 110 }),
  {
    name: "3 фрази",
    from: 82.6,
    to: 88.9,
    render: (d, rel) => (
      <ListCard
        dur={d}
        numbered
        head="ваші перші фрази"
        items={[
          { icon: "", text: "з чим ви прийшли", at: rel(83.0) },
          { icon: "", text: "що ви вже вмієте", at: rel(85.0), color: GREEN },
          { icon: "", text: "чим корисні компанії", at: rel(86.56), color: "#7A5238" },
        ]}
      />
    ),
  },

  /* book 3 */
  T(89.02, 96.3, ["книга третя"], "переговори", 93.68, { color: GREEN }),
  {
    name: "Восс",
    from: 89.2,
    to: 96.3,
    render: (d, rel) => (
      <BookCard
        dur={d}
        n={3}
        img="voss.jpg"
        title="Ніколи не йдіть на компроміс"
        author="Кріс Восс"
        titleAt={rel(91.06)}
        badges={[{ text: "переговорник ФБР", at: rel(93.68), color: ACCENT, dark: true }]}
      />
    ),
  },
  T(96.42, 103.8, ["коли кажуть"], "«це вище бюджету»", 97.68, { color: RED, ss: 90 }),
  { name: "чат", from: 96.9, to: 109.3, render: (d, rel) => <ChatCard dur={d} a={rel(97.4)} no={rel(101.46)} b={rel(104.16)} /> },
  T(103.86, 109.3, ["не доводьте —"], "спитайте", 104.16, { color: GREEN, ss: 130 }),
  T(109.38, 114.2, ["питання працює краще"], "за аргумент", 110.68, { ss: 110 }),
  {
    name: "питання > аргумент",
    from: 110.2,
    to: 114.2,
    render: (d, rel) => (
      <PillStack dur={d} top={LOW + 40} gap={24}>
        <Sticker text="питання > аргумент" at={rel(110.8)} color={GREEN} tilt={0} size={58} />
        <Pill emoji="🤝" text="шукаєте рішення разом" at={rel(112.26)} />
      </PillStack>
    ),
  },

  /* outro */
  T(114.28, 116.5, ["усі три книжки"], "українською", 115.74, { color: GREEN, ss: 120 }),
  { name: "fan 2", from: 114.28, to: 116.5, render: (d, rel) => <CoversFan dur={d} at={[rel(114.3), rel(114.6), rel(114.9)]} /> },
  { name: "save", from: 116.58, to: 118.2, render: (d) => <SaveCta dur={d} /> },
  T(116.58, 118.2, ["збережіть"], "це відео", 116.96, { ss: 120 }),
  T(118.22, 124.23, ["попереду співбесіда"], "чи розмова про гроші?", 120.42, { ss: 88 }),
  { name: "follow", from: 121.4, to: 124.23, render: (d, rel) => <FollowCta dur={d} tagAt={rel(122.7)} /> },
];

export const BkReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Camera />
    <Finish />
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
    <Captions />
  </AbsoluteFill>
);
