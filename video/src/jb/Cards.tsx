import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { ACCENT, Card, FPS, GOLD, GREEN, INK, MUTED, PAPER, RED, WOOD, Reveal, SANS, SCRIPT, scriptShadow, shadowText, Sticker, usePop } from "./ui";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- 3 500 kcal counter ---------- */
export const KcalCounter: React.FC<{ dur: number; countAt: number }> = ({ dur, countAt }) => {
  const { opacity, frame } = usePop(dur);
  const n = Math.round(interpolate(frame, [countAt, countAt + 22], [0, 3500], clamp));
  const s = spring({ frame: frame - countAt, fps: FPS, config: { damping: 10, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", top: 120, width: 1080, textAlign: "center", opacity }}>
      <Reveal at={0}>
        <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 50, color: INK, textShadow: shadowText }}>
          тиждень чесного запису
        </div>
      </Reveal>
      <div
        style={{
          fontFamily: SCRIPT,
          fontWeight: 700,
          fontSize: 132,
          lineHeight: 1.15,
          letterSpacing: -3,
          color: ACCENT,
          textShadow: scriptShadow,
          opacity: interpolate(frame, [countAt, countAt + 4], [0, 1], clamp),
          transform: `scale(${0.7 + s * 0.3})`,
        }}
      >
        {n.toLocaleString("uk-UA").replace(/\u00a0/g, " ")}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 44,
          color: INK,
          textShadow: shadowText,
          opacity: interpolate(frame, [countAt + 12, countAt + 18], [0, 1], clamp),
        }}
      >
        ккал на день
      </div>
    </div>
  );
};

/* ---------- обід ✓ / печиво ✗ ---------- */
export const MemoryCard: React.FC<{ dur: number; a: number; b: number }> = ({ dur, a, b }) => (
  <Card dur={dur} top={100} width={880} tilt={-1.5} pad={30}>
    <div style={{ fontSize: 30, color: MUTED, fontWeight: 500, letterSpacing: 2, marginBottom: 14 }}>ЩО МИ ПАМ'ЯТАЄМО</div>
    <Reveal at={a}>
      <Row icon="✓" iconColor={GREEN} text="обід" note="пам'ятаємо" />
    </Reveal>
    <Reveal at={b}>
      <Row icon="✕" iconColor={RED} text="печиво між дзвінками" note="забуваємо" strike />
    </Reveal>
  </Card>
);

const Row: React.FC<{ icon: string; iconColor: string; text: string; note: string; strike?: boolean }> = ({
  icon,
  iconColor,
  text,
  note,
  strike,
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 0" }}>
    <div
      style={{
        width: 58,
        height: 58,
        borderRadius: 29,
        background: iconColor,
        color: "#fff",
        fontSize: 34,
        fontWeight: 800,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ fontSize: 40, fontWeight: 500, whiteSpace: "nowrap", textDecoration: strike ? "line-through" : "none", textDecorationColor: RED }}>
      {text}
    </div>
    <div style={{ marginLeft: "auto", fontFamily: SCRIPT, fontWeight: 600, fontSize: 22, letterSpacing: 0.5, textTransform: "uppercase", color: iconColor }}>{note}</div>
  </div>
);

/* ---------- 4 · 5 · 6 місяців ---------- */
export const MonthsTitle: React.FC<{ dur: number; at: number[]; label: number; zero: number }> = ({ dur, at, label, zero }) => {
  const { opacity, frame } = usePop(dur);
  return (
    <div style={{ position: "absolute", top: 110, width: 1080, textAlign: "center", opacity }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 46, height: 200 }}>
        {[4, 5, 6].map((n, i) => {
          const s = spring({ frame: frame - at[i], fps: FPS, config: { damping: 10, stiffness: 160 } });
          const last = i === 2;
          return (
            <div
              key={n}
              style={{
                fontFamily: SCRIPT,
                fontWeight: 700,
                fontSize: last ? 160 : 110,
                lineHeight: 1,
                color: last ? ACCENT : WOOD,
                textShadow: scriptShadow,
                transform: `translateY(${(1 - s) * 40}px)`,
                opacity: (last ? 1 : 0.7) * interpolate(frame - at[i], [0, 3], [0, 1], clamp),
                alignSelf: "flex-end",
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
      <Reveal at={label}>
        <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 52, color: INK, textShadow: shadowText }}>
          місяців розсилаєш резюме
        </div>
      </Reveal>
      <div style={{ marginTop: 18 }}>
        <Sticker text="0 відгуків" at={zero} tilt={-4} size={40} />
      </div>
    </div>
  );
};

/* ---------- stages of the job search ---------- */
const STAGES = [
  "пошук вакансій",
  "подача резюме",
  "зідзвон з рекрутером",
  "зідзвон з HR",
  "наймаючий менеджер",
  "офер",
  "прийняти чи відмовитись",
];

export const StagesCard: React.FC<{ dur: number; at: number[]; warnAt: number }> = ({ dur, at, warnAt }) => {
  const frame = useCurrentFrame();
  return (
    <Card dur={dur} top={1110} width={860} tilt={0.8} pad={26}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ fontSize: 30, color: MUTED, fontWeight: 600, letterSpacing: 2 }}>ЕТАПИ ПОШУКУ РОБОТИ</div>
        <div style={{ fontFamily: SCRIPT, fontWeight: 600, fontSize: 24, color: WOOD }}>7 кроків</div>
      </div>
      {STAGES.map((t, i) => {
        const w = warnAt + i * 4;
        const warn = interpolate(frame - w, [0, 5], [0, 1], clamp);
        const ws = spring({ frame: frame - w, fps: FPS, config: { damping: 9, stiffness: 220 } });
        return (
          <Reveal key={t} at={at[i]} y={12}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "4px 0" }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  border: `2.5px solid ${GREEN}`,
                  fontSize: 24,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div style={{ fontSize: 37, fontWeight: 450 }}>{t}</div>
              <div
                style={{
                  marginLeft: "auto",
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  background: RED,
                  color: "#fff",
                  fontWeight: 900,
                  fontSize: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: warn,
                  transform: `scale(${ws})`,
                }}
              >
                !
              </div>
            </div>
          </Reveal>
        );
      })}
    </Card>
  );
};

/* ---------- spreadsheet ---------- */
type Hl = { col?: number; rows?: number[]; color: string; from: number; to: number; label?: string };

const COLS = ["Компанія", "Подача", "Відгук", "Етап", "Результат"];
const WIDTHS = [186, 116, 124, 214, 264];
const ROWS: string[][] = [
  ["Product Co", "02.11", "так", "співбесіда 2", "офер"],
  ["Agency A", "04.11", "—", "—", "без відгуку"],
  ["Startup B", "05.11", "так", "рекрутер", "відмова"],
  ["Bank C", "07.11", "—", "—", "без відгуку"],
  ["Retail D", "09.11", "так", "співбесіда 3", "офер"],
  ["Tech E", "11.11", "так", "HR", "відмова"],
];

export const SheetCard: React.FC<{ dur: number; hls: Hl[]; freeAt: number }> = ({ dur, hls, freeAt }) => {
  const frame = useCurrentFrame();
  const alpha = (h: Hl) => interpolate(frame, [h.from, h.from + 5, h.to - 5, h.to], [0, 1, 1, 0], clamp);
  const cellHl = (r: number, c: number) => {
    let best: { a: number; color: string } | null = null;
    for (const h of hls) {
      const hit = (h.col === undefined || h.col === c) && (h.rows === undefined || h.rows.includes(r));
      if (!hit) continue;
      const a = alpha(h);
      if (a > 0 && (!best || a > best.a)) best = { a, color: h.color };
    }
    return best;
  };
  const label = hls.find((h) => h.label && frame >= h.from && frame < h.to);
  return (
    <Card dur={dur} top={1110} width={940} tilt={-0.6} pad={0}>
      <div style={{ position: "relative" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "18px 26px",
            borderBottom: "1px solid #E5DED4",
            background: "#E6DCC8",
            borderRadius: "30px 30px 0 0",
          }}
        >
          <div style={{ width: 34, height: 42, borderRadius: 6, background: GREEN, position: "relative" }}>
            <div style={{ position: "absolute", left: 7, right: 7, top: 12, bottom: 9, border: "2px solid #fff", borderRadius: 2 }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color: label ? label.color : INK }}>
            {label ? label.label : "Аналітика пошуку роботи"}
          </div>
          <div style={{ marginLeft: "auto", position: "relative", top: -2 }}>
            <Sticker text="безкоштовно" at={freeAt} color={ACCENT} tilt={4} size={24} />
          </div>
        </div>
        <div style={{ padding: "8px 18px 18px" }}>
          <div style={{ display: "flex", borderBottom: `2px solid ${INK}` }}>
            {COLS.map((c, i) => {
              const h = cellHl(-1, i);
              return (
                <div
                  key={c}
                  style={{
                    width: WIDTHS[i],
                    padding: "12px 10px",
                    fontSize: 24,
                    fontWeight: 700,
                    color: h ? h.color : INK,
                  }}
                >
                  {c}
                </div>
              );
            })}
          </div>
          {ROWS.map((row, r) => (
            <Reveal key={r} at={6 + r * 3} y={8}>
              <div style={{ display: "flex", borderBottom: "1px solid #ECE6DD" }}>
                {row.map((cell, c) => {
                  const h = cellHl(r, c);
                  return (
                    <div
                      key={c}
                      style={{
                        width: WIDTHS[c],
                        padding: "11px 10px",
                        fontSize: 25,
                        whiteSpace: "nowrap",
                        fontWeight: c === 0 ? 600 : 400,
                        color: h ? "#fff" : cell === "—" ? MUTED : INK,
                        background: h ? h.color : "transparent",
                        opacity: 1,
                        borderRadius: 8,
                        transition: "none",
                      }}
                    >
                      {cell}
                    </div>
                  );
                })}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Card>
  );
};

/* ---------- funnel: where it breaks ---------- */
const FUNNEL: [string, number][] = [
  ["подачі", 60],
  ["відгуки", 9],
  ["1 співбесіда", 5],
  ["2 співбесіда", 3],
  ["офер", 1],
];

export const FunnelCard: React.FC<{ dur: number; breakAt: number }> = ({ dur, breakAt }) => {
  const frame = useCurrentFrame();
  const br = interpolate(frame - breakAt, [0, 6], [0, 1], clamp);
  const pulse = 1 + 0.04 * Math.sin(Math.max(0, frame - breakAt) / 3) * br;
  return (
    <Card dur={dur} top={1110} width={860} tilt={0.6} pad={30}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 30, color: MUTED, fontWeight: 600, letterSpacing: 2 }}>ТВОЯ ВОРОНКА</div>
        <div style={{ fontSize: 24, color: MUTED, opacity: 1 - br }}>приклад</div>
      </div>
      {FUNNEL.map(([t, n], i) => {
        const w = interpolate(frame, [4 + i * 4, 16 + i * 4], [0, Math.max(0.1, Math.sqrt(n / 60))], clamp);
        const broken = i === 1;
        const color = broken ? interpolate(br, [0, 1], [0, 1]) > 0.5 ? RED : INK : INK;
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
            <div style={{ width: 230, fontSize: 32, fontWeight: 500, color: broken && br > 0.5 ? RED : INK }}>{t}</div>
            <div style={{ flex: 1, position: "relative", height: 46 }}>
              <div
                style={{
                  width: `${w * 100}%`,
                  height: 46,
                  borderRadius: 12,
                  background: color,
                  opacity: broken ? 1 : 0.82 - i * 0.1,
                  transform: broken ? `scaleY(${pulse})` : undefined,
                }}
              />
            </div>
            <div style={{ width: 60, textAlign: "right", fontSize: 32, fontWeight: 700, color: broken && br > 0.5 ? RED : INK }}>{n}</div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          right: 34,
          top: 14,
          fontFamily: SCRIPT,
          fontWeight: 600,
          fontSize: 26,
          color: RED,
          opacity: br,
          transform: `scale(${0.8 + br * 0.2})`,
        }}
      >
        збій тут ↓
      </div>
    </Card>
  );
};

/* ---------- CTA ---------- */
export const DirectCta: React.FC<{ dur: number }> = ({ dur }) => {
  const { s, opacity, frame } = usePop(dur, 0, 4);
  const bob = Math.sin(frame / 6) * 6;
  return (
    <div style={{ position: "absolute", top: 1150, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "26px 52px",
          borderRadius: 999,
          background: GREEN,
          border: `2px solid ${GOLD}`,
          color: PAPER,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 56,
          boxShadow: "0 18px 44px rgba(20,28,22,0.4)",
          transform: `scale(${0.6 + s * 0.4}) translateY(${bob}px)`,
        }}
      >
        <svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="#C9A46A" strokeWidth="2" strokeLinejoin="round">
          <path d="M22 2 11 13" />
          <path d="M22 2 15 22 11 13 2 9 22 2z" />
        </svg>
        Пиши в Direct
      </div>
      <Reveal at={10}>
        <div style={{ marginTop: 22, padding: "12px 28px", borderRadius: 14, background: PAPER, border: `1.5px solid ${GOLD}`, fontFamily: SCRIPT, fontWeight: 600, fontSize: 32, color: ACCENT }}>
          надішлю табличку
        </div>
      </Reveal>
    </div>
  );
};
