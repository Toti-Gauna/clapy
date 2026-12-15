import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  r1,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";
import { lightLevel, type V3 } from "./_shared-a";

/**
 * Cube: the two scenes are two faces of a cube that turns 90°. Each scene is drawn once, as its own
 * face (a CSS 3D transform around the cube's center), so it works with any footage. The cube backs
 * away from the camera mid-turn so it reads as an object, the faces are lit from the upper left
 * (each darkens as it turns away from the light) and the shared edge catches a thin highlight.
 */
export type CubeOptions = {
  /** Where the old scene goes: the cube turns that way and the new face comes from the other side. */
  direction: Direction;
  sound: boolean;
};

export const CUBE_DEFAULTS: CubeOptions = { direction: "left", sound: true };

/** Recommended timing: 26 frames. */
export const cubeTiming = linearTiming({ durationInFrames: 26 });

const turn = Easing.bezier(0.62, 0, 0.3, 1);

function CubePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<CubeOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const dir = passedProps.direction;
  const vertical = dir === "up" || dir === "down";
  const edge = vertical ? H : W;
  const half = edge / 2;
  const e = turn(p);
  // The cube backs away from the camera while it turns, so its silhouette fits in the frame.
  const pull = 0.3 * edge * Math.sin(Math.PI * e);
  const sgn = dir === "left" || dir === "down" ? -1 : 1;
  const angle = entering ? sgn * 90 * (e - 1) : sgn * 90 * e;
  const rot = vertical ? "rotateX" : "rotateY";
  const transform = active ? `translateZ(${r1(-(half + pull))}px) ${rot}(${r1(angle * 1000) / 1000}deg) translateZ(${r1(half)}px)` : undefined;

  // Light: the face normal after the turn (z toward the viewer is negative in lightLevel).
  const a = (angle * Math.PI) / 180;
  const normal: V3 = vertical ? [0, -Math.sin(a), -Math.cos(a)] : [Math.sin(a), 0, -Math.cos(a)];
  const level = lightLevel(normal);
  const dark = darkest(palette);
  const bright = brightest(palette);
  const shade = level < 1 ? alpha(dark, Math.min(0.8, (1 - level) * 0.85)) : alpha(bright, Math.min(0.35, (level - 1) * 0.8));

  // Highlight on the edge the two faces share: right/left for a sideways turn, bottom/top vertically.
  const toward = (() => {
    if (dir === "left") return entering ? "left" : "right";
    if (dir === "right") return entering ? "right" : "left";
    if (dir === "up") return entering ? "top" : "bottom";
    return entering ? "bottom" : "top";
  })();
  const k = Math.sin(Math.PI * e);
  const line = Math.max(1.5, 0.0045 * vmin);
  const glow = 0.07 * vmin;
  const highlight = `linear-gradient(to ${toward}, ${alpha(bright, 0)} ${r1(edge - glow)}px, ${alpha(bright, 0.22 * k)} ${r1(edge - line)}px, ${alpha(bright, 0.9 * k)} ${r1(edge - line)}px)`;

  return (
    <AbsoluteFill style={{ perspective: `${r1(1.4 * edge)}px`, perspectiveOrigin: "50% 50%" }}>
      {/* Behind the cube: the paper of the palette, with a soft vignette (drawn once, by the old scene). */}
      {!entering && active ? (
        <AbsoluteFill
          style={{
            backgroundColor: palette.paper,
            backgroundImage: `radial-gradient(ellipse at 50% 50%, ${alpha(dark, 0)} 45%, ${alpha(dark, 0.45)} 100%)`,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          transform,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          opacity: entering && p <= 0 ? 0 : undefined,
        }}
      >
        {children}
        {active ? (
          <>
            <AbsoluteFill style={{ backgroundColor: shade }} />
            <AbsoluteFill style={{ backgroundImage: highlight }} />
            {/* Rim in the color opposite to the backdrop, so a face that matches it still has a silhouette. */}
            <AbsoluteFill style={{ boxShadow: `inset 0 0 0 ${r1(line)}px ${alpha(palette.ink, 0.8 * k)}` }} />
          </>
        ) : null}
      </AbsoluteFill>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.6 },
          { name: "click", at: 0.9 * T, volume: 0.45 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The cube as a @remotion/transitions presentation. */
export function cube(options: Partial<CubeOptions> = {}): TransitionPresentation<CubeOptions> {
  return { component: CubePresentation, props: { ...CUBE_DEFAULTS, ...options } };
}

function CubeDemo(props: CubeOptions) {
  return <TransitionDemo presentation={cube(props)} timing={cubeTiming} />;
}

const T = 26;
export const cubeEntry = defineEntry<CubeOptions>({
  id: "tr-cube",
  category: "transitions",
  title: "Cubo 3D",
  description:
    "Las dos escenas son dos caras de un cubo que gira 90°: la vieja se va de costado y la nueva entra desde el otro lado, con luz y sombra en cada cara y un brillo en la arista. El cubo se aleja un poco en medio del giro, así se lee como un objeto.",
  component: CubeDemo,
  defaultProps: CUBE_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde se va la escena vieja: left, right, up o down. La nueva entra desde el lado contrario.",
    sound: "Si suenan el whoosh del giro y el clic al asentarse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 13,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "cian-negro",
  sounds: ["whoosh", "click"],
  tags: ["cubo", "3d", "giro", "caras", "rotación", "presentación"],
  tips: [
    "Ideal para pasar entre secciones de una presentación o entre pasos de un tutorial: se lee como dar vuelta una cara.",
    "Con up o down queda muy bien en vertical, como un carrusel de historias.",
    "Si las dos escenas tienen un fondo parecido, el brillo de la arista ayuda a que se vea el cubo.",
  ],
});
