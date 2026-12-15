import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle } from "../text/_shared";

export type RecFrameProps = {
  /** Text next to the blinking dot. */
  label: string;
  /** Technical info at the top right ("4K · 30 FPS"). Empty to hide it. */
  info: string;
  /** Where the running timecode starts, in seconds. */
  timecode: number;
  /** Battery level, 0 to 100. */
  battery: number;
  /** Rule-of-thirds grid. */
  grid: boolean;
  /** Center of the focus box, as fractions of the frame (0 to 1). */
  focus: { x: number; y: number };
  sound: boolean;
};

const MONO = fontSpec("mono", true, { weight: 700, tracking: 0.06 });
const SEGMENTS = 12;

function timecodeText(frames: number, fps: number): string {
  const f = Math.max(0, Math.floor(frames));
  const ff = f % fps;
  const s = Math.floor(f / fps);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, ff].map((v) => String(v).padStart(2, "0")).join(":");
}

/** Smooth pseudo-random level (0 to 1) for the audio meter. */
function level(channel: string, frame: number): number {
  const k = Math.floor(frame / 3);
  const t = (frame % 3) / 3;
  const v = mix(random(`${channel}-${k}`), random(`${channel}-${k + 1}`), t);
  return 0.3 + 0.62 * v * v;
}

/**
 * Camera viewfinder: corner brackets, blinking REC dot, running timecode, battery, audio meter
 * and a focus box that hunts and locks. Optional rule-of-thirds grid.
 */
export function RecFrame({ label, info, timecode, battery, grid, focus, sound }: RecFrameProps) {
  const frame = useCurrentFrame();
  const { fps, u, ut, width, height, box, palette, durationInFrames, isPortrait } = useClapy();
  const out = durationInFrames - 16;
  const p = (start: number, dur: number, ease = EASE.out) => progress(frame, start, dur, ease);
  const show = (start: number) => p(start, 14) * (1 - p(out, 12, EASE.in));

  const stroke = 6 * u;
  const L = Math.min(box.width, box.height) * 0.1;
  const brackets = p(0, 18) * (1 - p(out + 2, 12, EASE.in));
  const push = (1 - brackets) * 26 * u;
  const pad = 30 * u;
  const textSize = 28 * ut;
  const dot = accentAt(palette, 0);
  const blinkOn = frame % 30 < 20;
  const level01 = Math.max(0, Math.min(100, Number(battery) || 0)) / 100;
  const bars = Math.max(level01 > 0 ? 1 : 0, Math.ceil(level01 * 4));
  const lowBlink = level01 <= 0.2 && frame % 20 >= 12;

  const pill = (children: ReactNode, style: CSSProperties, start: number) => {
    const a = show(start);
    return (
      <div
        style={{
          position: "absolute",
          display: "flex",
          alignItems: "center",
          gap: 14 * ut,
          height: textSize * 1.9,
          padding: `0 ${16 * ut}px`,
          borderRadius: 10 * ut,
          backgroundColor: alpha(palette.paper, 0.72),
          color: palette.ink,
          opacity: a,
          ...style,
        }}
      >
        {children}
      </div>
    );
  };

  const x0 = box.x;
  const y0 = box.y;
  const x1 = box.x + box.width;
  const y1 = box.y + box.height;
  const corners = [
    `M ${x0 - push} ${y0 + L - push} L ${x0 - push} ${y0 - push} L ${x0 + L - push} ${y0 - push}`,
    `M ${x1 - L + push} ${y0 - push} L ${x1 + push} ${y0 - push} L ${x1 + push} ${y0 + L - push}`,
    `M ${x0 - push} ${y1 - L + push} L ${x0 - push} ${y1 + push} L ${x0 + L - push} ${y1 + push}`,
    `M ${x1 - L + push} ${y1 + push} L ${x1 + push} ${y1 + push} L ${x1 + push} ${y1 - L + push}`,
  ];

  // Focus box on the subject: hunts (in and out) and locks with a small bump.
  const hunt = p(6, 24, EASE.back);
  const lock = Math.sin(Math.PI * p(30, 8, EASE.linear));
  const F = (isPortrait ? 190 : 150) * u * (1 + 0.45 * (1 - hunt) + 0.05 * lock);
  const fx = Number.isFinite(focus?.x) ? focus.x : 0.5;
  const fy = Number.isFinite(focus?.y) ? focus.y : 0.4;
  const cx = Math.min(Math.max(fx * width, box.x + F / 2), box.x + box.width - F / 2);
  const cy = Math.min(Math.max(fy * height, box.y + F / 2), box.y + box.height - F / 2);
  const fl = F * 0.2;
  const focusPaths = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([sx, sy]) => {
    const x = cx + (sx * F) / 2;
    const y = cy + (sy * F) / 2;
    return `M ${x} ${y - sy * fl} L ${x} ${y} L ${x - sx * fl} ${y}`;
  });
  const focusA = show(6) * (0.55 + 0.45 * (frame >= 30 ? 1 : 0.6));
  const gridA = grid ? p(8, 20, EASE.inOut) * (1 - p(out, 12, EASE.in)) : 0;

  const lines = (paths: string[], w: number) => (
    <>
      {paths.map((d, i) => (
        <path key={`u${i}`} d={d} fill="none" stroke={alpha(palette.paper, 0.45)} strokeWidth={w + 4 * u} strokeLinecap="square" />
      ))}
      {paths.map((d, i) => (
        <path key={`i${i}`} d={d} fill="none" stroke={palette.ink} strokeWidth={w} strokeLinecap="square" />
      ))}
    </>
  );

  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {gridA > 0 && (
          <g stroke={alpha(palette.ink, 0.32)} strokeWidth={Math.max(1, 2 * u)}>
            {[1, 2].map((k) => (
              <line
                key={`v${k}`}
                x1={x0 + (box.width * k) / 3}
                x2={x0 + (box.width * k) / 3}
                y1={y0 + box.height * (0.5 - gridA / 2)}
                y2={y0 + box.height * (0.5 + gridA / 2)}
              />
            ))}
            {[1, 2].map((k) => (
              <line
                key={`h${k}`}
                y1={y0 + (box.height * k) / 3}
                y2={y0 + (box.height * k) / 3}
                x1={x0 + box.width * (0.5 - gridA / 2)}
                x2={x0 + box.width * (0.5 + gridA / 2)}
              />
            ))}
          </g>
        )}
        <g opacity={brackets}>{lines(corners, stroke)}</g>
        <g opacity={focusA}>
          {lines(focusPaths, stroke * 0.6)}
          {lines([`M ${cx - 14 * u} ${cy} L ${cx + 14 * u} ${cy}`, `M ${cx} ${cy - 14 * u} L ${cx} ${cy + 14 * u}`], stroke * 0.45)}
        </g>
      </svg>
      {pill(
        <>
          <div
            style={{
              width: textSize * 0.8,
              height: textSize * 0.8,
              borderRadius: "50%",
              backgroundColor: dot,
              opacity: blinkOn ? 1 : 0.15,
              transform: `scale(${p(8, 12, EASE.back)})`,
            }}
          />
          <div style={fontStyle(MONO, textSize)}>{label}</div>
        </>,
        { left: x0 + pad, top: y0 + pad },
        6,
      )}
      {pill(
        <>
          {info && <div style={fontStyle(MONO, textSize * 0.85)}>{info}</div>}
          <svg width={textSize * 1.9} height={textSize} viewBox="0 0 38 20" style={{ opacity: lowBlink ? 0.25 : 1 }}>
            <rect x={1.5} y={1.5} width={31} height={17} rx={3.5} fill="none" stroke={palette.ink} strokeWidth={2.4} />
            <rect x={33.5} y={6.5} width={3} height={7} rx={1} fill={palette.ink} />
            {Array.from({ length: 4 }, (_, i) => (
              <rect key={i} x={4.5 + i * 7} y={4.5} width={5.6} height={11} rx={1} fill={palette.ink} opacity={i < bars ? 1 : 0.18} />
            ))}
          </svg>
        </>,
        { right: width - x1 + pad, top: y0 + pad },
        8,
      )}
      {pill(<div style={fontStyle(MONO, textSize)}>{timecodeText(Math.round((Number(timecode) || 0) * fps) + frame, fps)}</div>, { left: x0 + pad, bottom: height - y1 + pad }, 10)}
      {pill(
        <div style={{ display: "flex", flexDirection: "column", gap: 6 * u }}>
          {["L", "R"].map((ch) => {
            const lit = Math.round(level(ch, frame) * SEGMENTS * show(12));
            return (
              <div key={ch} style={{ display: "flex", alignItems: "center", gap: 3 * u }}>
                <div style={{ ...fontStyle(MONO, textSize * 0.55), width: textSize * 0.6 }}>{ch}</div>
                {Array.from({ length: SEGMENTS }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 9 * ut,
                      height: 9 * ut,
                      borderRadius: 2 * u,
                      backgroundColor: i < lit ? (i >= SEGMENTS - 2 ? accentAt(palette, 1) : palette.ink) : alpha(palette.ink, 0.2),
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>,
        { right: width - x1 + pad, bottom: height - y1 + pad },
        12,
      )}
      <Sfx name="click" at={0} volume={0.6} enabled={sound} />
      <Sfx name="tick" at={30} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

function RecFrameDemo(props: RecFrameProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <RecFrame {...props} />
    </AbsoluteFill>
  );
}

export const recFrameEntry = defineEntry<RecFrameProps>({
  id: "ov-rec-frame",
  category: "overlays",
  title: "Visor de cámara (REC)",
  description:
    "Interfaz de cámara sobre la imagen: esquinas, punto de REC que titila, código de tiempo corriendo, batería, vúmetro y un recuadro de foco que busca y engancha. Con grilla de tercios opcional.",
  component: RecFrameDemo,
  defaultProps: { label: "REC", info: "4K · 30 FPS", timecode: 754, battery: 75, grid: false, focus: { x: 0.5, y: 0.4 }, sound: true },
  propsDoc: {
    label: "Texto junto al punto que titila (REC, EN VIVO...).",
    info: "Datos técnicos arriba a la derecha. Vacío para mostrar solo la batería.",
    timecode: "Segundo en el que arranca el código de tiempo (754 = 00:12:34).",
    battery: "Nivel de batería de 0 a 100; con 20 o menos titila.",
    grid: "Si muestra la grilla de tercios.",
    focus: "Centro del recuadro de foco en fracciones del cuadro ({ x: 0.5, y: 0.4 } = sobre la cara de alguien centrado).",
    sound: "Si suena el clic de grabar y el tic del foco.",
  },
  durationInFrames: 150,
  stillFrame: 60,
  palette: "rojo-negro",
  sounds: ["click", "tick"],
  tags: ["cámara", "rec", "visor", "grabación", "vlog", "timecode"],
  tips: [
    "Ideal para un detrás de escena o un vlog: da sensación de «esto se está grabando ahora».",
    "Con grid en true ayuda a explicar encuadre y regla de tercios.",
    "Con paletas rojas el punto de REC queda clásico; con otras toma el color de acento.",
  ],
});
