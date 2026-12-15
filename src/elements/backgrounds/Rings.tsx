import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy } from "../../system";
import { BgTitle, clamp, mod, smoothstep } from "./_shared";

export type RingsProps = {
  /** 0 to 1: strength of the rings. */
  intensity: number;
  /** Distance between rings, in u. */
  spacing: number;
  /** Frames per pulse: on every pulse each ring moves out one place. */
  beat: number;
  /** 0 = rings flow at constant speed, 1 = they jump out on every pulse and ease in. */
  pulse: number;
  /** Center of the rings, 0 to 1 across the frame. */
  x: number;
  /** Center of the rings, 0 to 1 down the frame. */
  y: number;
};

/**
 * Concentric rings that pulse outward forever. Every beat each ring takes the place of the next
 * one (so the loop has no seam), with an eased jump and a short thickening right after the beat.
 * Dashed rings in between turn slowly the other way.
 */
export function Rings({ intensity = 0.55, spacing = 92, beat = 30, pulse = 0.8, x = 0.5, y = 0.5 }: Partial<RingsProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette } = useClapy();
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const sp = Math.max(24, spacing) * u;
  const b = Math.max(6, Math.round(beat));
  const cx = W * x;
  const cy = H * y;
  const rMax = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy)) + sp;
  const count = Math.ceil(rMax / sp) + 1;
  const beatIndex = Math.floor(frame / b);
  const fr = mod(frame, b) / b;
  const p = clamp(pulse, 0, 1);
  const eased = fr * (1 - p) + EASE.out(clamp(fr / 0.62, 0, 1)) * p;
  // Right after the beat the rings are thicker and brighter, then they relax.
  const kick = p * (1 - EASE.out(clamp(fr / 0.55, 0, 1)));
  const rings = Array.from({ length: count + 1 }, (_, i) => {
    const r = (i + eased) * sp;
    const id = i - beatIndex;
    const major = mod(id, 3) === 0;
    const fade = smoothstep(0, sp * 1.3, r) * (1 - smoothstep(rMax * 0.5, rMax, r));
    return {
      r,
      id,
      width: (major ? 7 : 2.4) * u * (1 + 0.7 * kick * (1 - smoothstep(0, rMax * 0.6, r))),
      opacity: fade * (major ? 0.9 : 0.55) * (0.75 + 0.25 * kick),
      color: duo ? palette.ink : accentAt(palette, id),
    };
  });
  const spin = (frame / 30) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: k }}>
        {rings.map((ring) => (
          <circle
            key={ring.id}
            cx={cx}
            cy={cy}
            r={Math.max(0.1, ring.r)}
            fill="none"
            stroke={ring.color}
            strokeWidth={ring.width}
            opacity={ring.opacity}
          />
        ))}
        {rings.map((ring) => {
          const r = ring.r + sp * 0.5;
          const circumference = 2 * Math.PI * r;
          const dash = circumference / Math.max(12, Math.round(circumference / (34 * u)));
          return (
            <circle
              key={`d${ring.id}`}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={duo ? palette.ink : accentAt(palette, ring.id + 1)}
              strokeWidth={1.6 * u}
              strokeDasharray={`${dash * 0.18} ${dash * 0.82}`}
              opacity={ring.opacity * 0.6}
              transform={`rotate(${(mod(ring.id, 2) === 0 ? 1 : -1) * spin} ${cx} ${cy})`}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

function RingsDemo(props: RingsProps) {
  return (
    <AbsoluteFill>
      <Rings {...props} />
      <BgTitle name="Anillos" />
    </AbsoluteFill>
  );
}

export const ringsEntry = defineEntry<RingsProps>({
  id: "bg-rings",
  category: "backgrounds",
  title: "Anillos",
  description:
    "Anillos concéntricos que laten hacia afuera sin fin, con anillos punteados que giran entre ellos. Con pulse alto parece un sonar o un latido; con pulse 0, un flujo continuo.",
  component: RingsDemo,
  defaultProps: { intensity: 0.55, spacing: 92, beat: 30, pulse: 0.8, x: 0.5, y: 0.5 },
  propsDoc: {
    intensity: "Fuerza de los anillos, de 0 a 1.",
    spacing: "Distancia entre anillos, en unidades u.",
    beat: "Cuadros por pulso: a 30 cuadros por segundo, 30 = un pulso por segundo (15 = 120 BPM).",
    pulse: "0 = avanzan a velocidad constante; 1 = saltan en cada pulso y frenan suave.",
    x: "Centro horizontal, de 0 (izquierda) a 1 (derecha).",
    y: "Centro vertical, de 0 (arriba) a 1 (abajo).",
  },
  durationInFrames: 150,
  stillFrame: 64,
  palette: "cian-negro",
  tags: ["fondo", "anillos", "ondas", "sonar", "pulso", "loop"],
  tips: [
    "Sincronizá beat con la música: 15 cuadros son 120 BPM, 20 son 90 BPM.",
    "Corré el centro (x, y) detrás de un logo o de la cara del presentador para enfocar la atención.",
    "Con pulse 0 y spacing grande queda hipnótico y muy calmo.",
  ],
});
