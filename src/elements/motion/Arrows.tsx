import type { ReactElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, progress, useClapy } from "../../system";
import { clamp, mod, seg, useSvgId } from "./_shared";

export type ArrowsProps = {
  direction: "up" | "down" | "left" | "right";
  /** Chevrons in the cascade (2 to 8). Not used by the tape. */
  count: number;
  /** Height of each chevron, or thickness of the tape, in u. */
  size: number;
  /** 1 = one pulse every 1.2 s; 2 = twice as fast. */
  speed: number;
  /** "chevron": cascade of chevrons; "tape": a full-width band of arrows that runs forever. */
  style: "chevron" | "tape";
  /** Center, 0 to 1 across the frame (the tape ignores it when it runs sideways). */
  x: number;
  /** Center, 0 to 1 down the frame (the tape ignores it when it runs up or down). */
  y: number;
};

const ANGLE = { right: 0, down: 90, left: 180, up: -90 } as const;

/** A bold road-sign chevron pointing right, centered on 0,0: half height h, arm thickness t. */
function chevron(h: number, t: number) {
  const d = (h + t) / 2;
  return `M ${-d} ${-h} L ${-d + t} ${-h} L ${d} 0 L ${-d + t} ${h} L ${-d} ${h} L ${-d + h} 0 Z`;
}

/** A filled arrow pointing right, centered on 0,0. */
function arrow(len: number, head: number, shaft: number) {
  const a = -len / 2;
  const b = len / 2;
  const k = b - head * 0.9;
  return `M ${a} ${-shaft / 2} L ${k} ${-shaft / 2} L ${k} ${-head / 2} L ${b} 0 L ${k} ${head / 2} L ${k} ${shaft / 2} L ${a} ${shaft / 2} Z`;
}

/** Length of a chevron cascade, in multiples of the chevron height. */
export const cascadeLength = (count: number) => 0.53 * (Math.max(1, count) - 1) + 0.8;

/**
 * Arrows that point the way and never stop. "chevron": bold chevrons light up from back to front
 * and step forward, a cascade that reads as "this way". "tape": a full-bleed band with arrows cut
 * out of it, running like a conveyor (seamless loop).
 */
export function Arrows({
  direction = "right",
  count = 4,
  size = 220,
  speed = 1,
  style = "chevron",
  x = 0.5,
  y = 0.5,
}: Partial<ArrowsProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette } = useClapy();
  const clipId = useSvgId("arrows-tape");
  const duo = palette.kind === "duo";
  const s = Math.max(10, size) * u;
  const P = Math.max(8, Math.round(36 / Math.max(0.1, speed)));
  const rot = ANGLE[direction] ?? 0;
  let body: ReactElement;
  let cx = W * x;
  let cy = H * y;

  if (style === "tape") {
    const sideways = rot === 0 || rot === 180;
    if (sideways) cx = W / 2;
    else cy = H / 2;
    const span = (sideways ? W : H) + s * 4;
    const band = duo ? palette.ink : accentAt(palette, 0);
    const cut = duo ? palette.paper : onColor(palette, band);
    const len = s * 1.05;
    const gap = len * 1.75;
    const open = progress(frame, 0, 20, EASE.out);
    const off = mod(frame / P, 1) * gap;
    const n = Math.ceil(span / gap) + 2;
    const rail = Math.max(1, s * 0.05);
    const railY = s / 2 + s * 0.13;
    body = (
      <>
        <defs>
          <clipPath id={clipId}>
            <rect x={-span / 2} y={-s} width={span * open} height={s * 2} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x={-span / 2} y={-s / 2} width={span} height={s} fill={band} />
          <rect x={-span / 2} y={-railY - rail / 2} width={span} height={rail} fill={band} />
          <rect x={-span / 2} y={railY - rail / 2} width={span} height={rail} fill={band} />
          {Array.from({ length: n }, (_, k) => (
            <path
              key={k}
              d={arrow(len, s * 0.6, s * 0.2)}
              transform={`translate(${-span / 2 + (k - 1) * gap + off} 0)`}
              fill={cut}
            />
          ))}
        </g>
      </>
    );
  } else {
    const n = clamp(Math.round(count), 1, 8);
    const h = s / 2;
    const t = s * 0.3;
    const step = t + h * 0.46;
    const total = (n - 1) * step;
    body = (
      <>
        {Array.from({ length: n }, (_, k) => {
          // Each chevron lights up in turn, from the back to the front.
          const ph = mod(frame / P - k * 0.16, 1);
          const env = ph < 0.1 ? seg(ph, 0, 0.1, EASE.out) : 1 - seg(ph, 0.1, 0.62, EASE.inOut);
          const k0 = progress(frame, k * 3, 16, EASE.back);
          const shift = env * 0.12 * h + (1 - k0) * -0.6 * h;
          return (
            <path
              key={k}
              d={chevron(h, t)}
              transform={`translate(${-total / 2 + k * step + shift} 0) scale(${(1 + 0.06 * env) * Math.max(0, k0)})`}
              fill={duo ? palette.ink : accentAt(palette, k)}
              opacity={(0.14 + 0.86 * env) * clamp(k0, 0, 1)}
            />
          );
        })}
      </>
    );
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>{body}</g>
      </svg>
    </AbsoluteFill>
  );
}

/** A big chevron cascade in the middle and a tape of arrows along the edge of the safe area. */
function ArrowsDemo(props: ArrowsProps) {
  const { box, width: W, height: H, u, isPortrait } = useClapy();
  const sideways = props.direction === "left" || props.direction === "right";
  const cx = (box.x + box.width / 2) / W;
  if (props.style === "tape") return <Arrows {...props} x={cx} y={(box.y + box.height / 2) / H} />;
  const tape = Math.max(40, props.size * (isPortrait ? 0.4 : 0.36));
  const fit = ((sideways ? box.width : box.height) * 0.72) / u / cascadeLength(props.count);
  const inset = (tape * u) / 2;
  return (
    <AbsoluteFill>
      <Arrows {...props} size={Math.min(props.size, fit)} x={cx} y={(box.y + box.height * (sideways ? 0.44 : 0.5)) / H} />
      <Arrows {...props} style="tape" size={tape} x={(box.x + box.width - inset) / W} y={(box.y + box.height - inset) / H} />
    </AbsoluteFill>
  );
}

export const arrowsEntry = defineEntry<ArrowsProps>({
  id: "mg-arrows",
  category: "motion",
  title: "Flechas en loop",
  description:
    "Chevrones gruesos que se encienden en cascada y avanzan, o una cinta de flechas de borde a borde que corre sin fin. Para «deslizá», «mirá acá» o «seguí».",
  component: ArrowsDemo,
  defaultProps: { direction: "right", count: 4, size: 220, speed: 1, style: "chevron", x: 0.5, y: 0.5 },
  propsDoc: {
    direction: "Hacia dónde apuntan: up, down, left o right.",
    count: "Cantidad de chevrones en la cascada, de 2 a 8 (la cinta no lo usa).",
    size: "Alto de cada chevrón, o grosor de la cinta, en unidades u.",
    speed: "Velocidad: 1 = un pulso cada 1,2 s; 2 = el doble.",
    style: "«chevron»: chevrones en cascada; «tape»: cinta de flechas que corre de borde a borde.",
    x: "Centro horizontal, de 0 a 1 (la cinta lo ignora si corre de costado).",
    y: "Centro vertical, de 0 a 1 (la cinta lo ignora si corre hacia arriba o abajo).",
  },
  durationInFrames: 144,
  stillFrame: 50,
  palette: "amarillo-negro",
  tags: ["flechas", "chevron", "dirección", "swipe", "deslizar", "cinta", "loop"],
  tips: [
    "En vertical, direction «up» cerca del borde de abajo es el clásico «deslizá para ver más».",
    "La cinta (style «tape») funciona como separador o transición: ponela arriba o abajo de un título.",
    "El loop dura 36 cuadros a speed 1: cortá el clip en múltiplos de 36 para que cierre perfecto.",
  ],
});
