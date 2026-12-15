import { evolvePath } from "@remotion/paths";
import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { clamp, mod, seg } from "./_shared";

export const ICON_NAMES = ["play", "heart", "star", "check", "bolt", "bell", "plus"] as const;
export type IconName = (typeof ICON_NAMES)[number];

export type IconPopProps = {
  /** Icons, in order: play, heart, star, check, bolt, bell, plus. */
  icons: IconName[];
  /** Diameter of each badge, in u. */
  size: number;
  /** Frame of the first pop. */
  delay: number;
  /** Frames between one pop and the next. */
  stagger: number;
  /** Shape behind each icon. */
  badge: "circle" | "square" | "none";
  /** Frame where they leave (-1: they stay). */
  exitAt: number;
  sound: boolean;
};

// Icons drawn in a 100 × 100 box centered on 50,50.
const STAR = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 36 : 15;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(53 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
})();
const PLAY = "M 38 27 L 75 50 L 38 73 Z";
const HEART =
  "M 50 80 C 50 80 16 60 16 38 C 16 26 25 18 35 18 C 42 18 47 22 50 28 C 53 22 58 18 65 18 C 75 18 84 26 84 38 C 84 60 50 80 50 80 Z";
const CHECK = "M 27 52 L 43 68 L 75 33";
const BOLT = "M 58 14 L 29 56 L 47 56 L 41 86 L 71 42 L 53 42 Z";
const BELL = "M 50 21 C 37 21 31 32 31 45 L 31 58 L 24 67 L 76 67 L 69 58 L 69 45 C 69 32 63 21 50 21 Z";
const PLUS = "M 43 24 H 57 V 43 H 76 V 57 H 57 V 76 H 43 V 57 H 24 V 43 H 43 Z";

/** Bell-shaped bump: 0 → 1 → 0 while t goes from a to b. */
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));

/**
 * One icon with its little loop of life: the play button nudges forward, the heart beats twice,
 * the star and the plus turn one step, the bolt flickers, the bell swings. `t` = frames since
 * the pop.
 */
function Glyph({ name, t, color }: { name: IconName; t: number; color: string }): ReactNode {
  const beat = t - 22;
  const b = beat < 0 ? -1 : mod(beat, 50);
  const turns = beat < 0 ? 0 : Math.floor(beat / 50);
  const stroke = { stroke: color, strokeWidth: 6, strokeLinejoin: "round" as const };
  switch (name) {
    case "play": {
      const nudge = b < 0 ? 0 : 7 * (seg(b, 0, 5, EASE.out) - seg(b, 5, 18, EASE.inOut));
      return <path d={PLAY} fill={color} {...stroke} transform={`translate(${nudge} 0)`} />;
    }
    case "heart": {
      const k = 1 + 0.15 * bump(b, 0, 8) + 0.1 * bump(b, 10, 19);
      return <path d={HEART} fill={color} transform={`translate(50 49) scale(${k}) translate(-50 -49)`} />;
    }
    case "star": {
      const a = 72 * (turns + (b < 0 ? 0 : seg(b, 0, 16, EASE.back)));
      return <path d={STAR} fill={color} {...stroke} strokeWidth={4} transform={`rotate(${a} 50 53)`} />;
    }
    case "check": {
      const draw = evolvePath(seg(t, 3, 13, EASE.out), CHECK);
      const k = 1 + 0.08 * bump(b, 0, 10);
      return (
        <path
          d={CHECK}
          fill="none"
          stroke={color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={draw.strokeDasharray}
          strokeDashoffset={draw.strokeDashoffset}
          transform={`translate(50 50) scale(${k}) translate(-50 -50)`}
        />
      );
    }
    case "bolt": {
      const shake = b >= 0 && b < 14 ? 4 * Math.sin(b * 2.3) * (1 - b / 14) : 0;
      const flicker = b >= 2 && b < 6 ? 0.35 : 1;
      return <path d={BOLT} fill={color} {...stroke} strokeWidth={3} opacity={flicker} transform={`translate(${shake} 0)`} />;
    }
    case "bell": {
      const swing = b < 0 ? 0 : 18 * Math.sin(b * 0.55) * Math.exp(-b / 9);
      const clapper = b < 0 ? 0 : 7 * Math.sin(b * 0.55 - 0.9) * Math.exp(-b / 8);
      return (
        <g transform={`rotate(${swing} 50 17)`}>
          <circle cx={50} cy={19} r={5} fill={color} />
          <path d={BELL} fill={color} {...stroke} strokeWidth={3} />
          <circle cx={50 + clapper} cy={75} r={7} fill={color} />
        </g>
      );
    }
    case "plus": {
      const a = 90 * (turns + (b < 0 ? 0 : seg(b, 0, 16, EASE.back)));
      return <path d={PLUS} fill={color} transform={`rotate(${a} 50 50)`} />;
    }
    default:
      return null;
  }
}

/**
 * Geometric icons that pop in one after the other with springs (each with a ring and sparks),
 * then stay alive with a small loop of their own. One row in landscape, two rows otherwise.
 */
export function IconPop({
  icons = [...ICON_NAMES],
  size = 170,
  delay = 6,
  stagger = 6,
  badge = "circle",
  exitAt = -1,
  sound = true,
}: Partial<IconPopProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette, box, isLandscape } = useClapy();
  const duo = palette.kind === "duo";
  const list = icons.filter((n) => (ICON_NAMES as readonly string[]).includes(n));
  const perRow = isLandscape ? list.length : Math.min(4, list.length);
  const rows = Math.max(1, Math.ceil(list.length / Math.max(1, perRow)));
  const pitch = 1.4;
  const s = Math.min(size * u, box.width / (perRow * pitch), box.height / (rows * pitch + 0.4));
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {list.map((name, i) => {
          const row = Math.floor(i / perRow);
          const inRow = Math.min(perRow, list.length - row * perRow);
          const col = i - row * perRow;
          const x = cx + (col - (inRow - 1) / 2) * s * pitch;
          const y = cy + (row - (rows - 1) / 2) * s * pitch;
          const at = delay + i * stagger;
          if (frame < at) return null;
          const color = duo ? palette.ink : accentAt(palette, i);
          const glyph = badge === "none" ? color : onColor(palette, color);
          const k = pop(frame, fps, at, { damping: 9, stiffness: 210 });
          const kIcon = pop(frame, fps, at + 4, { damping: 10, stiffness: 240 });
          const out = exitAt >= 0 ? progress(frame, exitAt + i * 2, 10, EASE.in) : 0;
          const ring = progress(frame, at + 1, 14, EASE.out);
          const head = progress(frame, at + 2, 8, EASE.out);
          const tail = progress(frame, at + 4, 11, EASE.inOut);
          const scale = k * (1 - out);
          const iconBox = badge === "none" ? s * 0.92 : s * 0.62;
          return (
            <g key={`${name}-${i}`}>
              {ring < 1 && out === 0 ? (
                <circle cx={x} cy={y} r={s * (0.5 + 0.34 * ring)} fill="none" stroke={color} strokeWidth={7 * u * (1 - ring)} />
              ) : null}
              {tail < 1 && out === 0
                ? Array.from({ length: 8 }, (_, j) => {
                    const a = ((j + 0.5) / 8) * Math.PI * 2;
                    const r0 = s * (0.62 + 0.3 * tail);
                    const r1 = s * (0.62 + 0.3 * head);
                    return (
                      <line
                        key={j}
                        x1={x + Math.cos(a) * r0}
                        y1={y + Math.sin(a) * r0}
                        x2={x + Math.cos(a) * r1}
                        y2={y + Math.sin(a) * r1}
                        stroke={color}
                        strokeWidth={5 * u}
                        strokeLinecap="round"
                      />
                    );
                  })
                : null}
              <g transform={`translate(${x} ${y}) rotate(${(1 - k) * -30 + out * 20}) scale(${Math.max(0, scale)})`}>
                {badge === "circle" ? <circle r={s / 2} fill={color} /> : null}
                {badge === "square" ? <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.24} fill={color} /> : null}
                <g transform={`scale(${(iconBox / 100) * clamp(kIcon, 0, 1.3)}) translate(-50 -50)`}>
                  <Glyph name={name} t={frame - at} color={glyph} />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      {list.map((_, i) => (
        <Sfx key={i} name="pop" at={delay + i * stagger} volume={0.45} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const iconPopEntry = defineEntry<IconPopProps>({
  id: "mg-icon-pop",
  category: "motion",
  title: "Íconos que saltan",
  description:
    "Íconos geométricos (play, corazón, estrella, tilde, rayo, campana y más) que aparecen de a uno con rebote, anillo y chispas, y después siguen vivos con un pequeño loop propio.",
  component: IconPop,
  defaultProps: { icons: [...ICON_NAMES], size: 170, delay: 6, stagger: 6, badge: "circle", exitAt: 128, sound: true },
  propsDoc: {
    icons: "Lista de íconos, en orden: play, heart, star, check, bolt, bell, plus.",
    size: "Diámetro de cada ícono, en unidades u (se achica si no entra).",
    delay: "Cuadro del primer salto.",
    stagger: "Cuadros entre un ícono y el siguiente.",
    badge: "Forma de fondo: «circle», «square» o «none» (solo el ícono).",
    exitAt: "Cuadro en el que se van (-1: se quedan).",
    sound: "Si suena un «pop» con cada ícono.",
  },
  durationInFrames: 150,
  stillFrame: 70,
  palette: "rojo-negro",
  sounds: ["pop"],
  tags: ["íconos", "pop", "like", "suscribite", "campana", "redes", "rebote"],
  tips: [
    "Para el clásico «like, suscribite y activá la campana», usá icons [heart, play, bell].",
    "Con stagger chico (3–4) se siente como una ráfaga; con 10–12, cada ícono tiene su momento.",
    "Usá badge «none» sobre un fondo con color para un look más limpio.",
  ],
});
