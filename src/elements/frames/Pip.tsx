import { Children, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera, FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, mix, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { accentOn, darkest, Slot, useLife } from "./_shared";

export type PipProps = {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  shape: "circle" | "rounded";
  /** Size of the bubble: 1 is the default, 0.7 smaller, 1.3 bigger. */
  size: number;
  sound: boolean;
};

/**
 * Picture-in-picture: the first child fills the frame (a screen recording) and the second goes
 * in a camera bubble (circle or rounded rectangle) in a corner of the safe area, with an accent
 * ring that draws itself in. The bubble pops in and leaves at the end of its Sequence.
 */
export function Pip({ position, shape, size, sound, children }: PipProps & { children?: ReactNode }) {
  const { frame, leave, exitAt } = useLife(20, 14);
  const { fps, u, safe, width, height, palette, isPortrait, isSquare } = useClapy();
  const [main, cam] = Children.toArray(children);

  const base = (isPortrait ? 400 : isSquare ? 340 : 320) * u * Math.max(0.3, size);
  const bw = shape === "circle" ? base : base * 1.18;
  const bh = shape === "circle" ? base : base * 0.9;
  const radius = shape === "circle" ? bw / 2 : 34 * u;
  const ringGap = 12 * u;
  const ringW = 6 * u;
  const pad = ringGap + ringW;
  const left = position.endsWith("left");
  const top = position.startsWith("top");
  const x = left ? safe.left + pad : width - safe.right - pad - bw;
  const y = top ? safe.top + pad : height - safe.bottom - pad - bh;

  // Motion.
  const s = pop(frame, fps, 6, { damping: 12, stiffness: 140 }) * (1 - leave);
  const draw = progress(frame, 12, 26, EASE.out) * (1 - progress(frame, exitAt - 4, 12, EASE.in));
  const wave = progress(frame, 12, 26, EASE.out);
  const inner = mix(1.25, 1, progress(frame, 6, 30, EASE.out));
  const ring = accentOn(palette, 0);
  // A thin contrasting keyline around the ring, so it reads on light and dark footage alike.
  const halo = palette.kind === "multi" ? darkest(palette) : onColor(palette, ring);
  const keyline = 2.5 * u;
  const runner = palette.kind === "multi" ? accentOn(palette, 2) : palette.paper;

  // Ring geometry (SVG around the bubble).
  const rw = bw + ringGap * 2 + ringW;
  const rh = bh + ringGap * 2 + ringW;
  const rr = radius + ringGap + ringW / 2;
  const ringShape = (props: Record<string, unknown>) =>
    shape === "circle" ? (
      <circle cx={rw / 2 + ringW / 2} cy={rh / 2 + ringW / 2} r={rw / 2} pathLength={1} {...props} />
    ) : (
      <rect x={ringW / 2} y={ringW / 2} width={rw} height={rh} rx={rr} pathLength={1} {...props} />
    );

  return (
    <AbsoluteFill>
      <AbsoluteFill>{main}</AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: x - ringGap - ringW,
          top: y - ringGap - ringW,
          width: rw + ringW,
          height: rh + ringW,
          transform: `scale(${s})`,
          transformOrigin: `${left ? "0%" : "100%"} ${top ? "0%" : "100%"}`,
        }}
      >
        {/* Landing wave (with its keyline). */}
        {[halo, ring].map((c, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              inset: k === 0 ? -keyline : 0,
              borderRadius: shape === "circle" ? "50%" : rr + (k === 0 ? keyline : 0),
              border: `${ringW + (k === 0 ? keyline * 2 : 0)}px solid ${c}`,
              opacity: (1 - wave) * 0.8 * (wave > 0 ? 1 : 0),
              transform: `scale(${1 + wave * 0.35})`,
            }}
          />
        ))}
        <Slot style={{ left: ringGap + ringW, top: ringGap + ringW, width: bw, height: bh, backgroundColor: palette.ink }} radius={radius}>
          <AbsoluteFill style={{ transform: `scale(${inner})` }}>{cam}</AbsoluteFill>
        </Slot>
        <svg width={rw + ringW} height={rh + ringW} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {[halo, ring].map((c, k) => (
            <g key={k}>
              {ringShape({
                fill: "none",
                stroke: c,
                strokeWidth: ringW + (k === 0 ? keyline * 2 : 0),
                strokeDasharray: `${draw} 1`,
                strokeLinecap: "round",
                opacity: draw > 0.001 ? 1 : 0,
                transform: shape === "circle" ? `rotate(-90 ${rw / 2 + ringW / 2} ${rh / 2 + ringW / 2})` : undefined,
              })}
            </g>
          ))}
          {ringShape({
            fill: "none",
            stroke: runner,
            strokeWidth: ringW * 0.5,
            strokeDasharray: "0.06 0.94",
            strokeDashoffset: -frame / 75,
            strokeLinecap: "round",
            opacity: draw >= 0.999 ? 0.9 : 0,
          })}
        </svg>
        {/* Live dot. */}
        <div
          style={{
            position: "absolute",
            left: shape === "circle" ? rw * 0.5 + ringW / 2 + (rw / 2) * Math.cos(-Math.PI / 4) - 11 * u : ringW + ringGap + 10 * u,
            top: shape === "circle" ? rh * 0.5 + ringW / 2 + (rh / 2) * Math.sin(-Math.PI / 4) - 11 * u : ringW + ringGap + 10 * u,
            width: 22 * u,
            height: 22 * u,
            borderRadius: "50%",
            backgroundColor: ring,
            border: `${4 * u}px solid ${palette.paper}`,
            transform: `scale(${pop(frame, fps, 30)})`,
            opacity: 0.55 + 0.45 * Math.abs(Math.cos(frame / 12)),
          }}
        />
      </div>
      <Sfx name="pop" at={6} volume={0.6} enabled={sound} />
      <Sfx name="swish-up" at={12} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

function PipDemo(props: PipProps) {
  const frame = useCurrentFrame();
  const { isLandscape } = useClapy();
  return (
    <Pip {...props}>
      <FakeScreen chrome={isLandscape} taskbar={isLandscape} scroll={progress(frame, 60, 50, EASE.inOut) * 0.4} />
      <FakeCamera />
    </Pip>
  );
}

export const pipEntry = defineEntry<PipProps>({
  id: "fr-pip",
  category: "frames",
  title: "Cámara en burbuja (PiP)",
  description:
    "La grabación de pantalla a cuadro completo y tu cámara en una burbuja (círculo o rectángulo redondeado) en una esquina del área segura, con un aro de acento que se dibuja solo.",
  component: PipDemo,
  defaultProps: { position: "bottom-right", shape: "circle", size: 1, sound: true },
  propsDoc: {
    position: "Esquina de la burbuja: top-left, top-right, bottom-left o bottom-right (siempre dentro del área segura).",
    shape: "Forma de la burbuja: circle (círculo) o rounded (rectángulo redondeado).",
    size: "Tamaño de la burbuja: 1 es el normal, 0,7 más chica, 1,3 más grande.",
    sound: "Si suena un «pop» cuando aparece la burbuja y un «swish» con el aro.",
  },
  durationInFrames: 150,
  stillFrame: 70,
  palette: "cian-negro",
  sounds: ["pop", "swish-up"],
  tags: ["pip", "cámara", "burbuja", "webcam", "tutorial", "grabación de pantalla"],
  tips: [
    "Pasale dos hijos: primero la pantalla y después la cámara. <Pip><OffthreadVideo src={pantalla} /><OffthreadVideo src={camara} /></Pip>.",
    "En vertical usá bottom-left o top-left: abajo a la derecha están los botones de TikTok y Reels (igual queda dentro del área segura).",
    "Para tutoriales largos, poné el Pip en un Sequence por bloque: la burbuja entra y sale sola en cada uno.",
  ],
});
