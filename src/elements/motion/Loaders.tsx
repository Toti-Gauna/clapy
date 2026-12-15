import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, pop, progress, useClapy } from "../../system";
import { Caption, mod, seg, useSvgId } from "./_shared";

export type LoaderVariant = "spinner" | "dots" | "bar" | "ring";

export type LoaderProps = {
  variant: LoaderVariant;
  /** Size of the loader box, in u. */
  size: number;
  /** 1 = normal; 2 = twice as fast. */
  speed: number;
  /** Accent number for the color in multi palettes. */
  accent: number;
};

/** Loop lengths in frames (at speed 1). All divide 180, so a 6-second clip loops cleanly. */
const PERIOD: Record<LoaderVariant, number> = { spinner: 36, dots: 30, bar: 45, ring: 60 };

/** One loader, centered in a box of `size` u, drawn in a 100 × 100 viewBox. Loops seamlessly. */
export function Loader({ variant = "spinner", size = 160, speed = 1, accent = 0 }: Partial<LoaderProps>) {
  const frame = useCurrentFrame();
  const { u, palette } = useClapy();
  const clip = useSvgId("loader");
  const color = palette.kind === "duo" ? palette.ink : accentAt(palette, accent);
  const track = alpha(palette.ink, 0.16);
  const P = Math.max(6, Math.round(PERIOD[variant] / Math.max(0.1, speed)));
  const ph = mod(frame, P) / P;
  const px = Math.max(10, size) * u;
  let body: ReactNode = null;

  if (variant === "spinner") {
    // 12 bars; the bright one steps around and leaves a fading tail.
    const head = Math.floor(ph * 12);
    body = Array.from({ length: 12 }, (_, i) => {
      const age = mod(head - i, 12);
      return (
        <rect
          key={i}
          x={47}
          y={8}
          width={6}
          height={24}
          rx={3}
          fill={color}
          opacity={Math.max(0.14, 1 - age / 9)}
          transform={`rotate(${i * 30} 50 50)`}
        />
      );
    });
  } else if (variant === "dots") {
    // Three dots jump in turn, with squash on landing.
    body = [0, 1, 2].map((i) => {
      const p = mod(frame - i * 5, P) / P;
      const up = seg(p, 0, 0.22, EASE.out);
      const down = seg(p, 0.22, 0.44, EASE.in);
      const lift = up - down;
      const land = p > 0.44 && p < 0.58 ? Math.sin(((p - 0.44) / 0.14) * Math.PI) : 0;
      const sx = 1 + 0.22 * land - 0.08 * lift;
      const sy = 1 - 0.24 * land + 0.1 * lift;
      const x = 24 + i * 26;
      const y = 60 - lift * 26;
      return (
        <ellipse key={i} cx={x} cy={y + 10 * (1 - sy)} rx={10 * sx} ry={10 * sy} fill={color} />
      );
    });
  } else if (variant === "bar") {
    // Indeterminate bar: a chunk runs across, stretching in the middle.
    const head = -0.35 + 1.4 * seg(ph, 0, 0.78, EASE.inOut);
    const tail = -0.35 + 1.4 * seg(ph, 0.22, 1, EASE.inOut);
    const x0 = 8 + 84 * Math.max(0, Math.min(1, tail));
    const x1 = 8 + 84 * Math.max(0, Math.min(1, head));
    body = (
      <>
        <defs>
          <clipPath id={clip}>
            <rect x={8} y={44} width={84} height={12} rx={6} />
          </clipPath>
        </defs>
        <rect x={8} y={44} width={84} height={12} rx={6} fill={track} />
        <g clipPath={`url(#${clip})`}>{x1 - x0 > 0.1 && <rect x={x0} y={44} width={x1 - x0} height={12} rx={6} fill={color} />}</g>
      </>
    );
  } else {
    // Ring: an arc that grows and shrinks while it turns (head and tail chase each other).
    const r = 36;
    const head = 360 * seg(ph, 0, 0.62, EASE.inOut);
    const tail = 360 * seg(ph, 0.3, 1, EASE.inOut) - 18;
    const spin = ph * 360 - 90;
    const a0 = ((tail + spin) * Math.PI) / 180;
    const a1 = ((head + spin) * Math.PI) / 180;
    const large = head - tail > 180 ? 1 : 0;
    body = (
      <>
        <circle cx={50} cy={50} r={r} fill="none" stroke={track} strokeWidth={10} />
        <path
          d={`M ${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)}`}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
        />
      </>
    );
  }
  return (
    <svg viewBox="0 0 100 100" width={px} height={px} style={{ overflow: "visible", display: "block" }}>
      {body}
    </svg>
  );
}

const LABELS: Record<LoaderVariant, string> = { spinner: "Spinner", dots: "Puntos", bar: "Barra", ring: "Anillo" };
const ALL: LoaderVariant[] = ["spinner", "dots", "bar", "ring"];

type LoadersDemoProps = { variant: LoaderVariant | "all"; size: number; speed: number };

function LoadersDemo({ variant, size, speed }: LoadersDemoProps) {
  const frame = useCurrentFrame();
  const { box, u, fps, palette, isLandscape } = useClapy();
  const list = variant === "all" ? ALL : [variant];
  const cols = list.length === 1 ? 1 : isLandscape ? 4 : 2;
  const rows = Math.ceil(list.length / cols);
  const cellW = box.width / cols;
  const cellH = box.height / rows;
  const fit = (Math.min(cellW, cellH) * (list.length === 1 ? 0.5 : 0.6)) / u;
  const s = Math.min(list.length === 1 ? size * 1.8 : size, fit);
  const line = alpha(palette.ink, 0.14);
  return (
    <AbsoluteFill>
      {list.length > 1 &&
        Array.from({ length: cols - 1 }, (_, i) => (
          <div key={`v${i}`} style={{ position: "absolute", left: box.x + cellW * (i + 1), top: box.y, width: 1.5 * u, height: box.height, backgroundColor: line }} />
        ))}
      {list.length > 1 &&
        Array.from({ length: rows - 1 }, (_, i) => (
          <div key={`h${i}`} style={{ position: "absolute", left: box.x, top: box.y + cellH * (i + 1), width: box.width, height: 1.5 * u, backgroundColor: line }} />
        ))}
      {list.map((v, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const appear = pop(frame, fps, 4 + i * 5, { damping: 12 });
        return (
          <div
            key={v}
            style={{
              position: "absolute",
              left: box.x + col * cellW,
              top: box.y + row * cellH,
              width: cellW,
              height: cellH,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 34 * u,
            }}
          >
            <div style={{ transform: `scale(${appear})` }}>
              <Loader variant={v} size={s} speed={speed} accent={i} />
            </div>
            <div style={{ opacity: progress(frame, 10 + i * 5, 14, EASE.out) }}>
              <Caption size={18}>{`0${i + 1} · ${LABELS[v]}`}</Caption>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

export const loadersEntry = defineEntry<LoadersDemoProps>({
  id: "mg-loaders",
  category: "motion",
  title: "Loaders",
  description:
    "Cuatro indicadores de carga que hacen loop perfecto: spinner, puntos que saltan, barra indeterminada y anillo. Para simular esperas, procesos o «pensando…».",
  component: LoadersDemo,
  defaultProps: { variant: "all", size: 220, speed: 1 },
  propsDoc: {
    variant: "Cuál mostrar: spinner, dots, bar o ring («all» muestra los cuatro en grilla).",
    size: "Tamaño de cada loader, en unidades u.",
    speed: "Velocidad: 1 = normal, 2 = el doble.",
  },
  durationInFrames: 180,
  stillFrame: 52,
  palette: "naranja-tinta",
  tags: ["loader", "carga", "spinner", "progreso", "espera", "loop"],
  tips: [
    "Los cuatro hacen loop exacto en 6 segundos (180 cuadros) a velocidad 1.",
    "Usá Loader con variant directo dentro de una tarjeta o un botón para simular un proceso.",
    "Con la barra o el anillo más un texto tipo «Generando…» queda muy de interfaz.",
  ],
});
