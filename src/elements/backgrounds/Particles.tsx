import { noise2D } from "@remotion/noise";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, useClapy } from "../../system";
import { BgTitle, clamp, isDarkPaper, mod } from "./_shared";

export type ParticlesProps = {
  /** 0 to 1: strength of the particles. */
  intensity: number;
  /** Number of particles (20 to 200). */
  count: number;
  /** Drift speed (1 = slow float). */
  speed: number;
  /** Where they float to. */
  direction: "up" | "down" | "left" | "right";
  /** Paint the paper behind the particles. Turn it off to layer them over another background. */
  paper: boolean;
  seed: number;
};

type Kind = "dot" | "square" | "box" | "ring" | "plus";
const KINDS: Kind[] = ["dot", "square", "dot", "box", "ring", "square", "plus", "dot"];

/**
 * Squares, dots, rings and crosses floating with depth: near ones are bigger, faster and
 * brighter; far ones small and dim (parallax). Positions wrap around off-screen, so it drifts
 * forever. A few very large, faint discs pass in front for depth.
 */
export function Particles({
  intensity = 0.7,
  count = 70,
  speed = 1,
  direction = "up",
  paper = true,
  seed = 4,
}: Partial<ParticlesProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette } = useClapy();
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const t = (frame / fps) * speed;
  const n = clamp(Math.round(count), 1, 220);
  const key = `particles-${seed}`;
  const vertical = direction === "up" || direction === "down";
  const sign = direction === "up" || direction === "left" ? -1 : 1;
  const margin = 80 * u;
  const spanMain = (vertical ? H : W) + margin * 2;
  const spanCross = (vertical ? W : H) + margin * 2;

  const items = Array.from({ length: n }, (_, i) => {
    const r = (name: string) => random(`${key}-${i}-${name}`);
    const z = 0.12 + 0.88 * Math.pow(r("z"), 1.6);
    const kind = KINDS[Math.floor(r("kind") * KINDS.length)];
    const size = (5 + 30 * z) * u * (kind === "plus" || kind === "ring" ? 1.2 : 1);
    const v = (14 + 70 * z) * u;
    const main = mod(r("m") * spanMain + sign * v * t, spanMain) - margin;
    const sway = noise2D(key, i * 3.3, t * 0.12) * 60 * u * z;
    const cross = mod(r("c") * spanCross + sway, spanCross) - margin;
    const px = vertical ? cross : main;
    const py = vertical ? main : cross;
    const rot = r("rot") * 360 + t * (r("spin") - 0.5) * 70;
    const color = duo ? palette.ink : accentAt(palette, i);
    // Twinkle a little, so the field breathes.
    const tw = 0.82 + 0.18 * Math.sin(t * (0.8 + r("tw") * 1.6) + r("ph") * 6.28);
    return { z, kind, size, px, py, rot, color, opacity: (0.18 + 0.82 * z) * tw };
  }).sort((a, b) => a.z - b.z);

  // Out-of-focus discs read as smudges on light paper: keep them fainter there.
  const soft = isDarkPaper(palette) ? 1 : 0.55;
  const bokeh = Array.from({ length: 4 }, (_, i) => {
    const r = (name: string) => random(`${key}-bokeh-${i}-${name}`);
    const d = (260 + r("d") * 260) * u;
    const v = (90 + r("v") * 40) * u;
    const spanM = (vertical ? H : W) + d * 2;
    const main = mod(r("m") * spanM + sign * v * t, spanM) - d;
    const cross = r("c") * (vertical ? W : H);
    const color = duo ? palette.ink : accentAt(palette, i + 2);
    return { d, x: vertical ? cross : main, y: vertical ? main : cross, color };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: paper ? palette.paper : undefined, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: k }}>
        {items.map((p, i) => {
          const s = p.size;
          const sw = Math.max(1, s * 0.16);
          const common = { opacity: p.opacity, transform: `translate(${p.px} ${p.py}) rotate(${p.rot})` };
          switch (p.kind) {
            case "dot":
              return <circle key={i} r={s * 0.42} fill={p.color} {...common} />;
            case "square":
              return <rect key={i} x={-s / 2} y={-s / 2} width={s} height={s} fill={p.color} {...common} />;
            case "box":
              return <rect key={i} x={-s / 2} y={-s / 2} width={s} height={s} fill="none" stroke={p.color} strokeWidth={sw} {...common} />;
            case "ring":
              return <circle key={i} r={s * 0.42} fill="none" stroke={p.color} strokeWidth={sw} {...common} />;
            default:
              return (
                <path
                  key={i}
                  d={`M ${-s / 2} 0 H ${s / 2} M 0 ${-s / 2} V ${s / 2}`}
                  stroke={p.color}
                  strokeWidth={sw * 1.2}
                  strokeLinecap="square"
                  {...common}
                />
              );
          }
        })}
      </svg>
      {bokeh.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: b.d,
            height: b.d,
            borderRadius: "50%",
            transform: `translate(${b.x - b.d / 2}px, ${b.y - b.d / 2}px)`,
            background: `radial-gradient(circle closest-side, ${alpha(b.color, 0.07 * k * soft)} 0%, ${alpha(b.color, 0.05 * k * soft)} 70%, ${alpha(b.color, 0)} 100%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
}

function ParticlesDemo(props: ParticlesProps) {
  return (
    <AbsoluteFill>
      <Particles {...props} />
      <BgTitle name="Partículas" />
    </AbsoluteFill>
  );
}

export const particlesEntry = defineEntry<ParticlesProps>({
  id: "bg-particles",
  category: "backgrounds",
  title: "Partículas",
  description:
    "Cuadrados, puntos, anillos y cruces que flotan con profundidad: los cercanos son más grandes, rápidos y brillantes. Derivan sin fin y siempre igual en cada render (semilla).",
  component: ParticlesDemo,
  defaultProps: { intensity: 0.7, count: 70, speed: 1, direction: "up", paper: true, seed: 4 },
  propsDoc: {
    intensity: "Fuerza de las partículas, de 0 a 1.",
    count: "Cantidad de partículas, de 20 a 200.",
    speed: "Velocidad de la deriva (1 = flotan lento).",
    direction: "Hacia dónde flotan: up, down, left o right.",
    paper: "Pinta el fondo con el color de la paleta. Apagalo para poner las partículas encima de otro fondo.",
    seed: "Semilla: cambiala para otra distribución.",
  },
  durationInFrames: 180,
  stillFrame: 90,
  palette: "violeta-crema",
  tags: ["fondo", "partículas", "profundidad", "parallax", "flotar", "loop"],
  tips: [
    "Con direction «up» transmite ligereza; con «down», calma (como nieve).",
    "Para un fondo detrás de mucho texto, usá count 40 e intensity 0,5.",
    "Combina con bg-aura: poné el aura primero y encima las partículas con paper en false.",
  ],
});
