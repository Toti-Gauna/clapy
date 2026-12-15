/**
 * Reference images for the docs (rendered by `npm run docs -- --art` into docs/media).
 * They are not catalog elements: they draw the system itself (palettes, formats, type, curves).
 */
import { AbsoluteFill } from "remotion";
import { FONT } from "../system/fonts";
import { alpha, getPalette, PALETTE_IDS, PALETTES, type PaletteId } from "../system/palettes";
import { PRESET_IDS, PRESETS } from "../system/presets";
import { EASE } from "../system/timing";

const BRAND = getPalette("amarillo-negro");

// -------------------------------------------------------------------------------------------
// Palettes

function PaletteCard({ id }: { id: PaletteId }) {
  const p = PALETTES[id];
  const swatches = p.kind === "duo" ? [p.paper, p.ink] : [p.paper, p.ink, ...p.accents];
  return (
    <div
      style={{
        width: 430,
        height: 250,
        background: p.paper,
        borderRadius: 22,
        padding: 26,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        outline: `2px solid ${alpha("#FFFFFF", 0.08)}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 86, lineHeight: 0.9, color: p.ink }}>Aa</div>
        <div
          style={{
            fontFamily: FONT.mono,
            fontWeight: 700,
            fontSize: 17,
            color: p.kind === "duo" ? p.paper : p.ink,
            background: p.kind === "duo" ? p.ink : "transparent",
            border: p.kind === "duo" ? "none" : `2px solid ${p.ink}`,
            padding: "5px 12px",
            borderRadius: 999,
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          {p.kind === "duo" ? "dúo" : "multi"}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {swatches.map((c, i) => (
          <div
            key={i}
            style={{ width: 34, height: 34, borderRadius: 999, background: c, outline: `2px solid ${alpha(p.ink, 0.35)}` }}
          />
        ))}
      </div>
      <div style={{ fontFamily: FONT.mono, color: p.ink, display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontWeight: 700, fontSize: 24 }}>{id}</span>
        <span style={{ opacity: 0.7, fontSize: 18 }}>
          {p.kind === "duo" ? `${p.paper} · ${p.ink}` : `${p.paper} · ${p.ink} · ${p.accents.length} acentos`}
        </span>
      </div>
    </div>
  );
}

export function DocPalettes() {
  return (
    <AbsoluteFill style={{ background: "#141414", padding: 64, boxSizing: "border-box", gap: 36 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 64, color: BRAND.ink }}>Paletas</div>
        <div style={{ fontFamily: FONT.mono, fontSize: 26, color: alpha("#F4F1EA", 0.7) }}>
          {PALETTE_IDS.length} · fondo (paper) + figura (ink) + acentos
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
        {PALETTE_IDS.map((id) => (
          <PaletteCard key={id} id={id} />
        ))}
      </div>
    </AbsoluteFill>
  );
}

// -------------------------------------------------------------------------------------------
// Formats and safe areas

const SHAPES: Array<{ ratio: string; w: number; h: number }> = [
  { ratio: "21:9", w: 2560, h: 1080 },
  { ratio: "16:9", w: 1920, h: 1080 },
  { ratio: "4:3", w: 1440, h: 1080 },
  { ratio: "1:1", w: 1080, h: 1080 },
  { ratio: "4:5", w: 1080, h: 1350 },
  { ratio: "2:3", w: 1000, h: 1500 },
  { ratio: "9:16", w: 1080, h: 1920 },
];

function ShapeCard({ ratio, w, h, height }: { ratio: string; w: number; h: number; height: number }) {
  const presets = PRESET_IDS.filter((id) => PRESETS[id].ratio === ratio);
  const safe = PRESETS[presets[0]].safe;
  const width = Math.round((height * w) / h);
  const ink = BRAND.ink;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: width }}>
      <div style={{ position: "relative", width, height, border: `3px solid ${ink}`, borderRadius: 10, boxSizing: "border-box" }}>
        <div
          style={{
            position: "absolute",
            left: `${safe.left * 100}%`,
            right: `${safe.right * 100}%`,
            top: `${safe.top * 100}%`,
            bottom: `${safe.bottom * 100}%`,
            border: `2px dashed ${alpha(ink, 0.8)}`,
            background: alpha(ink, 0.1),
            borderRadius: 4,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT.condensed,
            fontSize: Math.min(110, height * 0.32, width * 0.42),
            color: ink,
          }}
        >
          {ratio}
        </div>
      </div>
      <div style={{ fontFamily: FONT.mono, fontSize: 19, color: alpha("#F4F1EA", 0.85), lineHeight: 1.45, whiteSpace: "nowrap" }}>
        {presets.map((id) => (
          <div key={id}>
            <span style={{ color: ink, fontWeight: 700 }}>{id}</span> {PRESETS[id].width}×{PRESETS[id].height}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DocPresets() {
  const H = 300;
  return (
    <AbsoluteFill style={{ background: BRAND.paper, padding: 64, boxSizing: "border-box", gap: 40 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 60, color: BRAND.ink }}>Formatos</div>
        <div style={{ fontFamily: FONT.mono, fontSize: 24, color: alpha("#F4F1EA", 0.7) }}>
          12 presets · la zona punteada es el área segura
        </div>
      </div>
      <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
        {SHAPES.slice(0, 3).map((s) => (
          <ShapeCard key={s.ratio} {...s} height={H} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
        {SHAPES.slice(3).map((s) => (
          <ShapeCard key={s.ratio} {...s} height={H} />
        ))}
      </div>
    </AbsoluteFill>
  );
}

// -------------------------------------------------------------------------------------------
// Type

const TYPE_ROWS: Array<{ family: string; role: string; weights: number[]; sample: string; size: number; upper?: boolean }> = [
  { family: FONT.display, role: "display · nombres, logos y títulos", weights: [500, 700, 800], sample: "Clapy", size: 120 },
  { family: FONT.condensed, role: "condensed · impacto, afiches", weights: [400], sample: "IMPACTO TOTAL", size: 150, upper: true },
  { family: FONT.ui, role: "ui · avisos, carteles, interfaz", weights: [400, 600, 800], sample: "Interfaz clara", size: 64 },
  { family: FONT.mono, role: "mono · código, terminal, etiquetas", weights: [400, 700], sample: "npm run docs", size: 64 },
];

export function DocType() {
  const p = getPalette("crema-tinta");
  return (
    <AbsoluteFill style={{ background: p.paper, padding: "56px 72px", boxSizing: "border-box", justifyContent: "space-between" }}>
      {TYPE_ROWS.map((row) => (
        <div key={row.family} style={{ display: "flex", flexDirection: "column", gap: 10, borderTop: `3px solid ${p.ink}`, paddingTop: 14 }}>
          <div style={{ fontFamily: FONT.mono, fontSize: 22, color: p.ink, display: "flex", gap: 24 }}>
            <span style={{ fontWeight: 700 }}>{row.family}</span>
            <span style={{ opacity: 0.65 }}>{row.role}</span>
            <span style={{ opacity: 0.65 }}>{row.weights.join(" · ")}</span>
          </div>
          <div style={{ display: "flex", gap: 48, alignItems: "baseline", whiteSpace: "nowrap" }}>
            {row.weights.map((w) => (
              <span key={w} style={{ fontFamily: row.family, fontWeight: w, fontSize: row.size, color: p.ink, lineHeight: 1 }}>
                {row.sample}
              </span>
            ))}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
}

// -------------------------------------------------------------------------------------------
// Easing curves

const CURVES: Array<{ name: keyof typeof EASE; use: string }> = [
  { name: "out", use: "lo que llega" },
  { name: "in", use: "lo que se va" },
  { name: "inOut", use: "lo que cruza" },
  { name: "back", use: "rebota y se asienta" },
  { name: "snap", use: "barridos y cortes" },
  { name: "linear", use: "solo loops constantes" },
];

function CurveCard({ name, use }: { name: keyof typeof EASE; use: string }) {
  const p = getPalette("lima-negro");
  const W = 520;
  const H = 300;
  const pad = 30;
  const fn = EASE[name];
  const steps = 80;
  // The y range leaves room for the overshoot of `back`.
  const yMin = -0.15;
  const yMax = 1.2;
  const y = (v: number) => pad + (H - 2 * pad) * (1 - (v - yMin) / (yMax - yMin));
  const x = (t: number) => pad + (W - 2 * pad) * t;
  const d = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return `${i === 0 ? "M" : "L"}${x(t).toFixed(1)},${y(fn(t)).toFixed(1)}`;
  }).join(" ");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <svg width={W} height={H} style={{ background: alpha(p.ink, 0.06), borderRadius: 16 }}>
        <line x1={x(0)} x2={x(1)} y1={y(0)} y2={y(0)} stroke={alpha(p.ink, 0.35)} strokeWidth={2} />
        <line x1={x(0)} x2={x(1)} y1={y(1)} y2={y(1)} stroke={alpha(p.ink, 0.35)} strokeWidth={2} strokeDasharray="6 8" />
        <path d={d} fill="none" stroke={p.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <circle key={t} cx={x(t)} cy={y(fn(t))} r={7} fill={p.paper} stroke={p.ink} strokeWidth={4} />
        ))}
      </svg>
      <div style={{ fontFamily: FONT.mono, fontSize: 26, color: p.ink }}>
        <b>EASE.{name}</b> <span style={{ opacity: 0.7 }}>· {use}</span>
      </div>
    </div>
  );
}

export function DocCurves() {
  const p = getPalette("lima-negro");
  return (
    <AbsoluteFill style={{ background: p.paper, padding: 64, boxSizing: "border-box", gap: 36 }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 60, color: p.ink }}>Curvas de movimiento</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 44 }}>
        {CURVES.map((c) => (
          <CurveCard key={c.name} {...c} />
        ))}
      </div>
    </AbsoluteFill>
  );
}
