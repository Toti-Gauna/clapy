import { noise2D } from "@remotion/noise";
import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, useClapy, type Palette } from "../../system";
import { brightest, clamp, FxRoot, lerp, num, rgb01 } from "./_shared";

export type LightLeakProps = {
  /** Strength of the light, 0 to 1. */
  intensity: number;
  /** How fast the leaks drift and come and go (1 = normal). */
  speed: number;
  seed: number;
};

/** Leak colors: the light palette color in duo palettes; the three warmest accents in multi ones. */
function leakColors(p: Palette): string[] {
  if (p.kind === "duo") return [brightest(p)];
  const warmth = (c: string) => {
    const [r, , b] = rgb01(c);
    return r - b;
  };
  return [...p.accents].sort((a, b) => warmth(b) - warmth(a)).slice(0, 3);
}

/** Where a ray from the center at angle `a` leaves the frame, and whether that edge is a side. */
function edgePoint(a: number, W: number, H: number) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const tx = Math.abs(c) > 1e-6 ? W / 2 / Math.abs(c) : Infinity;
  const ty = Math.abs(s) > 1e-6 ? H / 2 / Math.abs(s) : Infinity;
  const t = Math.min(tx, ty);
  return { x: W / 2 + c * t, y: H / 2 + s * t, side: tx < ty };
}

const STOPS: Array<[number, number]> = [
  [0, 1],
  [0.18, 0.78],
  [0.38, 0.46],
  [0.6, 0.2],
  [0.8, 0.06],
  [1, 0],
];

const gradient = (color: string, a: number) =>
  `radial-gradient(closest-side, ${STOPS.map(([at, k]) => `${alpha(color, k * a)} ${Math.round(at * 100)}%`).join(", ")})`;

/**
 * Light leaks: big soft blooms of light that drift in from the edges, slide along them and fade
 * away, each on its own slow cycle, added with a screen blend so they only ever brighten. Duo
 * palettes tint them with their light color (the ink, or the paper when the ink is the dark one);
 * multi palettes use their warmest accents, with a hot core of the light color. `children` (the
 * footage) goes underneath; without it, the leaks are a transparent layer for any editor.
 */
export function LightLeak({ intensity, speed, seed = 0, children }: LightLeakProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, vmin, vmax, palette } = useClapy();
  const I = clamp(num(intensity, 0.8));
  const t = (frame / fps) * Math.max(0, num(speed, 1));
  const colors = leakColors(palette);
  const hot = brightest(palette);

  const leaks = [0, 1, 2].map((i) => {
    const key = `ll-${seed}-${i}`;
    // Each leak lives on its own cycle: it swells in, glows, and is gone for a while.
    const period = 4.6 + 2.6 * random(`${key}-p`);
    const ph = (t / period + random(`${key}-ph`) + i / 3) % 1;
    const life = ph < 0.72 ? Math.pow(Math.sin((Math.PI * ph) / 0.72), 1.4) : 0;
    const cycle = Math.floor(t / period + random(`${key}-ph`) + i / 3);
    // A new spot on the frame's edge every cycle, sliding a little while it glows.
    const phi = random(`${key}-phi-${cycle}`) * Math.PI * 2 + (ph - 0.36) * 0.5 * (random(`${key}-dir-${cycle}`) < 0.5 ? 1 : -1);
    const e = edgePoint(phi, W, H);
    const nx = e.side ? Math.sign(e.x - W / 2) : 0;
    const ny = e.side ? 0 : Math.sign(e.y - H / 2);
    // It drifts in from outside the frame as it swells.
    const depth = lerp(0.28, -0.06, life) * vmin;
    const R = vmax * (0.42 + 0.2 * random(`${key}-r-${cycle}`)) * (0.75 + 0.35 * life);
    const rot = (e.side ? 90 : 0) + 26 * noise2D(`${key}-rot`, t * 0.05, cycle);
    return {
      i,
      x: e.x + nx * depth,
      y: e.y + ny * depth,
      R,
      rot,
      color: colors[(i + cycle) % colors.length],
      a: life * I,
    };
  });

  return (
    <FxRoot>
      {children}
      <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
        {leaks.map((l) =>
          l.a < 0.01 ? null : (
            <div key={l.i}>
              {/* Wide haze that lifts that side of the frame. */}
              <div
                style={{
                  position: "absolute",
                  left: l.x - l.R * 1.45,
                  top: l.y - l.R * 1.45,
                  width: l.R * 2.9,
                  height: l.R * 2.9,
                  background: gradient(l.color, 0.3 * l.a),
                  mixBlendMode: "screen",
                }}
              />
              {/* The leak: a long soft bloom along the edge. */}
              <div
                style={{
                  position: "absolute",
                  left: l.x - l.R,
                  top: l.y - l.R * 0.6,
                  width: l.R * 2,
                  height: l.R * 1.2,
                  transform: `rotate(${l.rot}deg)`,
                  background: gradient(l.color, 0.95 * l.a),
                  mixBlendMode: "screen",
                }}
              />
              {/* Hot core. */}
              <div
                style={{
                  position: "absolute",
                  left: l.x - l.R * 0.5,
                  top: l.y - l.R * 0.28,
                  width: l.R,
                  height: l.R * 0.56,
                  transform: `rotate(${l.rot}deg)`,
                  background: gradient(hot, 0.8 * l.a),
                  mixBlendMode: "screen",
                }}
              />
            </div>
          ),
        )}
      </AbsoluteFill>
    </FxRoot>
  );
}

function LightLeakDemo(props: LightLeakProps) {
  const frame = useCurrentFrame();
  const k = useDemoHidden() ? 1 : progress(frame, 6, 30, EASE.inOut);
  return (
    <LightLeak {...props} intensity={props.intensity * k}>
      <FakeCamera />
    </LightLeak>
  );
}

export const lightLeakEntry = defineEntry<LightLeakProps>({
  id: "fx-light-leak",
  category: "fx",
  title: "Filtraciones de luz",
  description:
    "Manchas de luz suaves que entran por los bordes, se deslizan y se apagan, como en un rollo de película velado. Suman luz en los colores de la paleta. Van encima de la toma, o solas con fondo transparente.",
  component: LightLeakDemo,
  defaultProps: { intensity: 1, speed: 1, seed: 2 },
  propsDoc: {
    intensity: "Fuerza de la luz, de 0 a 1. Con 0,4 queda sutil; con 1, quema los bordes.",
    speed: "Qué tan rápido entran, se mueven y se apagan las manchas (1 = normal, 0,5 = calmo, 2 = nervioso).",
    seed: "Semilla: cambia por dónde entra cada mancha y cuándo.",
  },
  durationInFrames: 180,
  stillFrame: 120,
  palette: "naranja-tinta",
  tags: ["luz", "light leak", "película", "velado", "cálido", "overlay", "analógico"],
  tips: [
    "Envolvé tu toma: <LightLeak intensity={0.7}><OffthreadVideo src={…} /></LightLeak>. La luz se suma en modo pantalla: nunca oscurece la imagen.",
    "Para usarlo en CapCut o Premiere, exportalo con fondo transparente y poné la capa en modo Trama o Pantalla (Screen).",
    "Queda muy bien en cortes lentos, intros de vlogs y videos de viaje; combinalo con fx-film-grain. En paletas multi toma los acentos más cálidos.",
  ],
});
