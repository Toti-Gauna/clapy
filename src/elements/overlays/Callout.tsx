import { useId, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { fitSize, fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { sameRect, useDemoAnchor, type FrameRect } from "./_shared";

export type CalloutProps = {
  /** Region to point at, in fractions of the frame (0 to 1). */
  target: { x: number; y: number; w: number; h: number };
  shape: "circulo" | "rectangulo";
  label: string;
  /** Where the label goes: auto picks the side with more room. */
  side: "auto" | "left" | "right";
  /** Darkens everything except the target. */
  dim: boolean;
  sound: boolean;
};

/** Highlights a region of a screen recording and points at it with a line and a label. */
export function Callout({ target, shape, label, side, dim, sound }: CalloutProps) {
  const frame = useCurrentFrame();
  const { width, height, u, ut, box, palette, durationInFrames } = useClapy();
  const ready = useFontsReady();
  const maskId = `clapy-callout-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const t = target ?? { x: 0.4, y: 0.4, w: 0.2, h: 0.2 };
  const tx = t.x * width;
  const ty = t.y * height;
  const tw = Math.max(4, t.w * width);
  const th = Math.max(4, t.h * height);
  const cx = tx + tw / 2;
  const cy = ty + th / 2;
  const isCircle = shape === "circulo";
  const pad = 16 * u;
  const rx = isCircle ? (tw / 2) * 1.22 + pad : tw / 2 + pad;
  const ry = isCircle ? (th / 2) * 1.3 + pad : th / 2 + pad;
  const radius = Math.min(22 * u, ry);
  const stroke = 6 * u;
  const color = accentAt(palette, 0);
  const out = durationInFrames - 18;

  // Label geometry: a diagonal then a horizontal run, toward the side with more room.
  const labelFont = fontSpec("ui", false, { weight: 800, tracking: -0.015 });
  const room = { right: box.x + box.width - (cx + rx), left: cx - rx - box.x };
  const goRight = side === "right" ? true : side === "left" ? false : room.right >= room.left;
  const up = cy - ry - 150 * u > box.y;
  const dir = goRight ? 1 : -1;
  const vdir = up ? -1 : 1;
  // Where the line leaves the shape: on the ellipse at 38°, or on the side of the rectangle.
  const a = (38 * Math.PI) / 180;
  const ax = isCircle ? cx + dir * rx * Math.cos(a) : cx + dir * rx;
  const ay = isCircle ? cy + vdir * ry * Math.sin(a) : cy + vdir * ry * 0.3;
  const diag = 70 * u;
  const ex = ax + dir * diag;
  const ey = ay + vdir * diag;
  const run = 54 * u;
  const lx = ex + dir * run;
  const available = goRight ? box.x + box.width - lx : lx - box.x;
  const fontSize = fitSize(label, labelFont, Math.max(80 * u, available - 50 * ut), 34 * ut, ready);
  const labelW = (textWidth100(label, labelFont, ready) * fontSize) / 100 + 44 * ut;
  const labelH = fontSize * 1.9;
  const labelTop = Math.max(box.y, Math.min(box.y + box.height - labelH, ey - labelH / 2));

  const enter = progress(frame, 0, 14, EASE.out);
  const shapeDraw = progress(frame, 4, 20, EASE.inOut) * (1 - progress(frame, out + 4, 12, EASE.in));
  const settle = 1 + 0.14 * (1 - progress(frame, 4, 22, EASE.out));
  const dot = progress(frame, 18, 10, EASE.back) * (1 - progress(frame, out + 6, 8, EASE.in));
  const line = progress(frame, 20, 14, EASE.inOut) * (1 - progress(frame, out, 10, EASE.in));
  const tag = progress(frame, 30, 14, EASE.out) * (1 - progress(frame, out - 4, 10, EASE.in));
  const dimIn = (dim ? 1 : 0) * enter * (1 - progress(frame, out + 4, 14, EASE.in));
  const pulseT = frame >= 30 && frame < out ? ((frame - 30) % 36) / 36 : -1;

  const shapePath = isCircle
    ? `M ${cx} ${cy - ry} A ${rx} ${ry} 0 1 1 ${cx} ${cy + ry} A ${rx} ${ry} 0 1 1 ${cx} ${cy - ry}`
    : roundedRect(cx - rx, cy - ry, rx * 2, ry * 2, radius);
  const leader = `M ${ax} ${ay} L ${ex} ${ey} L ${lx} ${ey}`;

  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={width} height={height} fill="white" />
            {isCircle ? (
              <ellipse cx={cx} cy={cy} rx={rx * settle} ry={ry * settle} fill="black" />
            ) : (
              <path d={roundedRect(cx - rx * settle, cy - ry * settle, rx * 2 * settle, ry * 2 * settle, radius)} fill="black" />
            )}
          </mask>
        </defs>
        {dimIn > 0 && <rect x={0} y={0} width={width} height={height} fill={alpha(palette.paper, 0.56 * dimIn)} mask={`url(#${maskId})`} />}
        {pulseT >= 0 && (
          <path
            d={shapePath}
            fill="none"
            stroke={color}
            strokeWidth={stroke * 0.7}
            opacity={0.55 * (1 - pulseT)}
            transform={`translate(${cx} ${cy}) scale(${1 + 0.18 * pulseT}) translate(${-cx} ${-cy})`}
          />
        )}
        <path
          d={shapePath}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - shapeDraw}
          opacity={shapeDraw > 0.001 ? 1 : 0}
          transform={`translate(${cx} ${cy}) scale(${settle}) translate(${-cx} ${-cy})`}
        />
        <path
          d={leader}
          fill="none"
          stroke={color}
          strokeWidth={stroke * 0.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - line}
          opacity={line > 0.001 ? 1 : 0}
        />
        <circle cx={ax} cy={ay} r={9 * u * dot} fill={color} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: labelTop,
          height: labelH,
          ...(goRight ? { left: lx } : { left: lx - labelW }),
          width: labelW,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: labelH / 2,
          backgroundColor: color,
          color: onColor(palette, color),
          clipPath: goRight ? `inset(0 ${(1 - tag) * 100}% 0 0 round ${labelH / 2}px)` : `inset(0 0 0 ${(1 - tag) * 100}% round ${labelH / 2}px)`,
        }}
      >
        <div style={{ ...fontStyle(labelFont, fontSize), transform: `translateX(${(1 - tag) * (goRight ? -30 : 30) * u}px)` }}>{label}</div>
      </div>
      <Sfx name="swoosh" at={4} volume={0.35} enabled={sound} />
      <Sfx name="pop" at={30} volume={0.55} enabled={sound} />
    </AbsoluteFill>
  );
}

/** A rounded rectangle as a single path, starting at the top center and running clockwise. */
function roundedRect(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  const mx = x + w / 2;
  return [
    `M ${mx} ${y}`,
    `H ${x + w - rr}`,
    `A ${rr} ${rr} 0 0 1 ${x + w} ${y + rr}`,
    `V ${y + h - rr}`,
    `A ${rr} ${rr} 0 0 1 ${x + w - rr} ${y + h}`,
    `H ${x + rr}`,
    `A ${rr} ${rr} 0 0 1 ${x} ${y + h - rr}`,
    `V ${y + rr}`,
    `A ${rr} ${rr} 0 0 1 ${x + rr} ${y}`,
    "Z",
  ].join(" ");
}

const DEMO_TARGET: FrameRect = { x: 0.052, y: 0.385, w: 0.135, h: 0.075 };

function CalloutDemo(props: CalloutProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The demo aims at FakeScreen's "Abrir" button wherever the preset puts it; a target you pass wins.
  const anchor = useDemoAnchor(ref, ".fs-open");
  const target = anchor && sameRect(props.target, DEMO_TARGET) ? anchor : props.target;
  return (
    <AbsoluteFill ref={ref}>
      <FakeScreen />
      <Callout {...props} target={target} />
    </AbsoluteFill>
  );
}

export const calloutEntry = defineEntry<CalloutProps>({
  id: "ov-callout",
  category: "overlays",
  title: "Señalador",
  description:
    "Resalta una zona de una grabación de pantalla con un círculo o un rectángulo que se dibuja, oscurece el resto si querés y señala con una línea hasta una etiqueta. Para mostrar dónde hacer clic.",
  component: CalloutDemo,
  defaultProps: {
    target: DEMO_TARGET,
    shape: "rectangulo",
    label: "Hacé clic acá",
    side: "auto",
    dim: true,
    sound: true,
  },
  propsDoc: {
    target: "Zona a resaltar en fracciones del cuadro: { x, y, w, h } de 0 a 1 (x e y son la esquina de arriba a la izquierda).",
    shape: "Forma del resaltado: circulo (elipse) o rectangulo (con esquinas redondeadas).",
    label: "Texto de la etiqueta. Si no entra, la letra se achica.",
    side: "Lado de la etiqueta: auto (el que tenga más lugar), left o right.",
    dim: "Si oscurece todo menos la zona resaltada (efecto reflector).",
    sound: "Si suena un swoosh al dibujarse y un «pop» con la etiqueta.",
  },
  durationInFrames: 120,
  stillFrame: 60,
  palette: "amarillo-negro",
  sounds: ["swoosh", "pop"],
  tags: ["señalador", "callout", "resaltar", "tutorial", "grabación de pantalla"],
  tips: [
    "Medí la zona sobre un cuadro de tu grabación: x = izquierda / ancho, y = arriba / alto.",
    "Con dim el ojo va directo al lugar; sin dim queda más liviano para varias marcas seguidas.",
    "Combinalo con ov-cursor-click: primero señalás, después el cursor hace clic.",
  ],
});
