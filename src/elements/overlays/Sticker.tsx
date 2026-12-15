import { useId, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { fontSpec, textWidth100, useFontsReady } from "../text/_shared";
import { cornerStyle, type Corner } from "./_shared";

export type StickerProps = {
  /** Word in the middle ("Nuevo", "-30 %", "Gratis"...). */
  label: string;
  /** Phrase that runs around the edge (it repeats to close the circle). */
  ring: string;
  position: Corner | "center";
  /** Degrees per second of the spin (negative turns the other way). */
  spin: number;
  sound: boolean;
};

const LABEL = fontSpec("condensed", true, { tracking: 0.01 });
const RING = fontSpec("mono", true, { weight: 700, tracking: 0 });
const CORNERS: Corner[] = ["top-left", "top-right", "bottom-left", "bottom-right"];
const RING_R = 74;
const RING_SIZE = 15;
const INNER_R = 56;

/** Scalloped edge of the badge, in a 200 × 200 box centered at 100,100. */
function scallopPath(n: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 360; i++) {
    const a = (i * Math.PI) / 180;
    const r = 95 + 3.4 * Math.cos(n * a);
    pts.push(`${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

const SPARKLE = "M0 -10 C1.6 -1.6 1.6 -1.6 10 0 C1.6 1.6 1.6 1.6 0 10 C-1.6 1.6 -1.6 1.6 -10 0 C-1.6 -1.6 -1.6 -1.6 0 -10 Z";
const SPARKLES = [
  { a: -38, d: 112, s: 1.25, delay: 8 },
  { a: 152, d: 110, s: 0.9, delay: 12 },
  { a: 96, d: 114, s: 0.7, delay: 15 },
];

/**
 * Round sticker that spins: a phrase runs around a scalloped edge and a big word sits in the
 * middle. It pops in with a wobble and a few sparkles.
 */
export function Sticker({ label, ring, position, spin, sound }: StickerProps) {
  const frame = useCurrentFrame();
  const { fps, u, safe, box, palette, durationInFrames } = useClapy();
  const ready = useFontsReady();
  const pathId = `clapy-sticker-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const edge = useMemo(() => scallopPath(26), []);
  const D = 330 * u;
  const out = durationInFrames - 16;

  // Ring text: the phrase + a separator, repeated until it goes once around the circle.
  const unit = `${String(ring ?? "").trim().toUpperCase() || "NUEVO"} · `;
  const circumference = 2 * Math.PI * RING_R;
  const unitW = (textWidth100(unit, RING, ready) * RING_SIZE) / 100;
  const reps = Math.max(1, Math.round(circumference / Math.max(1, unitW)));
  const ringText = unit.repeat(reps);

  const word = String(label ?? "").trim();
  const wordW100 = textWidth100(word, LABEL, ready);
  const wordSize = Math.min(48, (INNER_R * 2 * 0.76 * 100) / Math.max(1, wordW100));

  const s = pop(frame, fps, 2, { damping: 8, stiffness: 120, mass: 0.8 });
  const leave = progress(frame, out, 14, EASE.in);
  const scale = Math.max(0, s) * (1 - leave);
  const tilt = -8 + (1 - s) * -70 + leave * 40;
  const turn = (frame / fps) * (Number(spin) || 0);
  const wordIn = progress(frame, 8, 14, EASE.back);
  const badge = accentAt(palette, 0);
  const onBadge = onColor(palette, badge);

  const place =
    position === "center"
      ? { position: "absolute" as const, left: box.x + (box.width - D) / 2, top: box.y + (box.height - D) / 2 }
      : cornerStyle(CORNERS.includes(position as Corner) ? (position as Corner) : "top-right", safe);

  return (
    <AbsoluteFill>
      <svg
        viewBox="-20 -20 240 240"
        width={D}
        height={D}
        style={{ ...place, overflow: "visible", transform: `scale(${scale}) rotate(${tilt}deg)` }}
      >
        <defs>
          <path id={pathId} d={`M ${100 - RING_R} 100 a ${RING_R} ${RING_R} 0 1 1 ${RING_R * 2} 0 a ${RING_R} ${RING_R} 0 1 1 ${-RING_R * 2} 0`} />
        </defs>
        {SPARKLES.map((sp, i) => {
          const t = progress(frame, sp.delay, 20, EASE.out);
          const a = (sp.a * Math.PI) / 180;
          const k = t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
          return (
            <path
              key={i}
              d={SPARKLE}
              fill={palette.kind === "multi" ? accentAt(palette, i + 1) : palette.ink}
              transform={`translate(${100 + Math.cos(a) * sp.d} ${100 + Math.sin(a) * sp.d}) rotate(${t * 90}) scale(${sp.s * k})`}
            />
          );
        })}
        <g transform={`rotate(${turn} 100 100)`}>
          <path d={edge} fill={badge} />
          <text
            fill={onBadge}
            style={{ fontFamily: RING.family, fontWeight: RING.weight, fontSize: RING_SIZE }}
          >
            <textPath href={`#${pathId}`} textLength={circumference - 2} lengthAdjust="spacing">
              {ringText}
            </textPath>
          </text>
        </g>
        <circle cx={100} cy={100} r={INNER_R} fill={palette.paper} />
        <text
          x={100}
          y={100 + (0.859 * wordSize) / 2}
          textAnchor="middle"
          fill={palette.ink}
          style={{ fontFamily: LABEL.family, fontWeight: LABEL.weight, fontSize: wordSize, textTransform: "uppercase", letterSpacing: "0.01em" }}
          transform={`translate(100 100) scale(${0.4 + 0.6 * wordIn}) translate(-100 -100)`}
        >
          {word}
        </text>
      </svg>
      <Sfx name="pop" at={2} volume={0.6} enabled={sound} />
      <Sfx name="sparkle" at={8} volume={0.45} enabled={sound} />
      <Sfx name="swoosh" at={out} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

function StickerDemo(props: StickerProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Sticker {...props} />
    </AbsoluteFill>
  );
}

export const stickerEntry = defineEntry<StickerProps>({
  id: "ov-sticker",
  category: "overlays",
  title: "Sticker giratorio",
  description:
    "Un sello redondo con borde festoneado: una frase gira alrededor y una palabra grande queda fija en el centro. Entra con un pop con rebote y unos destellos.",
  component: StickerDemo,
  defaultProps: { label: "Nuevo", ring: "Recién salido", position: "top-right", spin: 40, sound: true },
  propsDoc: {
    label: "Palabra del centro (Nuevo, Gratis, -30 %...). Se achica sola si es larga; ideal hasta 6 letras.",
    ring: "Frase que gira alrededor; se repite hasta cerrar el círculo.",
    position: "Esquina de la zona segura (top-left, top-right, bottom-left, bottom-right) o center.",
    spin: "Grados por segundo del giro (40 es tranquilo; negativo gira al revés; 0 lo deja quieto).",
    sound: "Si suena el pop y los destellos al entrar.",
  },
  durationInFrames: 120,
  stillFrame: 60,
  palette: "neon",
  sounds: ["pop", "sparkle", "swoosh"],
  tags: ["sticker", "sello", "badge", "nuevo", "oferta", "texto circular"],
  tips: [
    "Una palabra corta en el centro y una frase de 2 a 4 palabras alrededor: así se lee aunque gire.",
    "Ponelo en una esquina que no tape la cara ni el producto.",
    "spin bajo (20 a 45) se ve elegante; muy rápido distrae.",
  ],
});
