import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

/**
 * «Петсі Рамзі» — true-crime styled overlay on her own cut (natural colours, no grain).
 * Newspaper clippings, polaroids, case-file cards, typewriter labels.
 * Face sits at y≈300–930 (x≈380–950): labels go at y≈1000, photos in 1080–1600, small case cards on the wall at left.
 */
const FPS = 30;
const S = (s: number) => Math.round(s * FPS);
export const PATSY_DURATION = S(161.8);

const F_MONO = "PtMono";
const F_HEAD = "PtHead";
const F_SERIF = "PtSerif";
const F_HAND = "PtHand";
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) {
  loadFont({ family: F_MONO, url: staticFile(`patsy/fonts/IBMPlexMono_wght_500-${sub}.woff2`), weight: "500" });
  loadFont({ family: F_MONO, url: staticFile(`patsy/fonts/IBMPlexMono_wght_700-${sub}.woff2`), weight: "700" });
  loadFont({ family: F_SERIF, url: staticFile(`patsy/fonts/PTSerif_wght_700-${sub}.woff2`), weight: "700" });
  loadFont({ family: F_HAND, url: staticFile(`patsy/fonts/Caveat_wght_700-${sub}.woff2`), weight: "700" });
}
for (const sub of ["cyrillic", "latin"]) loadFont({ family: F_HEAD, url: staticFile(`patsy/fonts/PlayfairDisplay_wght_900-${sub}.woff2`), weight: "900" });

const RED = "#B3121B";
const PAPER = "#F3EEE2";
const NEWS = "#EAE3D2";
const INK = "#1B1B1B";
const SHADOW = "0 14px 32px rgba(0,0,0,0.38)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const img = (n: string) => staticFile(`patsy/img/${n}.jpg`);

const usePop = (dur: number, out = 5) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 190, mass: 0.8 } });
  const o = interpolate(f, [dur - out, dur], [1, 0], clamp);
  return { f, s, o };
};

/** Typewriter label strip (white paper, black mono text), types itself in. */
const Label: React.FC<{ text: string; dur: number; y?: number; size?: number; rot?: number; red?: string }> = ({ text, dur, y = 985, size = 40, rot = -1.5, red }) => {
  const { f, s, o } = usePop(dur, 4);
  const n = Math.floor(interpolate(f, [0, Math.min(18, dur * 0.4)], [0, text.length], clamp));
  const shown = text.slice(0, n);
  const renderText = (t: string) => {
    if (!red) return t;
    const i = t.indexOf(red);
    if (i < 0) return t;
    return (
      <>
        {t.slice(0, i)}
        <span style={{ color: RED }}>{t.slice(i, i + red.length)}</span>
        {t.slice(i + red.length)}
      </>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, maxWidth: 900, opacity: o, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * s})` }}>
        <div style={{ background: PAPER, color: INK, fontFamily: F_MONO, fontWeight: 700, fontSize: size, lineHeight: 1.2, padding: "12px 24px", boxShadow: "0 8px 20px rgba(0,0,0,0.35)", textAlign: "center", whiteSpace: "pre-line" }}>
          {renderText(shown)}
          <span style={{ opacity: n < text.length ? 1 : 0 }}>▌</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Polaroid with a hand-written caption. */
const Polaroid: React.FC<{ src: string; dur: number; x: number; y: number; w: number; h: number; rot?: number; caption?: string; pos?: string; delay?: number }> = ({ src, dur, x, y, w, h, rot = 0, caption, pos = "center", delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  const s = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 170, mass: 0.9 } });
  const o = interpolate(f + delay, [dur - 5, dur], [1, 0], clamp);
  const zoom = interpolate(f, [0, dur], [1.0, 1.08], clamp);
  if (f < 0) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, opacity: o, transform: `translateY(${(1 - s) * 80}px) rotate(${rot * s}deg) scale(${0.85 + 0.15 * s})` }}>
      <div style={{ background: "#FBFBF8", padding: "14px 14px 0", boxShadow: SHADOW }}>
        <div style={{ width: w, height: h, overflow: "hidden", background: "#222" }}>
          <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom})` }} />
        </div>
        <div style={{ height: caption ? 66 : 40, fontFamily: F_HAND, fontWeight: 700, fontSize: 44, color: "#222", display: "flex", alignItems: "center", justifyContent: "center" }}>{caption ?? ""}</div>
      </div>
      {/* tape */}
      <div style={{ position: "absolute", left: w / 2 - 50, top: -16, width: 110, height: 34, background: "rgba(235,225,190,0.78)", transform: "rotate(-4deg)" }} />
    </div>
  );
};

/** Newspaper clipping: aged paper, headline, photo, torn bottom edge. */
const Clipping: React.FC<{ dur: number; x: number; y: number; w: number; kicker?: string; head?: string; src?: string; ph?: number; pos?: string; rot?: number; raw?: boolean; delay?: number }> = ({ dur, x, y, w, kicker, head, src, ph = 300, pos = "center", rot = -2, raw, delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  const s = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 180 } });
  const o = interpolate(f + delay, [dur - 5, dur], [1, 0], clamp);
  if (f < 0) return null;
  const torn = "polygon(0 0,100% 0,100% 96%,94% 99%,88% 95.5%,81% 99.5%,74% 96%,66% 99%,58% 95.5%,50% 99.5%,42% 96%,34% 99%,26% 95.5%,18% 99.5%,10% 96%,4% 99%,0 96%)";
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, opacity: o, transform: `rotate(${rot}deg) scale(${0.8 + 0.2 * s})`, filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.4))" }}>
      <div style={{ background: NEWS, clipPath: torn, padding: raw ? "10px 10px 26px" : "18px 20px 34px" }}>
        {raw && src ? (
          <Img src={img(src)} style={{ width: "100%", display: "block", filter: "sepia(0.25) contrast(1.05)" }} />
        ) : (
          <>
            {kicker ? <div style={{ fontFamily: F_SERIF, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: "#555", borderBottom: "2px solid #333", paddingBottom: 6, marginBottom: 8 }}>{kicker}</div> : null}
            <div style={{ fontFamily: F_HEAD, fontWeight: 900, fontSize: 50, lineHeight: 1.02, color: INK, marginBottom: src ? 12 : 0 }}>{head}</div>
            {src ? (
              <div style={{ height: ph, overflow: "hidden" }}>
                <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "grayscale(0.85) contrast(1.1)" }} />
              </div>
            ) : null}
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ flex: 1 }}>
                  {[0, 1, 2].map((j) => (
                    <div key={j} style={{ height: 7, background: "rgba(0,0,0,0.22)", marginBottom: 6, width: j === 2 ? "70%" : "100%" }} />
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** Manila case-file card with typed rows and an optional red stamp. */
const CaseCard: React.FC<{ dur: number; x: number; y: number; w: number; title: string; rows: [string, string][]; stamp?: string; stampAt?: number; photo?: string; rot?: number; size?: number }> = ({ dur, x, y, w, title, rows, stamp, stampAt = 0.6, photo, rot = 1.5, size = 28 }) => {
  const { f, s, o } = usePop(dur);
  const st = spring({ frame: f - S(stampAt), fps: FPS, config: { damping: 10, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: o, transform: `rotate(${rot}deg) translateX(${(1 - s) * -120}px)` }}>
      <div style={{ position: "absolute", top: -30, left: 24, width: 170, height: 36, background: "#D7B77A", borderRadius: "10px 10px 0 0" }} />
      <div style={{ background: "#E2C58C", padding: "22px 22px 24px", boxShadow: SHADOW, borderRadius: "0 8px 8px 8px" }}>
        <div style={{ fontFamily: F_MONO, fontWeight: 700, fontSize: size * 0.82, letterSpacing: "0.08em", color: "#5A4420", borderBottom: "2px dashed #8A6A30", paddingBottom: 8, marginBottom: 10 }}>{title}</div>
        <div style={{ display: "flex", gap: 14 }}>
          {photo ? (
            <div style={{ width: 120, height: 150, flexShrink: 0, background: "#fff", padding: 6, boxShadow: "0 4px 10px rgba(0,0,0,0.25)" }}>
              {photo === "none" ? (
                <div style={{ width: "100%", height: "100%", background: "#d9d2c0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_MONO, fontSize: 16, color: "#7a705a", textAlign: "center" }}>фото{"\n"}немає</div>
              ) : (
                <Img src={img(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </div>
          ) : null}
          <div style={{ flex: 1 }}>
            {rows.map(([k, v], i) => (
              <div key={i} style={{ fontFamily: F_MONO, fontSize: size, lineHeight: 1.25, color: INK, marginBottom: 6 }}>
                {k ? <span style={{ fontWeight: 500, color: "#6B5530", fontSize: size * 0.72, display: "block" }}>{k}</span> : null}
                <span style={{ fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {stamp && f >= S(stampAt) ? (
        <div style={{ position: "absolute", right: 30, bottom: -26, border: `5px solid ${RED}`, color: RED, fontFamily: F_MONO, fontWeight: 700, fontSize: size * 1.15, padding: "4px 14px", transform: `rotate(-12deg) scale(${1.6 - 0.6 * st})`, opacity: Math.min(1, st * 1.2), background: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>{stamp}</div>
      ) : null}
    </div>
  );
};

/** Big red rubber stamp alone. */
const Stamp: React.FC<{ text: string; dur: number; x: number; y: number; size?: number; rot?: number }> = ({ text, dur, x, y, size = 54, rot = -10 }) => {
  const { s, o } = usePop(dur);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.7 - 0.7 * s})`, opacity: o * Math.min(1, s * 1.3), border: `6px solid ${RED}`, color: RED, fontFamily: F_MONO, fontWeight: 700, fontSize: size, padding: "6px 20px", letterSpacing: "0.05em", whiteSpace: "nowrap", background: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>{text}</div>
  );
};

/** Crime-scene tape across the lower frame. */
const Tape: React.FC<{ dur: number; y: number; rot: number; delay?: number }> = ({ dur, y, rot, delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  const p = interpolate(f, [0, 10], [0, 1], clamp);
  const o = interpolate(f + delay, [dur - 5, dur], [1, 0], clamp);
  const txt = "МІСЦЕ ЗЛОЧИНУ · НЕ ПЕРЕТИНАТИ · ";
  return (
    <div style={{ position: "absolute", left: -200, top: y, width: 1480, height: 74, background: "#F4C430", transform: `rotate(${rot}deg) translateX(${(1 - p) * -1500}px)`, opacity: o, boxShadow: "0 6px 14px rgba(0,0,0,0.35)", overflow: "hidden", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: F_MONO, fontWeight: 700, fontSize: 34, color: "#111", letterSpacing: "0.06em" }}>
      {txt.repeat(5)}
    </div>
  );
};

/** Small typed date/place stamp on the wall (top-left). */
const Dateline: React.FC<{ dur: number; lines: string[]; x?: number; y?: number }> = ({ dur, lines, x = 40, y = 360 }) => {
  const { f, o } = usePop(dur);
  const total = lines.join("\n");
  const n = Math.floor(interpolate(f, [0, 20], [0, total.length], clamp));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, background: "rgba(20,20,20,0.82)", color: "#fff", fontFamily: F_MONO, fontWeight: 700, fontSize: 30, lineHeight: 1.3, padding: "12px 18px", whiteSpace: "pre-line", borderLeft: `6px solid ${RED}` }}>
      {total.slice(0, n)}
    </div>
  );
};

/** Quote card on ruled notebook paper. */
const Quote: React.FC<{ text: string; dur: number; y?: number; rot?: number }> = ({ text, dur, y = 1130, rot = -2 }) => {
  const { s, o } = usePop(dur);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, width: 760, opacity: o, transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * s})`, background: `repeating-linear-gradient(${PAPER} 0 52px, #b9c7dd 52px 54px)`, padding: "26px 40px 30px 70px", boxShadow: SHADOW, borderLeft: `4px solid ${RED}` }}>
        <div style={{ fontFamily: F_HAND, fontWeight: 700, fontSize: 60, lineHeight: 0.9, color: "#1d2a55" }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

type Item = [number, number, React.ReactNode];
const L = (a: number, b: number, text: string, opts: { y?: number; size?: number; rot?: number; red?: string } = {}): Item => [a, b, <Label text={text} dur={S(b - a)} {...opts} />];
const P = (a: number, b: number, src: string, x: number, y: number, w: number, h: number, opts: { rot?: number; caption?: string; pos?: string; delay?: number } = {}): Item => [a, b, <Polaroid src={src} dur={S(b - a)} x={x} y={y} w={w} h={h} {...opts} />];

const ITEMS: Item[] = [
  // 0–4 HOOK
  L(0.0, 2.0, "найбільше тригернуло…", { size: 40 }),
  L(2.0, 2.6, "не вбивство", { red: "вбивство" }),
  L(2.6, 4.0, "а історія її мами", { size: 44 }),
  P(0.0, 2.1, "poster", 540, 1070, 350, 500, { rot: -2, pos: "50% 30%" }),
  P(2.1, 4.0, "patsy_tv", 540, 1090, 400, 460, { rot: 3, caption: "Петсі Рамзі", pos: "50% 20%" }),
  // 4–9.9 THE CASE
  [4.0, 9.9, <Dateline dur={S(5.9)} lines={["25.12.1996", "Боулдер, Колорадо"]} />],
  [4.0, 9.9, <Clipping dur={S(5.9)} x={540} y={1070} w={560} kicker="ВИПУСК НОВИН · ГРУДЕНЬ 1996" head="Трагедія в Боулдері" src="nbc" ph={260} rot={-2} />],
  [7.6, 9.9, <Tape dur={S(2.3)} y={1520} rot={-6} />],
  // 9.9–13.6 25 YEARS EARLIER
  L(9.9, 13.6, "насправді — на 25 років раніше", { size: 38 }),
  [10.2, 13.6, <Stamp text="1971" dur={S(3.4)} x={540} y={1300} size={120} rot={-6} />],
  // 13.6–22.8 NEDRA
  [13.6, 22.8, <CaseCard dur={S(9.2)} x={170} y={1090} w={740} title="ФІГУРАНТКА №1 · БАБУСЯ" photo="patsy_grief" rows={[["ім'я", "Недра Пог"], ["звідки", "містечко, Західна Вірджинія"], ["мета", "доньки житимуть краще за неї"]]} rot={1} size={30} />],
  L(13.6, 16.2, "бабуся — Недра Пог"),
  L(16.2, 22.8, "«мої доньки житимуть краще»", { size: 38 }),
  // 22.8–29.9 TOOL = PAGEANTS
  L(22.8, 26.1, "інструмент: конкурси краси", { red: "конкурси краси" }),
  [22.8, 26.1, <Clipping dur={S(3.3)} x={540} y={1090} w={520} raw src="clip_1977" rot={2} />],
  L(26.1, 29.9, "гарна > самореалізована", { size: 44, red: "гарна" }),
  [26.1, 29.9, <Polaroid src="patsy_crown" dur={S(3.8)} x={540} y={1090} w={380} h={440} rot={-3} caption="цінність = вигляд" pos="50% 25%" />],
  // 29.9–32.9 TWO DAUGHTERS
  [29.9, 32.9, <CaseCard dur={S(3.0)} x={150} y={1090} w={780} title="ТИТУЛИ СЕСТЕР ПОГ" rows={[["Петсі", "Міс Західна Вірджинія · 1977"], ["Пем", "Міс Західна Вірджинія · 1980"]]} rot={-1} size={32} />],
  L(29.9, 32.9, "двоє доньок — двоє титулів", { size: 38 }),
  // 32.9–41.5 PATSY'S PATH
  L(32.9, 35.9, "старша — Петсі", { size: 44 }),
  P(32.9, 41.5, "patsy_miss_wv", 540, 1090, 380, 470, { rot: 2, caption: "Міс Західна Вірджинія", pos: "50% 15%" }),
  [35.9, 41.5, <Dateline dur={S(5.6)} lines={["15 — перший конкурс", "20 — корона штату", "далі — «Міс Америка»"]} y={360} />],
  L(35.9, 39.0, "15 → 20 → корона штату", { size: 40 }),
  L(39.0, 41.5, "камери · слава · сцена", { size: 40 }),
  // 41.5–47.1 NO MISS AMERICA
  L(41.5, 43.2, "корону «Міс Америка» не взяла", { size: 38 }),
  [41.5, 47.1, <Clipping dur={S(5.6)} x={540} y={1090} w={560} raw src="clip_1977" rot={-2} />],
  [43.0, 47.1, <Stamp text="НЕ ПЕРЕМОГЛА" dur={S(4.1)} x={560} y={1320} size={56} rot={-12} />],
  L(43.2, 44.7, "хто засмутився найбільше?", { size: 38 }),
  L(44.7, 45.7, "не вона…", { size: 42 }),
  L(45.7, 47.1, "а її мати", { size: 46, red: "мати" }),
  // 47.1–54.2 DIPLOMA
  L(47.1, 49.6, "університет · журналістика · диплом", { size: 34 }),
  [47.1, 54.2, <CaseCard dur={S(7.1)} x={160} y={1090} w={760} title="ОСВІТА" rows={[["заклад", "Університет Західної Вірджинії"], ["фах", "журналістика"], ["диплом", "1978"], ["за фахом", "0 днів"]]} stamp="НА ПОЛИЦІ" stampAt={3.0} rot={1} size={30} />],
  L(49.6, 52.1, "диплом лишився на полиці"),
  L(52.1, 54.2, "жодного дня за фахом", { red: "жодного дня" }),
  // 54.2–58.8 MARRIAGE
  L(54.2, 58.8, "23 роки · заміж за бізнесмена", { size: 38 }),
  P(54.2, 58.8, "wedding", 540, 1090, 480, 410, { rot: -2, caption: "весілля · 1980" }),
  // 58.8–70.3 PERFECT FAMILY
  L(58.8, 61.0, "новий проєкт:", { size: 44 }),
  L(61.0, 64.2, "не кар'єра, а ідеальна родина", { size: 38, red: "ідеальна родина" }),
  P(58.8, 70.3, "family1", 360, 1100, 340, 370, { rot: -5, caption: "ідеальна родина" }),
  P(60.5, 70.3, "family2", 730, 1150, 340, 340, { rot: 4, delay: S(0) }),
  L(64.2, 70.3, "з тією самою старанністю, як мама — до конкурсів", { size: 32 }),
  // 70.3–79.8 NO STAGE
  L(70.3, 75.3, "цінна, бо гарна на сцені", { size: 40 }),
  P(70.3, 79.8, "patsy_baby", 390, 1110, 360, 420, { rot: -3, caption: "кухня · діти · дім" }),
  [74.3, 79.8, <Stamp text="БЕЗ СЦЕНИ" dur={S(5.5)} x={590} y={1470} size={46} rot={-8} />],
  L(75.3, 79.8, "кухня · справи · двоє дітей", { size: 38 }),
  // 79.8–89.5 DAUGHTER ON STAGE
  L(79.8, 83.7, "донька — на тій самій сцені", { size: 38 }),
  [79.8, 83.7, <Dateline dur={S(3.9)} lines={["за місяць", "до 5-річчя"]} y={380} />],
  P(79.8, 89.5, "jb_pageant", 540, 1100, 520, 300, { rot: 2, pos: "50% 30%" }),
  L(83.7, 85.5, "дорослі костюми", { size: 42 }),
  L(85.5, 86.6, "доросла зачіска", { size: 42 }),
  L(86.6, 89.5, "дорослий макіяж · щільний графік", { size: 36 }),
  P(85.0, 89.5, "jb_crown", 250, 1380, 220, 250, { rot: -8 }),
  P(86.2, 89.5, "jb_gloves", 840, 1390, 240, 210, { rot: 7 }),
  // 89.5–92.7 QUOTE
  [89.5, 92.7, <Quote text="«Якщо сцени немає в мене — вона буде в моєї доньки»" dur={S(3.2)} y={1110} />],
  // 92.7–97.3 MOMAGER
  [92.7, 97.3, <CaseCard dur={S(4.6)} x={160} y={1090} w={760} title="ДІАГНОЗ" rows={[["", "мамаджерка"], ["як Кріс Дженнер", "тільки на 30 років раніше"], ["контракт", "немає"]]} photo="patsy_daughter" rot={-1} size={30} />],
  L(92.7, 97.3, "одна з перших мамаджерок", { size: 40 }),
  // 97.3–106.7 NOT A BAD MOTHER
  L(97.3, 98.9, "не погана мама", { size: 44 }),
  L(98.9, 104.1, "нереалізована мама · нещаслива жінка", { size: 34, red: "нереалізована" }),
  P(97.3, 106.7, "patsy_sad", 540, 1100, 460, 380, { rot: -2, pos: "50% 30%" }),
  L(104.1, 106.7, "робила єдине, чого її навчили", { size: 36 }),
  // 106.7–117.9 LIVING SOMEONE ELSE'S LIFE
  L(106.7, 111.0, "не проживаєш своє — проживаєш чуже", { size: 34, red: "чуже" }),
  P(106.7, 115.3, "patsy_netflix", 540, 1100, 380, 470, { rot: 2, pos: "50% 30%" }),
  L(111.0, 115.3, "ведеш до цього свою дитину", { size: 38 }),
  [115.3, 117.9, <Quote text="«Я більше не виступаю. Виступатимеш ти»" dur={S(2.6)} y={1130} rot={1.5} />],
  // 117.9– EXPERT PART (no archive, only labels and cards)
  L(117.9, 120.8, "як кар'єрна порадниця", { size: 40 }),
  L(120.8, 124.3, "професія, яку не обирав", { size: 40, red: "не обирав" }),
  L(124.3, 128.9, "чия це була ідея?", { size: 46 }),
  [126.4, 133.5, <CaseCard dur={S(7.1)} x={160} y={1100} w={760} title="СПРАВА: ЧУЖИЙ ВИБІР" rows={[["ідея", "мами або тата"], ["мотив", "«престижно»"], ["або", "самі колись хотіли"]]} stamp="НЕ МІЙ ВИБІР" stampAt={4.6} rot={1} size={30} />],
  L(128.9, 133.5, "«престижно» · «самі хотіли»", { size: 38 }),
  L(133.5, 139.3, "у 17 майже ніхто не сперечається з батьками", { size: 32 }),
  L(139.3, 144.8, "і майже ніхто не чує свого поклику", { size: 34 }),
  L(144.8, 147.1, "і це нормально", { size: 44 }),
  L(147.1, 152.8, "ненормально — все життя з чужим вибором", { size: 34, red: "ненормально" }),
  [147.6, 152.8, <Stamp text="ЧУЖИЙ ВИБІР" dur={S(5.2)} x={540} y={1250} size={62} rot={-8} />],
  L(152.8, 155.9, "змінити можна в будь-якому віці", { size: 36 }),
  [155.9, 161.8, <CaseCard dur={S(5.9)} x={160} y={1110} w={760} title="ВИСНОВОК" rows={[["", "пізно не буває"], ["", "буває страшно"]]} stamp="СПРАВУ ВІДКРИТО" stampAt={1.4} rot={-1} size={44} />],
];

export const PatsyReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("patsy-src.mov")} style={{ width: "100%", height: "100%" }} />
    {ITEMS.map(([a, b, node], k) => (
      <Sequence key={k} from={S(a)} durationInFrames={Math.max(1, S(b) - S(a))}>
        {node}
      </Sequence>
    ))}
  </AbsoluteFill>
);
