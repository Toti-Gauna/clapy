import { noise2D } from "@remotion/noise";
import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import { clamp, FilterDefs, FxRoot, framesOf, num, r1, useSafeId } from "./_shared";

export type CameraShakeProps = {
  /** "mano": handheld drift; "golpes": shakes on each hit; "ambos": both. */
  mode: "mano" | "golpes" | "ambos";
  /** Strength of the movement, 0 to 1. */
  intensity: number;
  /** Seconds where an impact shakes the camera. */
  hits: number[];
  /** Motion blur on the fast moves, 0 to 1. */
  blur: number;
  seed: number;
};

const DEG = Math.PI / 180;

type Pose = { x: number; y: number; rot: number; zoom: number };

/** Camera offset at `frame`, in px and degrees (before the overscan scale). */
function pose(frame: number, fps: number, u: number, I: number, hand: boolean, hits: number[], seed: number): Pose {
  let x = 0;
  let y = 0;
  let rot = 0;
  let zoom = 0;
  if (hand) {
    // Handheld: a slow sway, a quicker wobble and a little tremor (noise, so it never loops).
    const t = frame / fps;
    const n = (key: string, f: number) => noise2D(`fx-shake-${key}-${seed}`, t * f, 0.5);
    x += I * u * (10 * n("x1", 0.42) + 4 * n("x2", 1.3) + 1.2 * n("x3", 4.1));
    y += I * u * (7 * n("y1", 0.37) + 3 * n("y2", 1.1) + 1 * n("y3", 3.7));
    rot += I * (0.28 * n("r1", 0.33) + 0.07 * n("r2", 1.6));
  }
  for (let i = 0; i < hits.length; i++) {
    const d = frame - hits[i];
    if (d < 0) break;
    const tau = 0.17 * fps;
    const env = Math.exp(-d / tau);
    if (env < 0.004) continue;
    // Each hit kicks in its own direction (mostly vertical) and rings out at ~7 Hz.
    const a = (random(`fx-shake-a-${seed}-${i}`) - 0.5) * 1.6 + Math.PI / 2;
    const ring = Math.cos((2 * Math.PI * 7 * d) / fps);
    const ring2 = Math.sin((2 * Math.PI * 5.3 * d) / fps + 1.1);
    const amp = 26 * u * I * env;
    x += amp * (Math.cos(a) * ring + 0.35 * ring2);
    y += amp * (Math.sin(a) * ring);
    rot += 1.2 * I * env * ring2 * (random(`fx-shake-r-${seed}-${i}`) < 0.5 ? -1 : 1);
    zoom += 0.035 * I * Math.exp(-d / (0.3 * fps));
  }
  return { x, y, rot, zoom };
}

/**
 * Camera shake: a handheld drift made of noise, and/or impacts at given seconds that kick the frame
 * and ring out, with a short directional blur on the fast moves. The footage is scaled up just enough
 * (computed from the largest possible move) that its edges never show. `children` (the footage) goes
 * inside.
 */
export function CameraShake({ mode, intensity, hits, blur, seed = 0, children }: CameraShakeProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, u } = useClapy();
  const id = useSafeId("fxshake");
  const I = clamp(num(intensity, 0.6));
  const hand = mode !== "golpes";
  const impacts = mode === "mano" ? [] : framesOf(hits, fps);
  const now = pose(frame, fps, u, I, hand, impacts, seed);
  const prev = pose(frame - 1, fps, u, I, hand, impacts, seed);

  // Overscan from the bounds of every possible move, so the edges never show and the scale is steady.
  // Hits close together add up while the previous one still rings: count that too.
  let overlap = 0;
  for (let i = 0; i < impacts.length; i++) {
    let sum = 0;
    for (let j = 0; j <= i; j++) sum += Math.exp(-(impacts[i] - impacts[j]) / (0.17 * fps));
    overlap = Math.max(overlap, sum);
  }
  const Dx = (hand ? 15.2 : 0) * I * u + 35.1 * overlap * I * u;
  const Dy = (hand ? 11 : 0) * I * u + 26 * overlap * I * u;
  const T = ((hand ? 0.35 : 0) + 1.2 * overlap) * I * DEG;
  const sx = ((W / 2 + Dx) * Math.cos(T) + (H / 2 + Dy) * Math.sin(T)) / (W / 2);
  const sy = ((H / 2 + Dy) * Math.cos(T) + (W / 2 + Dx) * Math.sin(T)) / (H / 2);
  const scale = Math.max(1, sx, sy) * (1 + now.zoom);

  // Motion blur along the movement of this frame.
  const B = clamp(num(blur, 0.6));
  const vx = now.x - prev.x;
  const vy = now.y - prev.y;
  const bx = r1(Math.abs(vx) * 0.5 * B);
  const by = r1(Math.abs(vy) * 0.5 * B);
  const blurOn = Math.max(bx, by) >= 0.4;

  return (
    <FxRoot>
      <AbsoluteFill style={{ overflow: "hidden", filter: blurOn ? `url(#${id})` : undefined }}>
        <AbsoluteFill
          style={{
            transform: `translate(${r1(now.x * 10) / 10}px, ${r1(now.y * 10) / 10}px) rotate(${now.rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
            transformOrigin: "50% 50%",
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      <FilterDefs>
        {blurOn ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={`${bx} ${by}`} result="moved" />
            {/* The blur fades at the frame edges: keep the sharp picture under it there. */}
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="moved" />
            </feMerge>
          </filter>
        ) : null}
      </FilterDefs>
    </FxRoot>
  );
}

function CameraShakeDemo(props: CameraShakeProps) {
  const frame = useCurrentFrame();
  // Before/after: the camera starts still and the handheld drift comes in over the first second.
  const k = useDemoHidden() ? 1 : progress(frame, 6, 24, EASE.inOut);
  return (
    <CameraShake {...props} intensity={props.intensity * k}>
      <FakeCamera />
    </CameraShake>
  );
}

export const cameraShakeEntry = defineEntry<CameraShakeProps>({
  id: "fx-camera-shake",
  category: "fx",
  title: "Temblor de cámara",
  description:
    "Mueve la toma como una cámara en mano, o la sacude en los segundos que marques, como un golpe o una explosión, con un desenfoque breve en la dirección del movimiento. La toma se agranda apenas lo justo para que nunca se vean los bordes. La toma va adentro.",
  component: CameraShakeDemo,
  defaultProps: { mode: "ambos", intensity: 0.6, hits: [1.4, 2.6, 3.8], blur: 0.6, seed: 0 },
  propsDoc: {
    mode: "«mano»: la deriva suave de una cámara en mano; «golpes»: sacudidas en cada golpe; «ambos»: las dos cosas.",
    intensity: "Fuerza del movimiento, de 0 a 1. Más fuerza agranda un poco más la toma para cubrir los bordes.",
    hits: "Segundos donde la cámara recibe un golpe, por ejemplo [1.4, 2.6]. Se ignoran en el modo «mano».",
    blur: "Desenfoque de movimiento en los golpes, de 0 a 1.",
    seed: "Semilla del movimiento: cambiala para que dos clips no se muevan igual.",
  },
  durationInFrames: 150,
  stillFrame: 43,
  palette: "lima-negro",
  tags: ["temblor", "shake", "cámara en mano", "golpe", "impacto", "movimiento"],
  tips: [
    "Envolvé tu toma: <CameraShake mode=\"golpes\" hits={[2, 3.5]}><OffthreadVideo src={…} /></CameraShake>. Marcá los golpes donde pega el bombo o el corte.",
    "Para que una toma de trípode parezca filmada en mano, usá mode «mano» con intensity entre 0,3 y 0,5.",
    "Combinalo con fx-zoom-punch o fx-strobe en los mismos segundos para impactos de video musical.",
  ],
});
