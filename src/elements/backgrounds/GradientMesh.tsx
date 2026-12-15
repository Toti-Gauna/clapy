import { noise2D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { useClapy } from "../../system";
import { BgTitle, clamp, FrameCanvas, Grain, rgbOf } from "./_shared";

export type GradientMeshProps = {
  /** 0 to 1: how far the colors go from the paper. */
  intensity: number;
  /** Drift speed of the color points. */
  speed: number;
  /** 0 to 1: how much the field swirls (domain warp). */
  swirl: number;
  /** Grain opacity on top (it also hides banding), 0 to 1. */
  grain: number;
  seed: number;
};

// Where the color points live (they drift around these), as fractions of the frame.
const ANCHORS: Array<[number, number]> = [
  [0.14, 0.18],
  [0.86, 0.22],
  [0.5, 0.56],
  [0.18, 0.86],
  [0.84, 0.84],
  [0.52, 0.06],
  [0.04, 0.52],
  [0.97, 0.55],
];

type Rgb = [number, number, number];
// Mix in (approximately) linear light, so two colors never meet in a muddy band.
const toLin = (c: Rgb): Rgb => [(c[0] / 255) ** 2, (c[1] / 255) ** 2, (c[2] / 255) ** 2];
const mixLin = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * A slow mesh gradient: color points drift and blend into each other with a soft swirl.
 * Multi palettes use their accents (plus paper, to keep dark areas for text); dúo palettes become
 * a two-tone gradient between paper and ink. It is computed on a small canvas and scaled up
 * smoothly, so it costs the same in 720p and in 4K.
 */
export function GradientMesh({ intensity = 0.8, speed = 1, swirl = 0.5, grain = 0.07, seed = 2 }: Partial<GradientMeshProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, palette } = useClapy();
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const t = (frame / fps) * speed;
  const key = `mesh-${seed}`;
  const long = 240;
  const bw = W >= H ? long : Math.max(8, Math.round((long * W) / H));
  const bh = W >= H ? Math.max(8, Math.round((long * H) / W)) : long;
  const aspect = W / H;

  const paper = toLin(rgbOf(palette.paper));
  const ink = toLin(rgbOf(palette.ink));
  const colors: Rgb[] = duo
    ? [mixLin(paper, ink, 0.62 * k), paper, mixLin(paper, ink, 0.34 * k), paper, mixLin(paper, ink, 0.5 * k), paper]
    : [...palette.accents.slice(0, 6).map((a) => mixLin(paper, toLin(rgbOf(a)), 0.3 + 0.7 * k)), paper, paper];
  const points = colors.map((rgb, i) => {
    const [ax, ay] = ANCHORS[i % ANCHORS.length];
    return {
      x: ax + 0.26 * noise2D(key, i * 4.7, t * 0.075),
      y: ay + 0.26 * noise2D(key, i * 4.7 + 60, t * 0.075),
      rgb,
    };
  });
  const warp = clamp(swirl, 0, 1) * 0.14;

  const draw = (ctx: CanvasRenderingContext2D) => {
    const img = ctx.createImageData(bw, bh);
    const data = img.data;
    for (let j = 0; j < bh; j++) {
      for (let i = 0; i < bw; i++) {
        let u = (i + 0.5) / bw;
        let v = (j + 0.5) / bh;
        if (warp > 0) {
          const wu = noise2D(key, u * 1.7, v * 1.7 + t * 0.08);
          const wv = noise2D(key, u * 1.7 + 31, v * 1.7 - t * 0.08);
          u += wu * warp;
          v += wv * warp;
        }
        let r = 0;
        let g = 0;
        let b = 0;
        let sum = 0;
        for (const p of points) {
          const dx = (u - p.x) * aspect;
          const dy = v - p.y;
          const w = 1 / Math.pow(dx * dx + dy * dy + 0.025, 1.6);
          r += p.rgb[0] * w;
          g += p.rgb[1] * w;
          b += p.rgb[2] * w;
          sum += w;
        }
        const o = (j * bw + i) * 4;
        data[o] = Math.sqrt(r / sum) * 255;
        data[o + 1] = Math.sqrt(g / sum) * 255;
        data[o + 2] = Math.sqrt(b / sum) * 255;
        data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      <FrameCanvas width={bw} height={bh} draw={draw} />
      <Grain opacity={grain} seed={seed} />
    </AbsoluteFill>
  );
}

function GradientMeshDemo(props: GradientMeshProps) {
  return (
    <AbsoluteFill>
      <GradientMesh {...props} />
      <BgTitle name="Malla de color" />
    </AbsoluteFill>
  );
}

export const gradientMeshEntry = defineEntry<GradientMeshProps>({
  id: "bg-gradient-mesh",
  category: "backgrounds",
  title: "Malla de color",
  description:
    "Un degradado tipo malla que se mueve lento: puntos de color que derivan y se mezclan con un leve remolino. En paletas de varios colores usa los acentos; en las de dos colores es un degradado entre fondo y tinta.",
  component: GradientMeshDemo,
  defaultProps: { intensity: 0.8, speed: 1, swirl: 0.5, grain: 0.07, seed: 2 },
  propsDoc: {
    intensity: "Cuánto se alejan los colores del fondo, de 0 a 1.",
    speed: "Velocidad con la que derivan los puntos de color.",
    swirl: "Remolino del degradado, de 0 (liso) a 1 (muy ondulado).",
    grain: "Opacidad del grano encima, de 0 a 1 (también evita el banding).",
    seed: "Semilla: cambiala para otro recorrido.",
  },
  durationInFrames: 180,
  stillFrame: 100,
  palette: "cinetica",
  tags: ["fondo", "gradiente", "malla", "mesh", "color", "loop"],
  tips: [
    "Es el fondo más colorido del catálogo: brilla con cinetica, aura o neon.",
    "Con una paleta de dos colores queda un degradado sobrio, ideal para placas con texto.",
    "Bajá intensity a 0,5 si el texto encima es chico o fino.",
  ],
});
