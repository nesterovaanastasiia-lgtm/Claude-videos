import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ACCENT, GOLD, GREEN, INK, PAPER, SANS, SCRIPT } from "../jb/ui";

export const BkCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#EFE7D8" }}>
    <AbsoluteFill style={{ top: 330 }}>
      <Img src={staticFile("bk/cover-frame.png")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    </AbsoluteFill>
    {/* blend the shifted photo into an ivory sky */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #EFE7D8 0%, #EFE7D8 17%, rgba(239,231,216,0.85) 24%, rgba(239,231,216,0) 36%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 72%, rgba(24,18,12,0.35) 100%)" }} />

    <div style={{ position: "absolute", top: 230, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          padding: "14px 44px",
          borderRadius: 999,
          background: GREEN,
          border: `2.5px solid ${GOLD}`,
          color: PAPER,
          fontFamily: SCRIPT,
          fontWeight: 700,
          fontSize: 54,
          letterSpacing: 3,
          textTransform: "uppercase",
          boxShadow: "0 14px 34px rgba(20,28,22,0.3)",
        }}
      >
        3 книжки
      </div>
      <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 700, fontSize: 60, lineHeight: 1.16, color: INK, textAlign: "center", letterSpacing: -1 }}>
        Співбесіда пройшла добре,
        <br />
        але вам відмовили.
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: SCRIPT,
          fontWeight: 800,
          fontSize: 132,
          lineHeight: 1,
          color: ACCENT,
          letterSpacing: -3,
          textShadow: "0 0 24px rgba(239,231,216,0.9)",
        }}
      >
        Чому?
      </div>
      <div style={{ marginTop: 18, height: 5, width: 200, borderRadius: 3, background: GOLD }} />
    </div>

  </AbsoluteFill>
);
