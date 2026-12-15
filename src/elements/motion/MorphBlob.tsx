import { noise4D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, pop, progress, useClapy } from "../../system";
import { clamp, type Pt, smoothPath } from "./_shared";

export type MorphBlobProps = {
  /** Diameter, in u. */
  size: number;
  /** How much the outline bends, 0 (a circle) to 1 (very liquid). */
  wobble: number;
  /** Length of the loop, in frames (the shape comes back exactly to the start). */
  loop: number;
  /** Outlines that trail the blob, 0 to 4. */
  echoes: number;
  /** Text inside (empty for none). */
  text: string;
  /** Changes the shape of the blob. */
  seed: number;
  /** Center, 0 to 1 across the frame. */
  x: number;
  /** Center, 0 to 1 down the frame. */
  y: number;
};

const POINTS = 56;

/**
 * Outline of the blob at loop phase `phi` (radians). Noise is sampled on a circle in space and on
 * another circle in time, so the outline closes on itself and the loop is seamless.
 */
function blob(cx: number, cy: number, r: number, wobble: number, phi: number, seed: number): string {
  const pts: Pt[] = [];
  const tx = Math.cos(phi);
  const ty = Math.sin(phi);
  for (let i = 0; i < POINTS; i++) {
    const th = (i / POINTS) * Math.PI * 2;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const big = noise4D("clapy-blob", c * 0.85 + seed * 3.1, s * 0.85, tx * 0.7, ty * 0.7);
    const fine = noise4D("clapy-blob", c * 1.9 + 40 + seed, s * 1.9, tx * 0.55 + 9, ty * 0.55);
    const k = 1 + wobble * (0.56 * big + 0.14 * fine);
    pts.push([cx + c * r * k, cy + s * r * k]);
  }
  return smoothPath(pts, true);
}

/**
 * A liquid blob that never stops morphing (noise-driven, seamless loop), with outline echoes that
 * trail behind it and an optional word inside. It pops in with a spring.
 */
export function MorphBlob({
  size = 560,
  wobble = 0.45,
  loop = 150,
  echoes = 3,
  text = "Hola",
  seed = 0,
  x = 0.5,
  y = 0.5,
}: Partial<MorphBlobProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette, font } = useClapy();
  const duo = palette.kind === "duo";
  const L = Math.max(30, Math.round(loop));
  const phi = (frame / L) * Math.PI * 2;
  const cx = W * x;
  const cy = H * y;
  const R = (Math.max(40, size) * u) / 2;
  const wob = clamp(wobble, 0, 1.2);
  const fill = duo ? palette.ink : accentAt(palette, 0);
  const n = clamp(Math.round(echoes), 0, 4);
  const enter = pop(frame, fps, 0, { damping: 11, stiffness: 140 });
  const textIn = pop(frame, fps, 8, { damping: 12, stiffness: 180 });
  const fs = R * 0.42 * Math.min(1, 4.2 / Math.max(1, text.length * 0.95));
  // The word breathes with the blob, a beat behind it.
  const breathe = 1 + 0.025 * Math.sin(phi * 2 - 0.6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {Array.from({ length: n }, (_, j) => {
          const k = n - j;
          const show = progress(frame, 6 + k * 5, 18, EASE.out);
          const color = duo ? palette.ink : accentAt(palette, k);
          const d = blob(cx, cy, R * (1 + 0.17 * k) * (0.7 + 0.3 * show), wob * (1 + 0.12 * k), phi - k * 0.55, seed);
          const dashed = k === n && n > 1;
          return (
            <g key={k} opacity={show * (duo ? 0.75 - k * 0.13 : 0.95 - k * 0.13)}>
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={(dashed ? 5 : 7 - k * 1.2) * u}
                strokeDasharray={dashed ? `${0.1 * u} ${18 * u}` : undefined}
                strokeLinecap="round"
                // The outer dashed echo turns once per loop: seamless too.
                transform={dashed ? `rotate(${(frame / L) * 360} ${cx} ${cy})` : undefined}
              />
            </g>
          );
        })}
        <path d={blob(cx, cy, R, wob, phi, seed)} fill={fill} transform={`translate(${cx} ${cy}) scale(${enter}) translate(${-cx} ${-cy})`} />
      </svg>
      {text ? (
        <div
          style={{
            position: "absolute",
            left: cx,
            top: cy,
            transform: `translate(-50%, -50%) scale(${textIn * breathe})`,
            fontFamily: font.display,
            fontWeight: 800,
            fontSize: fs,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: onColor(palette, fill),
            opacity: clamp(textIn * 1.5, 0, 1),
          }}
        >
          {text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}

function MorphBlobDemo(props: MorphBlobProps) {
  const { box, width: W, height: H, u } = useClapy();
  const fit = (Math.min(box.width, box.height) * 0.62) / u;
  return (
    <MorphBlob
      {...props}
      size={Math.min(props.size, fit)}
      x={(box.x + box.width / 2) / W}
      y={(box.y + box.height / 2) / H}
    />
  );
}

export const morphBlobEntry = defineEntry<MorphBlobProps>({
  id: "mg-morph-blob",
  category: "motion",
  title: "Mancha líquida",
  description:
    "Una mancha orgánica que se deforma sin parar como un líquido, con contornos que la siguen como un eco y una palabra adentro. El loop cierra perfecto.",
  component: MorphBlobDemo,
  defaultProps: { size: 560, wobble: 0.45, loop: 150, echoes: 3, text: "Hola", seed: 0, x: 0.5, y: 0.5 },
  propsDoc: {
    size: "Diámetro, en unidades u (en la demo se achica si no entra).",
    wobble: "Cuánto se deforma, de 0 (un círculo) a 1 (muy líquida).",
    loop: "Duración del loop en cuadros: la forma vuelve exacta al inicio.",
    echoes: "Contornos que la siguen, de 0 a 4.",
    text: "Texto adentro (vacío para ninguno).",
    seed: "Semilla: cambiala para otra forma.",
    x: "Centro horizontal, de 0 a 1 (en la demo se centra en el área segura).",
    y: "Centro vertical, de 0 a 1 (en la demo se centra en el área segura).",
  },
  durationInFrames: 150,
  stillFrame: 60,
  palette: "aura",
  tags: ["mancha", "blob", "líquido", "orgánico", "loop", "forma"],
  tips: [
    "Detrás de un logo o de una cara recortada queda muy bien: bajale el wobble a 0,25 para que sea sutil.",
    "Hacé que el clip dure exactamente loop cuadros (o un múltiplo) y el loop cierra sin salto.",
    "Con text vacío y echoes 4 sirve como fondo animado para un título corto.",
  ],
});
