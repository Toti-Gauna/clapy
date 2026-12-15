import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, pairAt, pop, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { cornerStyle, DrawIcon, LINE, type Corner } from "./_shared";

export type Stat = {
  /** The figure, as it should read ("32 %", "1,2 M", "-18 %"). Its number counts up. */
  value: string;
  label: string;
  trend: "up" | "down" | "none";
};

export type StatPillProps = {
  stats: Stat[];
  position: Corner;
  /** Frames between one pill and the next. */
  every: number;
  sound: boolean;
};

const VALUE = fontSpec("display", false, { weight: 800, tracking: -0.02 });
const LABEL = fontSpec("ui", false, { weight: 600, tracking: -0.01 });
const CORNERS: Corner[] = ["top-left", "top-right", "bottom-left", "bottom-right"];

type NumParts = { pre: string; num: number; decimals: number; dec: string; thousands: string; post: string };

/** Splits "1.250,5 M" into prefix, number and suffix, keeping its separators. */
function parseValue(v: string): NumParts | null {
  const m = /^(.*?)(\d{1,3}(?:\.\d{3})+|\d+)([.,]\d+)?(.*)$/.exec(v);
  if (!m) return null;
  const [, pre, int, frac, post] = m;
  return {
    pre,
    num: Number(int.replace(/\./g, "")) + (frac ? Number(`0.${frac.slice(1)}`) : 0),
    decimals: frac ? frac.length - 1 : 0,
    dec: frac ? frac[0] : ",",
    thousands: int.includes(".") ? "." : "",
    post,
  };
}

function formatValue(p: NumParts, n: number): string {
  const [i, f] = n.toFixed(p.decimals).split(".");
  const int = p.thousands ? i.replace(/\B(?=(\d{3})+(?!\d))/g, p.thousands) : i;
  return p.pre + int + (f ? p.dec + f : "") + p.post;
}

/** Splits a label into two lines of similar width (between words). */
function splitInTwo(text: string, size: number, ready: boolean): { lines: string[]; width: number } {
  const words = text.split(/\s+/).filter(Boolean);
  const w = (t: string) => (textWidth100(t, LABEL, ready) * size) / 100;
  let best = { lines: [text], width: w(text) };
  for (let k = 1; k < words.length; k++) {
    const lines = [words.slice(0, k).join(" "), words.slice(k).join(" ")];
    const width = Math.max(...lines.map(w));
    if (width < best.width) best = { lines, width };
  }
  return best;
}

/** Stat pills ("↑ 32 % · conversión") that slide in one after another while the figure counts up. */
export function StatPills({ stats, position, every, sound }: StatPillProps) {
  const frame = useCurrentFrame();
  const { fps, u, ut, safe, box, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const corner: Corner = CORNERS.includes(position) ? position : "bottom-left";
  const right = corner.endsWith("right");
  const list = (stats ?? []).filter((s) => s && (s.value || s.label));
  const n = list.length;
  const out = durationInFrames - 16;

  const H = 80 * ut;
  const inset = 9 * ut;
  const circle = H - inset * 2;
  const gap = 18 * ut;
  const valueSize = 36 * ut;
  const dot = 8 * ut;
  const padR = 32 * ut;
  const bw = Math.max(1, 2 * u);
  const maxW = box.width * (isPortrait ? 1 : isSquare ? 0.8 : 0.5);

  const measured = list.map((s) => {
    const value = String(s.value ?? "");
    const label = String(s.label ?? "");
    const trend = s.trend === "up" || s.trend === "down" ? s.trend : "none";
    const valueW = (textWidth100(value, VALUE, ready) * valueSize) / 100 + 2;
    const lead = trend === "none" ? padR : inset + circle + gap;
    const fixed = lead + valueW + (label ? gap * 2 + dot : 0) + padR + bw * 2;
    const natural = label ? (textWidth100(label, LABEL, ready) * 28 * ut) / 100 + 2 : 0;
    return { value, label, trend, valueW, fixed, natural };
  });
  // Long labels shrink a little (the same for every pill) before they get cut with "…".
  const labelScale = Math.max(0.78, Math.min(1, ...measured.map((m) => (m.natural > 0 ? ((maxW - m.fixed) * 0.97) / m.natural : 1))));
  const labelSize = 28 * ut * labelScale;
  const pills = measured.map((m, i) => {
    const room = Math.max(0, maxW - m.fixed);
    // Still too long: the label goes on two lines inside the pill.
    const wrapped = m.label && m.natural * labelScale + 2 > room * 0.97 ? splitInTwo(m.label, labelSize, ready) : null;
    const labelLines = wrapped ? wrapped.lines : [m.label];
    const labelW = m.label ? Math.min(wrapped ? wrapped.width + 2 : m.natural * labelScale + 2, room) : 0;
    return { ...m, labelLines, labelW, width: m.fixed + labelW, parts: parseValue(m.value), pair: pairAt(palette, i) };
  });
  const startAt = (i: number) => 6 + i * Math.max(1, every);

  return (
    <AbsoluteFill>
      <div
        style={{
          ...cornerStyle(corner, safe),
          display: "flex",
          flexDirection: "column",
          alignItems: right ? "flex-end" : "flex-start",
          gap: 14 * u,
        }}
      >
        {pills.map((pl, i) => {
          const s = pop(frame, fps, startAt(i), { damping: 14, stiffness: 160, mass: 0.8 });
          const leave = progress(frame, out - (n - 1 - i) * 3, 12, EASE.in);
          const travel = pl.width + 80 * u;
          const dx = (1 - s) * travel + leave * travel;
          const count = progress(frame, startAt(i) + 3, 26, EASE.out);
          const shown = pl.parts ? formatValue(pl.parts, pl.parts.num * count) : pl.value;
          const { bg, fg } = pl.pair;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                width: pl.width,
                height: H,
                borderRadius: H / 2,
                backgroundColor: bg,
                border: `${bw}px solid ${alpha(fg, 0.22)}`,
                color: fg,
                display: "flex",
                alignItems: "center",
                paddingLeft: pl.trend === "none" ? padR : inset,
                paddingRight: padR,
                gap,
                transform: `translateX(${(right ? 1 : -1) * dx}px) rotate(${(1 - Math.min(1, s)) * (right ? 5 : -5)}deg)`,
                opacity: frame < startAt(i) ? 0 : 1 - leave,
              }}
            >
              {pl.trend !== "none" && (
                <div
                  style={{
                    width: circle,
                    height: circle,
                    flexShrink: 0,
                    borderRadius: "50%",
                    backgroundColor: fg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${0.5 + 0.5 * progress(frame, startAt(i) + 2, 12, EASE.back)})`,
                  }}
                >
                  <DrawIcon
                    name={pl.trend === "up" ? "arrow-up" : "arrow-down"}
                    size={circle * 0.58}
                    color={bg}
                    progress={progress(frame, startAt(i) + 5, 14)}
                    stroke={2.8}
                  />
                </div>
              )}
              <div style={{ ...fontStyle(VALUE, valueSize), width: pl.valueW, flexShrink: 0, textAlign: "right", lineHeight: 1 }}>{shown}</div>
              {pl.label && (
                <>
                  <div style={{ width: dot, height: dot, flexShrink: 0, borderRadius: "50%", backgroundColor: alpha(fg, 0.5) }} />
                  <div style={{ ...fontStyle(LABEL, labelSize), width: pl.labelW, color: alpha(fg, 0.78), lineHeight: 1.12 }}>
                    {pl.labelLines.map((l, li) => (
                      <div key={li} style={LINE}>
                        {l}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
      {pills.map((_, i) => (
        <Sfx key={i} name="pop" at={startAt(i)} volume={0.5} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

function StatPillDemo(props: StatPillProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <StatPills {...props} />
    </AbsoluteFill>
  );
}

export const statPillEntry = defineEntry<StatPillProps>({
  id: "ov-stat-pill",
  category: "overlays",
  title: "Píldoras de datos",
  description:
    "Datos cortos en píldoras («↑ 32 % · conversión») que entran de a una con un resorte mientras la cifra cuenta hacia arriba. La flecha de tendencia se dibuja sola.",
  component: StatPillDemo,
  defaultProps: {
    stats: [
      { value: "32 %", label: "conversión", trend: "up" },
      { value: "1,2 M", label: "vistas", trend: "up" },
      { value: "-18 %", label: "costo por clic", trend: "down" },
    ],
    position: "bottom-left",
    every: 10,
    sound: true,
  },
  propsDoc: {
    stats:
      "Lista de datos { value, label, trend }. value se muestra tal cual y su número cuenta desde 0 (acepta 1.250, 3,5 o 1,2 M). trend: up, down o none (sin flecha).",
    position: "Esquina de la zona segura: top-left, top-right, bottom-left o bottom-right.",
    every: "Cuadros entre una píldora y la siguiente.",
    sound: "Si suena un pop con cada píldora.",
  },
  durationInFrames: 120,
  stillFrame: 72,
  palette: "lima-negro",
  sounds: ["pop"],
  tags: ["datos", "estadística", "métricas", "kpi", "porcentaje", "resultados"],
  tips: [
    "Hasta 3 píldoras se leen bien de un vistazo; si tenés más, partilas en dos momentos.",
    "Escribí el valor como querés que se lea al final: el conteo respeta los separadores y el sufijo.",
    "Arriba a la derecha queda bien sobre una grabación de pantalla; abajo a la izquierda, sobre cámara.",
  ],
});
