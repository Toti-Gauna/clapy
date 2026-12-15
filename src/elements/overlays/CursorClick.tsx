import { useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle } from "../text/_shared";
import { useDemoAnchor } from "./_shared";

export type CursorTarget = {
  /** Point to click, in fractions of the frame (0 to 1). */
  x: number;
  y: number;
  /** Small label shown after the click. Empty for none. */
  label: string;
};

export type CursorClickProps = {
  targets: CursorTarget[];
  cursor: "flecha" | "mano";
  sound: boolean;
};

const LABEL = fontSpec("ui", false, { weight: 800, tracking: -0.01 });
const START = 8;
const TRAVEL = 22;
const DWELL = 4;
const STEP = 38;

const CURSORS = {
  flecha: {
    hot: [3, 2],
    body: "M3 2 L3 20 L8 15 L11.5 22 L14.5 20.5 L11 13.5 L18 13.5 Z",
    details: [] as string[],
  },
  mano: {
    hot: [9.5, 1.7],
    body:
      "M8 3 C8 1.2 11 1.2 11 3 L11 9 C11 7.6 14 7.6 14 9.2 L14 10 C14 8.8 17 8.8 17 10.4 L17 11 C17 10 19.6 10 19.6 11.6 L19.6 16 C19.6 19.5 17.5 22 14 22 L11.5 22 C9.5 22 8.4 21.2 7.3 19.8 L3.6 14.6 C2.8 13.4 4.4 11.8 5.6 12.8 L8 15 Z",
    details: ["M11 9 L11 12.6", "M14 10 L14 12.8", "M17 11 L17 13"],
  },
};

type Pt = { x: number; y: number };

function bezier(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const k = 1 - t;
  return { x: k * k * a.x + 2 * k * t * c.x + t * t * b.x, y: k * k * a.y + 2 * k * t * c.y + t * t * b.y };
}

/**
 * A cursor that travels on soft curves to each target and clicks: it dips, a ripple spreads and
 * a click sounds. Each click can show a small label.
 */
export function CursorClick({ targets, cursor, sound }: CursorClickProps) {
  const frame = useCurrentFrame();
  const { u, ut, width, height, palette, durationInFrames } = useClapy();
  const kind = cursor === "mano" ? CURSORS.mano : CURSORS.flecha;
  const pts: Pt[] = (targets ?? [])
    .filter((t) => t && Number.isFinite(Number(t.x)) && Number.isFinite(Number(t.y)))
    .map((t) => ({ x: Number(t.x) * width, y: Number(t.y) * height }));
  const labels = (targets ?? []).map((t) => String(t?.label ?? ""));
  const n = pts.length;
  const out = durationInFrames - 14;
  const p = (start: number, dur: number, ease = EASE.out) => progress(frame, start, dur, ease);

  // Enters a little below and to the right of the first target.
  const first = pts[0] ?? { x: width / 2, y: height / 2 };
  const from: Pt = {
    x: Math.min(width * 0.88, Math.max(width * 0.12, first.x + width * 0.22)),
    y: Math.min(height * 0.86, Math.max(height * 0.14, first.y + height * 0.28)),
  };
  const path = [from, ...pts];
  const control = (i: number): Pt => {
    const a = path[i];
    const b = path[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const bend = 0.22 * (i % 2 === 0 ? 1 : -1);
    return { x: (a.x + b.x) / 2 - dy * bend, y: (a.y + b.y) / 2 + dx * bend };
  };
  const at = (f: number): Pt => {
    let pos = from;
    for (let i = 0; i < n; i++) {
      const s = START + i * STEP;
      if (f < s) break;
      pos = bezier(path[i], control(i), path[i + 1], progress(f, s, TRAVEL, EASE.inOut));
    }
    return pos;
  };
  const pos = at(frame);
  const prev = at(frame - 1);
  const tilt = Math.max(-8, Math.min(8, ((pos.x - prev.x) / u) * 0.15));
  const pressAt = (i: number) => START + i * STEP + TRAVEL + DWELL;

  let press = 0;
  for (let i = 0; i < n; i++) {
    const t = pressAt(i);
    press += 0.16 * p(t, 3) * (1 - p(t + 3, 9, EASE.back));
  }
  const enter = p(0, 10);
  const leave = p(out, 12, EASE.in);
  const S = 60 * u;
  const k = S / 24;
  const colorOf = (i: number) => (palette.kind === "multi" ? accentAt(palette, i) : palette.ink);
  const labelSize = 30 * ut;

  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {pts.map((pt, i) => {
          const t = pressAt(i);
          if (frame < t || frame > t + 26) return null;
          const r1 = p(t, 20);
          const r2 = p(t + 4, 18);
          const flash = p(t, 10);
          // Two rings in contrasting colors, so the click reads on light and dark screens alike.
          const ringA = colorOf(i);
          const ringB = palette.kind === "multi" ? palette.ink : palette.paper;
          return (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r={(14 + 40 * flash) * u} fill={ringA} opacity={0.35 * (1 - flash)} />
              <circle cx={pt.x} cy={pt.y} r={(18 + 74 * r1) * u} fill="none" stroke={ringB} strokeWidth={(12 * (1 - r1) + 2) * u} opacity={0.9 * (1 - r1)} />
              <circle cx={pt.x} cy={pt.y} r={(18 + 74 * r1) * u} fill="none" stroke={ringA} strokeWidth={(7 * (1 - r1) + 1) * u} opacity={1 - r1} />
              {frame >= t + 4 && (
                <circle cx={pt.x} cy={pt.y} r={(10 + 46 * r2) * u} fill="none" stroke={ringA} strokeWidth={(6 * (1 - r2) + 1) * u} opacity={1 - r2} />
              )}
            </g>
          );
        })}
      </svg>
      {pts.map((pt, i) => {
        const text = labels[i];
        if (!text) return null;
        const t = pressAt(i);
        const nextMove = i + 1 < n ? START + (i + 1) * STEP : out - 4;
        const a = p(t + 2, 12, EASE.back) * (1 - p(nextMove, 8, EASE.in));
        if (a <= 0) return null;
        const left = pt.x < width * 0.68;
        return (
          <div
            key={i}
            style={{
              ...fontStyle(LABEL, labelSize),
              position: "absolute",
              top: pt.y + 40 * u,
              ...(left ? { left: pt.x + 34 * u } : { right: width - pt.x + 26 * u }),
              padding: `${12 * ut}px ${20 * ut}px`,
              borderRadius: 40 * ut,
              backgroundColor: palette.ink,
              color: palette.paper,
              transform: `scale(${Math.max(0, a)})`,
              transformOrigin: left ? "left top" : "right top",
            }}
          >
            {text}
          </div>
        );
      })}
      <svg
        viewBox="0 0 24 24"
        width={S}
        height={S}
        style={{
          position: "absolute",
          left: pos.x - kind.hot[0] * k,
          top: pos.y - kind.hot[1] * k,
          overflow: "visible",
          opacity: Math.min(1, enter * 1.5) * (1 - leave),
          transform: `rotate(${tilt}deg) scale(${(0.6 + 0.4 * enter) * (1 - press) * (1 - 0.3 * leave)})`,
          transformOrigin: `${kind.hot[0] * k}px ${kind.hot[1] * k}px`,
        }}
      >
        <path d={kind.body} fill={palette.ink} stroke={palette.paper} strokeWidth={1.4} strokeLinejoin="round" />
        {kind.details.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={palette.paper} strokeWidth={1} strokeLinecap="round" />
        ))}
      </svg>
      {pts.map((_, i) => (
        <Sfx key={i} name="click" at={pressAt(i)} volume={0.7} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

const DEMO_TARGETS: CursorTarget[] = [
  { x: 0.2, y: 0.6, label: "Abrir" },
  { x: 0.8, y: 0.6, label: "" },
  { x: 0.955, y: 0.148, label: "" },
];

const sameTargets = (a: CursorTarget[] | undefined, b: CursorTarget[]) =>
  !!a && a.length === b.length && a.every((t, i) => t.x === b[i].x && t.y === b[i].y && t.label === b[i].label);

function CursorClickDemo(props: CursorClickProps) {
  const ref = useRef<HTMLDivElement>(null);
  // With the default targets, the first click lands on FakeScreen's "Abrir" button wherever the preset puts it.
  const open = useDemoAnchor(ref, ".fs-open");
  const targets =
    open && sameTargets(props.targets, DEMO_TARGETS)
      ? [{ ...DEMO_TARGETS[0], x: open.x + open.w * 0.5, y: open.y + open.h * 0.6 }, ...DEMO_TARGETS.slice(1)]
      : props.targets;
  return (
    <AbsoluteFill ref={ref}>
      {/* The demo screen has its own wandering cursor: hide it so only ours is seen. */}
      <style>{".clapy-cursor-demo svg { display: none; }"}</style>
      <AbsoluteFill className="clapy-cursor-demo">
        <FakeScreen />
      </AbsoluteFill>
      <CursorClick {...props} targets={targets} />
    </AbsoluteFill>
  );
}

export const cursorClickEntry = defineEntry<CursorClickProps>({
  id: "ov-cursor-click",
  category: "overlays",
  title: "Cursor con clics",
  description:
    "Un cursor que viaja en curvas suaves hasta cada punto y hace clic: se hunde, sale una onda y suena el clic. Cada clic puede mostrar una etiqueta. Para tutoriales sobre grabaciones de pantalla.",
  component: CursorClickDemo,
  defaultProps: {
    targets: DEMO_TARGETS,
    cursor: "flecha",
    sound: true,
  },
  propsDoc: {
    targets:
      "Lista de clics { x, y, label }: x e y van de 0 a 1 (fracción del ancho y del alto del cuadro). label es una etiqueta opcional que aparece después del clic.",
    cursor: "flecha (puntero clásico) o mano (dedo índice).",
    sound: "Si suena un clic en cada punto.",
  },
  durationInFrames: 165,
  stillFrame: 42,
  palette: "violeta-crema",
  sounds: ["click"],
  tags: ["cursor", "clic", "tutorial", "grabación de pantalla", "mouse"],
  tips: [
    "Para ubicar los puntos, pausá la grabación y medí: x = posición horizontal / ancho, y = posición vertical / alto.",
    "Cada clic usa poco más de un segundo; si tenés muchos, alargá la duración del elemento.",
    "Si tu grabación ya muestra el cursor real, usá este solo para remarcar los clics importantes.",
  ],
});
