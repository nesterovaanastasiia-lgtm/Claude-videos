import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import caps1 from "../../gi1-captions.json";
import caps2 from "../../gi2-captions.json";
import { ACCENT, GOLD, GREEN, INK, Pill, RED, SANS, SCRIPT, WOOD } from "../jb/ui";
import { ListCard } from "../bk/Books";
import { Beat, Beats, Camera, Captions, Finish, PillStack, T } from "./common";
import { CalcCard, CalendarCard, CallGrid, CommentCta, MsgCard, NextCard, SayCard, ShotCard } from "./Parts";

export const GI1_DURATION = 2112; // 70.4 s
export const GI2_DURATION = 2528; // 84.27 s

/* ======================= PART 1: the story ======================= */
const shots1: [number, number][] = [
  [0, 1.0], [5.04, 1.08], [8.76, 1.02], [14.9, 1.14], [21.88, 1.05], [23.98, 1.0], [26.88, 1.08], [32.1, 1.15],
  [36.64, 1.02], [39.14, 1.2], [42.88, 1.04], [48.02, 1.1], [52.42, 1.0], [58.24, 1.08], [61.24, 1.18], [62.26, 1.24],
  [64.36, 1.03], [67.1, 1.1],
];

const P1 = { x: 330, y: 255, w: 780, h: 380 };
const P2 = { x: 330, y: 355, w: 780, h: 270 };

const beats1: Beat[] = [
  T(0, 4.9, ["реальна історія"], "з Work.ua", 4.04, { color: GREEN, ss: 120 }),
  {
    name: "скрін 1",
    from: 0.8,
    to: 8.6,
    render: (d, rel) => <ShotCard dur={d} img="workua1.png" crop={P1} marks={[{ x: 346, y: 340, w: 720, h: 82, at: rel(1.84) }]} />,
  },
  T(5.04, 8.6, ["невеликий проєкт,"], "цікава ніша", 7.92, { color: GREEN, ss: 110 }),
  T(8.76, 14.8, ["роботодавець хоче"], "зустрітись у суботу", 11.84, { ss: 96 }),
  { name: "субота 10:00", from: 9.4, to: 14.8, render: (d, rel) => <CalendarCard dur={d} dayAt={rel(11.84)} timeAt={rel(12.28)} oddAt={rel(13.04)} /> },
  T(14.9, 23.9, ["субота, 10:00 —"], "дзвіночок 🔔", 18.36, { color: RED, ss: 120 }),
  {
    name: "red flags 1",
    from: 18.9,
    to: 23.9,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="що це може означати"
        items={[
          { icon: "🚩", text: "робота по суботах", at: rel(20.44) },
          { icon: "🚩", text: "ненормований графік", at: rel(22.32) },
        ]}
      />
    ),
  },
  T(23.98, 32.0, ["о 10:00"], "тиша", 25.98, { color: RED, ss: 130 }),
  {
    name: "переписка",
    from: 24.2,
    to: 36.5,
    render: (d, rel) => (
      <MsgCard
        dur={d}
        who="Рекрутерка"
        msgs={[
          { side: "me", text: "Добрий день! Я на зв'язку 🙂", at: rel(25.0), time: "10:02" },
          { side: "me", text: "Підкажіть, коли починаємо?", at: rel(27.6), time: "10:11" },
          { side: "them", text: "Співбесіда переноситься на 30 хвилин", at: rel(29.68), time: "10:19" },
        ]}
        flag={{ text: "неповага до часу", at: rel(33.12) }}
      />
    ),
  },
  T(32.1, 36.5, ["але вона все ж"], "приходить", 35.72, { color: GREEN, ss: 110 }),
  T(36.64, 48.0, ["під'єднується, а там…"], "21 людина", 39.14, { color: RED, ss: 130 }),
  { name: "сітка", from: 37.0, to: 48.0, render: (d, rel) => <CallGrid dur={d} countAt={rel(39.14)} ownerAt={rel(42.88)} staffAt={rel(43.92)} candAt={rel(45.14)} /> },
  T(48.02, 58.1, ["про колективний формат"], "не попередили", 51.44, { color: RED, ss: 100 }),
  {
    name: "скрін 2",
    from: 48.2,
    to: 58.1,
    render: (d, rel) => (
      <ShotCard
        dur={d}
        img="workua2.png"
        crop={P2}
        marks={[
          { x: 346, y: 366, w: 465, h: 24, at: rel(48.3) },
          { x: 473, y: 422, w: 200, h: 24, at: rel(50.7), color: "rgba(122,31,39,0.35)" },
          { x: 346, y: 474, w: 735, h: 52, at: rel(54.26) },
        ]}
      />
    ),
  },
  T(58.24, 62.2, ["а це вже"], "ціла година", 61.24, { color: RED, ss: 120 }),
  { name: "розрахунок", from: 58.24, to: 62.2, render: (d, rel) => <CalcCard dur={d} resAt={rel(61.24)} /> },
  T(62.26, 64.3, ["а що б ви зробили"], "на її місці?", 63.48, { ss: 120 }),
  {
    name: "варіанти",
    from: 62.4,
    to: 64.3,
    render: (d, rel) => (
      <PillStack dur={d}>
        <Pill emoji="🚪" text="вийти з дзвінка" at={rel(62.5)} />
        <Pill emoji="🤐" text="мовчки терпіти" at={rel(62.9)} />
        <Pill emoji="💬" text="щось сказати" at={rel(63.3)} />
      </PillStack>
    ),
  },
  T(64.36, 70.4, ["продовження"], "завтра", 64.4, { color: GREEN, ss: 130 }),
  { name: "частина 2", from: 64.5, to: 70.4, render: (d, rel) => <NextCard dur={d} aAt={rel(65.74)} bAt={rel(68.08)} /> },
];

export const GiPart1: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Camera src="gi-vidA.mp4" shots={shots1} total={GI1_DURATION} />
    <Finish />
    <Beats beats={beats1} />
    <Captions pages={caps1} />
  </AbsoluteFill>
);

/* ======================= PART 2: the answer ======================= */
const shots2: [number, number][] = [
  [0, 1.0], [5.16, 1.08], [8.42, 1.14], [13.06, 1.02], [15.08, 1.07], [19.44, 1.14], [22.52, 1.02], [26.32, 1.08],
  [31.92, 1.15], [34.4, 1.2], [37.46, 1.06], [39.26, 1.0], [43.68, 1.08], [47.14, 1.02], [54.7, 1.1], [59.06, 1.04],
  [62.92, 1.12], [70.08, 1.04], [72.6, 1.14], [74.42, 1.02], [79.1, 1.12], [81.94, 1.04],
];

const beats2: Beat[] = [
  T(0, 5.1, ["вчора: співбесіда"], "на 21 людину", 2.74, { ss: 110 }),
  {
    name: "нагадування",
    from: 0.6,
    to: 5.1,
    render: (d, rel) => (
      <PillStack dur={d}>
        <Pill emoji="📅" text="субота, 10:00" at={rel(0.8)} />
        <Pill emoji="⏰" text="перенесли на 30 хв" at={rel(1.5)} />
        <Pill emoji="👥" text="21 людина в дзвінку" at={rel(2.74)} />
      </PillStack>
    ),
  },
  T(5.16, 13.0, ["чим закінчилось:"], "вона вийшла", 7.2, { color: RED, ss: 110 }),
  {
    name: "скрін фінал",
    from: 5.3,
    to: 13.0,
    render: (d, rel) => (
      <ShotCard
        dur={d}
        img="workua2.png"
        crop={{ x: 330, y: 460, w: 780, h: 160 }}
        marks={[
          { x: 442, y: 555, w: 585, h: 24, at: rel(5.86) },
          { x: 346, y: 582, w: 590, h: 24, at: rel(8.96) },
        ]}
      />
    ),
  },
  T(13.06, 19.3, ["і я її"], "дуже розумію", 13.92, { color: GREEN, ss: 120 }),
  {
    name: "хто я",
    from: 14.8,
    to: 19.3,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="хто розповідає"
        items={[
          { icon: "👥", text: "керую командами", at: rel(15.36) },
          { icon: "🤝", text: "часто наймаю людей", at: rel(17.54) },
        ]}
      />
    ),
  },
  T(19.44, 22.4, ["формат співбесіди вже"], "багато каже про компанію", 21.36, { ss: 84 }),
  {
    name: "якщо",
    from: 22.52,
    to: 26.2,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="якщо на співбесіді"
        items={[
          { icon: "🚩", text: "не попередили про формат", at: rel(23.44) },
          { icon: "🚩", text: "час переносять в останню хвилину", at: rel(24.74) },
        ]}
      />
    ),
  },
  T(22.52, 31.8, ["найчастіше так само"], "буде й далі", 27.54, { color: RED, ss: 110 }),
  {
    name: "так само з",
    from: 26.32,
    to: 37.3,
    render: (d, rel) => (
      <ListCard
        dur={d}
        head="так само буде з вашим"
        items={[
          { icon: "📅", text: "графіком", at: rel(28.9) },
          { icon: "🙏", text: "проханнями", at: rel(30.16) },
          { icon: "💰", text: "премією", at: rel(31.38), color: RED },
        ]}
      />
    ),
  },
  T(31.92, 34.3, ["від вас вимагатимуть"], "підлаштовуватись", 33.38, { ss: 90 }),
  T(34.4, 37.4, ["а вам —"], "нічого", 36.46, { color: RED, ss: 140 }),
  T(37.46, 39.2, ["і повагою тут"], "не пахне", 38.64, { color: RED, ss: 120 }),
  T(39.26, 43.6, ["а що б зробила я?"], "не йшла б мовчки", 42.14, { color: GREEN, ss: 100 }),
  T(43.68, 54.6, ["спокійно"], "скажіть про це", 44.72, { color: GREEN, ss: 110 }),
  { name: "що сказати", from: 44.2, to: 54.6, render: (d, rel) => <SayCard dur={d} tipAt={rel(46.36)} aAt={rel(47.14)} bAt={rel(49.94)} /> },
  T(54.7, 70.0, ["що це"], "вам дає", 55.3, { color: GREEN, ss: 120 }),
  {
    name: "плюси",
    from: 55.0,
    to: 70.0,
    render: (d, rel) => (
      <ListCard
        dur={d}
        numbered
        head="три плюси"
        items={[
          { icon: "", text: "дізнаєтесь, що буде далі", at: rel(56.54), color: GREEN },
          { icon: "", text: "розпізнаєте стрес-тест", sub: "застарілий, але так буває", at: rel(61.88), color: "#7A5238" },
          { icon: "", text: "покажете, що говорите про незручне", sub: "без образ і переходу на особистості", at: rel(63.5), color: ACCENT },
        ]}
      />
    ),
  },
  T(70.08, 74.3, ["а далі"], "вирішуєте ви", 71.46, { color: GREEN, ss: 120 }),
  {
    name: "лишитись чи ні",
    from: 72.2,
    to: 74.3,
    render: (d, rel) => (
      <PillStack dur={d}>
        <Pill emoji="✅" text="лишитися" at={rel(72.6)} />
        <Pill emoji="🚪" text="чи піти" at={rel(73.78)} />
      </PillStack>
    ),
  },
  T(74.42, 81.9, ["не лише компанія обирає вас —"], "ви теж обираєте", 80.18, { color: GREEN, ss: 96 }),
  {
    name: "обирають",
    from: 76.6,
    to: 81.9,
    render: (d, rel) => (
      <PillStack dur={d} gap={8}>
        <Pill emoji="🏢" text="компанія обирає працівника" at={rel(77.62)} />
        <Pill emoji="🙋‍♀️" text="працівник обирає компанію" at={rel(79.5)} />
      </PillStack>
    ),
  },
  { name: "коментарі", from: 81.94, to: 84.27, render: (d) => <CommentCta dur={d} /> },
];

export const GiPart2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Camera src="gi-vidB.mp4" shots={shots2} total={GI2_DURATION} />
    <Finish />
    <Beats beats={beats2} />
    <Captions pages={caps2} />
  </AbsoluteFill>
);

/* ======================= covers ======================= */
export const GiCover: React.FC<{ frame: string; kicker: string; lines: string[]; accent: string; shift?: number }> = ({ frame, kicker, lines, accent, shift = 330 }) => (
  <AbsoluteFill style={{ background: "#ECE9E2" }}>
    <AbsoluteFill style={{ top: shift }}>
      <Img src={staticFile(`gi/${frame}`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #ECE9E2 0%, #ECE9E2 17%, rgba(236,233,226,0.85) 24%, rgba(236,233,226,0) 36%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 72%, rgba(14,16,18,0.3) 100%)" }} />
    <div style={{ position: "absolute", top: 250, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ width: 60, height: 2, background: GOLD }} />
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: WOOD, textTransform: "uppercase" }}>{kicker}</span>
        <span style={{ width: 60, height: 2, background: GOLD }} />
      </div>
      <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 700, fontSize: 66, lineHeight: 1.14, color: INK, textAlign: "center", letterSpacing: -1 }}>
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
      <div style={{ marginTop: 22, fontFamily: SCRIPT, fontWeight: 800, fontSize: 104, lineHeight: 1.05, color: ACCENT, letterSpacing: -3, textAlign: "center", textShadow: "0 0 24px rgba(236,233,226,0.9)" }}>
        {accent}
      </div>
      <div style={{ marginTop: 18, height: 5, width: 200, borderRadius: 3, background: GOLD }} />
    </div>
  </AbsoluteFill>
);

export const GiCover1: React.FC = () => (
  <GiCover frame="cover1.png" kicker="ситуація на інтерв'ю · 1" lines={["Співбесіда", "на 21 людину"]} accent="Що б ви зробили?" />
);
export const GiCover2: React.FC = () => (
  <GiCover frame="cover2.png" kicker="ситуація на інтерв'ю · 2" lines={["Групова співбесіда", "без попередження"]} accent="Як вчинити?" />
);

