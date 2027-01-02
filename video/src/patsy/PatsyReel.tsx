import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

/**
 * «Петсі Рамзі» — true-crime styled overlay on her own cut (natural colours, no grain).
 * Documentary look: lower-third captions, framed photos and series stills, newspaper clippings, dark dossier panels.
 * Face sits at y≈300–930 (x≈380–950): labels go at y≈1000, photos in 1080–1600, small case cards on the wall at left.
 */
const FPS = 30;
const S = (s: number) => Math.round(s * FPS);
export const PATSY_DURATION = S(161.8);

const F_MONO = "PtMono";
const F_HEAD = "PtHead";
const F_SERIF = "PtSerif";
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) {
  loadFont({ family: F_MONO, url: staticFile(`patsy/fonts/IBMPlexMono_wght_500-${sub}.woff2`), weight: "500" });
  loadFont({ family: F_MONO, url: staticFile(`patsy/fonts/IBMPlexMono_wght_700-${sub}.woff2`), weight: "700" });
  loadFont({ family: F_SERIF, url: staticFile(`patsy/fonts/PTSerif_wght_700-${sub}.woff2`), weight: "700" });
}
for (const sub of ["cyrillic", "latin"]) loadFont({ family: F_HEAD, url: staticFile(`patsy/fonts/PlayfairDisplay_wght_900-${sub}.woff2`), weight: "900" });

const RED = "#B3121B";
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

const RED_L = "#FF4B4B";
const PANEL = "rgba(12,12,14,0.84)";

/** Documentary lower-third caption: dark bar, white serif, red rule on the left, wipes in. */
const Label: React.FC<{ text: string; dur: number; y?: number; size?: number; rot?: number; red?: string }> = ({ text, dur, y = 985, size = 40, red }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 8], [0, 100], clamp);
  const o = interpolate(f, [dur - 4, dur], [1, 0], clamp);
  const parts = (() => {
    if (!red) return text;
    const i = text.indexOf(red);
    if (i < 0) return text;
    return (
      <>
        {text.slice(0, i)}
        <span style={{ color: RED_L }}>{text.slice(i, i + red.length)}</span>
        {text.slice(i + red.length)}
      </>
    );
  })();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, maxWidth: 940, opacity: o, clipPath: `inset(0 ${100 - w}% 0 0)` }}>
        <div style={{ background: PANEL, color: "#fff", fontFamily: F_SERIF, fontWeight: 700, fontSize: size, lineHeight: 1.2, padding: "12px 26px 14px 30px", borderLeft: `6px solid ${RED}`, textAlign: "left", whiteSpace: "pre-line" }}>{parts}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Clean documentary photo frame: thin white border, small kicker tag, slow push-in. */
const Frame: React.FC<{ src: string; dur: number; x: number; y: number; w: number; h: number; rot?: number; kicker?: string; pos?: string; bw?: boolean }> = ({ src, dur, x, y, w, h, rot = 0, kicker, pos = "center", bw }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 7], [0, 1], clamp);
  const o = interpolate(f, [dur - 5, dur], [1, 0], clamp);
  const zoom = interpolate(f, [0, dur], [1.0, 1.07], clamp);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, opacity: Math.min(a, o), transform: `translateY(${(1 - a) * 24}px) rotate(${rot}deg) scale(${1.03 - 0.03 * a})` }}>
      <div style={{ background: "#F7F5F0", padding: 7, boxShadow: SHADOW }}>
        <div style={{ width: w, height: h, overflow: "hidden", background: "#111" }}>
          <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom})`, filter: bw ? "grayscale(1) contrast(1.05)" : undefined }} />
        </div>
      </div>
      {kicker ? (
        <div style={{ position: "absolute", left: 7, top: -20, background: RED, color: "#fff", fontFamily: F_MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.1em", padding: "5px 12px" }}>{kicker}</div>
      ) : null}
    </div>
  );
};

/** Dark dossier panel with typed rows and optional photo. */
const Dossier: React.FC<{ dur: number; y: number; title: string; rows: [string, string][]; photo?: string; size?: number; w?: number }> = ({ dur, y, title, rows, photo, size = 30, w = 780 }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 8], [0, 1], clamp);
  const o = interpolate(f, [dur - 5, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, width: w, opacity: Math.min(a, o), transform: `translateY(${(1 - a) * 30}px)`, background: PANEL, borderTop: `5px solid ${RED}`, padding: "20px 26px 22px", boxShadow: SHADOW }}>
        <div style={{ fontFamily: F_MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.18em", color: "rgba(255,255,255,0.6)", marginBottom: 14 }}>{title}</div>
        <div style={{ display: "flex", gap: 20 }}>
          {photo ? (
            <div style={{ width: 150, height: 190, flexShrink: 0, border: "4px solid #F7F5F0", overflow: "hidden" }}>
              <Img src={img(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ) : null}
          <div style={{ flex: 1 }}>
            {rows.map(([k, v], i) => {
              const ri = interpolate(f, [6 + i * 6, 14 + i * 6], [0, 1], clamp);
              return (
                <div key={i} style={{ marginBottom: 10, opacity: ri }}>
                  {k ? <div style={{ fontFamily: F_MONO, fontWeight: 500, fontSize: size * 0.62, letterSpacing: "0.12em", color: "rgba(255,255,255,0.55)" }}>{k.toUpperCase()}</div> : null}
                  <div style={{ fontFamily: F_SERIF, fontWeight: 700, fontSize: size, lineHeight: 1.18, color: "#fff" }}>{v}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Red-bordered stamp on white. */
const Stamp: React.FC<{ text: string; dur: number; x: number; y: number; size?: number; rot?: number }> = ({ text, dur, x, y, size = 54, rot = -10 }) => {
  const { s, o } = usePop(dur);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.5 - 0.5 * s})`, opacity: o * Math.min(1, s * 1.3), border: `5px solid ${RED}`, color: RED, fontFamily: F_MONO, fontWeight: 700, fontSize: size, padding: "6px 20px", letterSpacing: "0.05em", whiteSpace: "nowrap", background: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>{text}</div>
  );
};

/** Small typed date/place block on the wall (top-left). */
const Dateline: React.FC<{ dur: number; lines: string[]; x?: number; y?: number }> = ({ dur, lines, x = 40, y = 360 }) => {
  const { f, o } = usePop(dur);
  const total = lines.join("\n");
  const n = Math.floor(interpolate(f, [0, 20], [0, total.length], clamp));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, background: PANEL, color: "#fff", fontFamily: F_MONO, fontWeight: 700, fontSize: 30, lineHeight: 1.3, padding: "12px 18px", whiteSpace: "pre-line", borderLeft: `6px solid ${RED}` }}>
      {total.slice(0, n)}
    </div>
  );
};

/** Big year title. */
const Year: React.FC<{ dur: number; year: string; kicker: string; y?: number }> = ({ dur, year, kicker, y = 1120 }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], clamp);
  const o = interpolate(f, [dur - 5, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, opacity: Math.min(a, o), textAlign: "center", background: PANEL, padding: "18px 60px 10px", borderTop: `5px solid ${RED}` }}>
        <div style={{ fontFamily: F_MONO, fontWeight: 700, fontSize: 26, letterSpacing: "0.3em", color: "rgba(255,255,255,0.7)" }}>{kicker}</div>
        <div style={{ fontFamily: F_HEAD, fontWeight: 900, fontSize: 190, lineHeight: 1, color: "#fff", letterSpacing: `${0.02 + (1 - a) * 0.1}em` }}>{year}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Quote on a dark panel, serif, red quote mark. */
const Quote: React.FC<{ text: string; dur: number; y?: number; who?: string }> = ({ text, dur, y = 1130, who }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 8], [0, 1], clamp);
  const o = interpolate(f, [dur - 5, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, width: 820, opacity: Math.min(a, o), transform: `translateY(${(1 - a) * 20}px)`, background: PANEL, padding: "30px 40px 30px 110px", boxShadow: SHADOW }}>
        <div style={{ position: "absolute", left: 28, top: 4, fontFamily: F_HEAD, fontWeight: 900, fontSize: 160, color: RED, lineHeight: 1 }}>“</div>
        <div style={{ fontFamily: F_SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 50, lineHeight: 1.15, color: "#fff", whiteSpace: "pre-line" }}>{text}</div>
        {who ? <div style={{ fontFamily: F_MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: "rgba(255,255,255,0.6)", marginTop: 14 }}>{who}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

type Item = [number, number, React.ReactNode];
const L = (a: number, b: number, text: string, opts: { y?: number; size?: number; red?: string } = {}): Item => [a, b, <Label text={text} dur={S(b - a)} {...opts} />];
const P = (a: number, b: number, src: string, opts: { x?: number; y?: number; w?: number; h?: number; rot?: number; kicker?: string; pos?: string; bw?: boolean } = {}): Item => {
  const { x = 540, y = 1090, w = 620, h = 400, ...rest } = opts;
  return [a, b, <Frame src={src} dur={S(b - a)} x={x} y={y} w={w} h={h} {...rest} />];
};
const SER = "КАДР ІЗ СЕРІАЛУ";
const ARX = "АРХІВ";
// portrait frame preset
const PT = { w: 400, h: 500 };

const ITEMS: Item[] = [
  // 0–4 HOOK
  L(0.0, 2.0, "найбільше тригернуло…", { size: 40 }),
  L(2.0, 2.6, "не вбивство", { red: "вбивство" }),
  L(2.6, 4.0, "а історія її мами", { size: 44 }),
  P(0.0, 2.1, "poster", { w: 360, h: 520, pos: "50% 30%" }),
  P(2.1, 4.0, "patsy_tv", { ...PT, pos: "50% 20%", kicker: "ПЕТСІ РАМЗІ" }),
  // 4–9.9 THE CASE
  [4.0, 9.9, <Dateline dur={S(5.9)} lines={["25.12.1996", "Боулдер, Колорадо"]} />],
  P(4.0, 6.6, "u_house", { w: 640, h: 380, kicker: "БУДИНОК РАМЗІ" }),
  [6.6, 9.9, <Clipping dur={S(3.3)} x={540} y={1070} w={560} kicker="ВИПУСК НОВИН · ГРУДЕНЬ 1996" head="Трагедія в Боулдері" src="nbc" ph={260} rot={-1.5} />],
  // 9.9–13.6 25 YEARS EARLIER
  L(9.9, 13.6, "насправді — на 25 років раніше", { size: 38 }),
  [10.2, 13.6, <Year dur={S(3.4)} year="1971" kicker="25 РОКІВ ДО ТОГО" />],
  // 13.6–22.8 NEDRA
  [13.6, 18.6, <Dossier dur={S(5.0)} y={1090} title="НЕДРА ПОГ · МАМА ПЕТСІ" photo="patsy_grief" rows={[["звідки", "містечко, Західна Вірджинія"], ["мета", "доньки житимуть краще за неї"]]} />],
  L(13.6, 16.2, "бабуся — Недра Пог"),
  L(16.2, 22.8, "«мої доньки житимуть краще»", { size: 38 }),
  P(19.0, 22.8, "patsy_grief", { w: 640, h: 427, kicker: "НЕДРА · " + SER }),
  // 22.8–29.9 TOOL = PAGEANTS
  L(22.8, 26.1, "інструмент — конкурси краси", { red: "конкурси краси" }),
  P(22.8, 26.1, "patsy_crown", { ...PT, pos: "50% 25%", kicker: ARX }),
  L(26.1, 29.9, "гарна > самореалізована", { size: 44, red: "гарна" }),
  P(26.4, 29.6, "patsy_close", { w: 380, h: 520, pos: "50% 35%" }),
  // 29.9–32.9 TWO DAUGHTERS
  [29.9, 32.9, <Dossier dur={S(3.0)} y={1090} title="ТИТУЛИ СЕСТЕР ПОГ" rows={[["Петсі", "Міс Західна Вірджинія · 1977"], ["Пем", "Міс Західна Вірджинія · 1980"]]} size={32} />],
  L(29.9, 32.9, "двоє доньок — двоє титулів", { size: 38 }),
  // 32.9–41.5 PATSY'S PATH
  L(32.9, 35.9, "старша — Петсі", { size: 44 }),
  P(32.9, 36.4, "patsy_miss_wv", { ...PT, pos: "50% 15%", kicker: "1977" }),
  [35.9, 41.5, <Dateline dur={S(5.6)} lines={["15 — перший конкурс", "20 — корона штату", "далі — «Міс Америка»"]} y={360} />],
  L(35.9, 39.0, "15 → 20 → корона штату", { size: 40 }),
  L(39.0, 41.5, "камери · слава · сцена", { size: 40 }),
  P(39.0, 41.5, "u_press3", { w: 620, h: 350, kicker: SER }),
  // 41.5–47.1 NO MISS AMERICA
  L(41.5, 43.2, "корону «Міс Америка» не взяла", { size: 38 }),
  [41.5, 45.7, <Clipping dur={S(4.2)} x={540} y={1090} w={560} raw src="clip_1977" rot={-1.5} />],
  [42.6, 45.7, <Stamp text="НЕ ПЕРЕМОГЛА" dur={S(3.1)} x={560} y={1320} size={54} rot={-10} />],
  L(43.2, 44.7, "хто засмутився найбільше?", { size: 38 }),
  L(44.7, 45.7, "не вона…", { size: 42 }),
  L(45.7, 47.1, "а її мати", { size: 46, red: "мати" }),
  P(45.7, 47.1, "patsy_grief", { w: 600, h: 400 }),
  // 47.1–54.2 DIPLOMA
  L(47.1, 49.6, "університет · журналістика · диплом", { size: 34 }),
  [47.1, 51.0, <Dossier dur={S(3.9)} y={1090} title="ОСВІТА" rows={[["заклад", "Університет Західної Вірджинії"], ["фах", "журналістика · 1978"], ["робота за фахом", "0 днів"]]} />],
  L(49.6, 52.1, "диплом лишився на полиці"),
  L(52.1, 54.2, "жодного дня за фахом", { red: "жодного дня" }),
  // 54.2–58.8 MARRIAGE
  L(54.2, 58.8, "23 роки · заміж за бізнесмена", { size: 38 }),
  P(54.2, 56.7, "wedding", { w: 520, h: 444, kicker: "1980" }),
  P(56.7, 58.8, "s_john", { w: 640, h: 360, kicker: "ДЖОН · " + SER }),
  // 58.8–70.3 PERFECT FAMILY
  L(58.8, 61.0, "новий проєкт:", { size: 44 }),
  P(58.8, 61.8, "family1", { w: 480, h: 492, kicker: ARX }),
  L(61.0, 64.2, "не кар'єра, а ідеальна родина", { size: 38, red: "ідеальна родина" }),
  P(61.8, 64.6, "u_wall", { w: 660, h: 314, kicker: SER }),
  L(64.2, 70.3, "з тією самою старанністю, як мама — до конкурсів", { size: 32 }),
  P(64.8, 67.4, "u_xmas", { w: 640, h: 360, pos: "40% 50%", kicker: SER }),
  P(67.4, 70.3, "u_sofa", { w: 660, h: 371, kicker: SER }),
  // 70.3–79.8 NO STAGE
  L(70.3, 75.3, "цінна, бо гарна на сцені", { size: 40 }),
  P(70.3, 75.3, "patsy_baby", { x: 470, w: 380, h: 540 }),
  [72.0, 75.3, <Stamp text="БЕЗ СЦЕНИ" dur={S(3.3)} x={610} y={1500} size={46} rot={-8} />],
  L(75.3, 79.8, "кухня · справи · двоє дітей", { size: 38 }),
  P(75.6, 79.8, "patsy_daughter", { w: 400, h: 522, kicker: ARX }),
  // 79.8–89.5 DAUGHTER ON STAGE
  L(79.8, 83.7, "донька — на тій самій сцені", { size: 38 }),
  [79.8, 83.7, <Dateline dur={S(3.9)} lines={["за місяць", "до 5-річчя"]} y={380} />],
  P(79.8, 83.7, "jb_pageant", { w: 640, h: 362, pos: "50% 30%", kicker: ARX }),
  L(83.7, 85.5, "дорослі костюми", { size: 42 }),
  P(83.7, 85.5, "jb_portrait", { w: 380, h: 520, pos: "50% 30%" }),
  L(85.5, 86.6, "доросла зачіска", { size: 42 }),
  P(85.5, 87.2, "jb_crown", { w: 340, h: 500, pos: "50% 30%" }),
  L(86.6, 89.5, "дорослий макіяж · щільний графік", { size: 36 }),
  P(87.2, 89.5, "jb_gloves", { w: 620, h: 414 }),
  // 89.5–92.7 QUOTE
  [89.5, 92.7, <Quote text="Якщо сцени немає в мене — вона буде в моєї доньки" dur={S(3.2)} y={1110} />],
  // 92.7–97.3 MOMAGER
  [92.7, 97.3, <Dossier dur={S(4.6)} y={1090} title="ДІАГНОЗ" photo="patsy_tv" rows={[["", "мамаджерка"], ["як Кріс Дженнер", "тільки на 30 років раніше"]]} />],
  L(92.7, 97.3, "одна з перших мамаджерок", { size: 40 }),
  // 97.3–106.7 NOT A BAD MOTHER
  L(97.3, 98.9, "не погана мама", { size: 44 }),
  P(97.3, 100.6, "patsy_sad", { w: 600, h: 450, pos: "50% 30%", kicker: ARX }),
  L(98.9, 104.1, "нереалізована мама · нещаслива жінка", { size: 34, red: "нереалізована" }),
  P(100.8, 104.1, "s_grief_red", { w: 600, h: 450, pos: "60% 30%", kicker: SER }),
  L(104.1, 106.7, "робила єдине, чого її навчили", { size: 36 }),
  P(104.3, 106.7, "series", { w: 640, h: 359 }),
  // 106.7–117.9 LIVING SOMEONE ELSE'S LIFE
  L(106.7, 111.0, "не проживаєш своє — проживаєш чуже", { size: 34, red: "чуже" }),
  P(106.7, 110.6, "patsy_netflix", { w: 380, h: 560, pos: "50% 30%", kicker: SER }),
  L(111.0, 115.3, "ведеш до цього свою дитину", { size: 38 }),
  P(111.0, 115.1, "s_grief_dark", { w: 640, h: 360, pos: "70% 50%" }),
  [115.3, 117.9, <Quote text="Я більше не виступаю. Виступатимеш ти" dur={S(2.6)} y={1130} />],
  // 117.9– EXPERT PART
  L(117.9, 120.8, "як кар'єрна порадниця", { size: 40 }),
  L(120.8, 124.3, "професія, яку не обирав", { size: 40, red: "не обирав" }),
  L(124.3, 128.9, "чия це була ідея?", { size: 46 }),
  P(124.5, 126.4, "u_point", { w: 640, h: 360, pos: "50% 40%", kicker: SER }),
  [126.4, 133.5, <Dossier dur={S(7.1)} y={1100} title="ЧУЖИЙ ВИБІР" rows={[["ідея", "мами або тата"], ["мотив", "«престижно»"], ["або", "самі колись хотіли"]]} />],
  L(128.9, 133.5, "«престижно» · «самі хотіли»", { size: 38 }),
  L(133.5, 139.3, "у 17 майже ніхто не сперечається з батьками", { size: 32 }),
  L(139.3, 144.8, "і майже ніхто не чує свого поклику", { size: 34 }),
  L(144.8, 147.1, "і це нормально", { size: 44 }),
  L(147.1, 152.8, "ненормально — все життя з чужим вибором", { size: 34, red: "ненормально" }),
  P(147.6, 152.6, "u_press2", { w: 640, h: 359, kicker: SER }),
  L(152.8, 155.9, "змінити можна в будь-якому віці", { size: 36 }),
  [155.9, 161.8, <Quote text={"Пізно не буває.\nБуває страшно."} dur={S(5.9)} y={1120} />],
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
