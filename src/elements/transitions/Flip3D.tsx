import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  lerp,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { contrastOf, r2, r3, smooth, Stage } from "./_shared-b";

/**
 * 3D flip: the scene backs away and turns half a turn like a card, with a band of light crossing its
 * face and a glint on its edge when it is side-on; the new scene is on the back and settles with a
 * small overshoot. Each scene draws its own face with the same projection, so they line up.
 */
export type Flip3dOptions = {
  /** "y": turns around the vertical axis (like a revolving door); "x": around the horizontal one. */
  axis: "y" | "x";
  /** Turns the other way. */
  reverse: boolean;
  /** Band of light across the faces and glint on the edge. */
  sheen: boolean;
  sound: boolean;
};

export const FLIP_3D_DEFAULTS: Flip3dOptions = { axis: "y", reverse: false, sheen: true, sound: true };

/** Recommended timing: 24 frames. */
export const flip3dTiming = linearTiming({ durationInFrames: 24 });

// First half: a small wind-up the other way, then speeds up. Second half: leaves at the same speed
// and overshoots a few degrees before settling (ends at rest).
const SWING = Easing.bezier(0.38, -0.12, 0.78, 0.22);
const SETTLE = Easing.bezier(0.28, 1.4, 0.5, 1);

/** Half turn of the pair of faces, 0 → 180 degrees. */
function turn(p: number): number {
  return p < 0.5 ? 90 * SWING(2 * p) : 90 + 90 * SETTLE(2 * p - 1);
}

/** How far back the faces are pushed (0 → 1 → 0): back while turning, forward again to land. */
function depth(p: number): number {
  return p < 0.5 ? EASE.inOut(seg(p, 0, 0.5)) : 1 - EASE.inOut(seg(p, 0.5, 0.82));
}

/** Perspective distance and push-back, as a share of the side that turns into depth. */
const PERSPECTIVE = 1.5;
const PUSH = 0.3;

function Flip3dPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<Flip3dOptions>) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const xAxis = passedProps.axis === "x";
  const s = passedProps.reverse ? -1 : 1;
  const D = xAxis ? H : W;
  const persp = PERSPECTIVE * D;
  const Z = PUSH * D * depth(p);
  const turned = turn(p);
  // Angle of this face: the old one goes 0 → 90, the new one -90 → 0 (it is on the back).
  const theta = entering ? turned - 180 : turned;
  const phi = theta * s;
  const shown = entering ? p > 0 && turned > 90 : turned < 90;
  const light = brightest(palette);
  const dark = darkest(palette);
  // The edge glint: light on dark backgrounds, dark on light ones.
  const edge = contrastOf(palette, palette.paper);

  // 0 when the face looks at the camera, 1 when it is side-on.
  const a = clamp(Math.abs(theta) / 90);
  // How much the face looks like a card (round corners, rim): only while it moves.
  const lift = smooth(p, 0, 0.16) * (1 - smooth(p, 0.72, 1));

  // The edge that moves away from the camera gets darker.
  const far = xAxis ? (phi > 0 ? "top" : "bottom") : phi > 0 ? "right" : "left";
  // The band of light always crosses the screen the same way (old face, then new face).
  const sweepTo = xAxis ? (s > 0 ? "top" : "bottom") : s > 0 ? "right" : "left";
  const c = entering ? 1 - a : a;
  const band = lerp(-0.3, 1.3, c) * 100;
  const sheen = passedProps.sheen ? 0.42 * Math.sin(Math.PI * c) : 0;

  const rotate = xAxis ? `rotateX(${r2(phi)}deg)` : `rotateY(${r2(phi)}deg)`;
  const radius = 0.035 * vmin * lift;

  // Glint on the edge of the card at the side-on moment (drawn by the new scene, on top).
  const glint = entering && passedProps.sheen ? Math.pow(clamp(1 - Math.abs(turned - 90) / 32), 2) : 0;
  const nearScale = persp / Math.max(1, persp + Z - D / 2);
  const glintLength = (xAxis ? W : H) * Math.min(1.2, nearScale) * 0.94;
  const glintWidth = Math.max(2, 4 * u);

  return (
    <AbsoluteFill>
      {!entering && active ? <Stage palette={palette} /> : null}
      <AbsoluteFill
        style={{
          transform: active ? `perspective(${r1(persp)}px) translateZ(${r1(-Z)}px) ${rotate}` : undefined,
          opacity: shown ? undefined : 0,
          borderRadius: radius > 0.5 ? r1(radius) : undefined,
          overflow: active ? "hidden" : undefined,
        }}
      >
        {children}
        {active && shown ? (
          <>
            {/* Shade: darker as the face turns away, darkest on the far edge. */}
            <AbsoluteFill
              style={{
                backgroundImage: `linear-gradient(to ${far}, ${alpha(dark, r3(0.12 * a))}, ${alpha(dark, r3(0.62 * Math.pow(a, 1.2)))})`,
              }}
            />
            {sheen > 0.005 ? (
              <AbsoluteFill
                style={{
                  backgroundImage: `linear-gradient(to ${sweepTo}, ${alpha(light, 0)} ${r1(band - 22)}%, ${alpha(light, r3(sheen))} ${r1(band)}%, ${alpha(light, 0)} ${r1(band + 22)}%)`,
                }}
              />
            ) : null}
            <AbsoluteFill
              style={{
                borderRadius: "inherit",
                boxShadow: `inset 0 0 0 ${r1(Math.max(1, 2 * u))}px ${alpha(light, r3(0.4 * lift))}`,
              }}
            />
          </>
        ) : null}
      </AbsoluteFill>
      {glint > 0.01 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
          <div
            style={{
              width: xAxis ? r1(glintLength) : r1(glintWidth),
              height: xAxis ? r1(glintWidth) : r1(glintLength),
              borderRadius: r1(glintWidth),
              backgroundImage: `linear-gradient(to ${xAxis ? "right" : "bottom"}, ${alpha(edge, 0)}, ${alpha(edge, r3(0.95 * glint))} 30%, ${alpha(edge, r3(0.95 * glint))} 70%, ${alpha(edge, 0)})`,
              boxShadow: `0 0 ${r1(26 * u)}px ${r1(4 * u)}px ${alpha(edge, r3(0.4 * glint))}`,
            }}
          />
        </AbsoluteFill>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.7 },
          { name: "click", at: 0.7 * T, volume: 0.35 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The 3D flip as a @remotion/transitions presentation. */
export function flip3d(options: Partial<Flip3dOptions> = {}): TransitionPresentation<Flip3dOptions> {
  return { component: Flip3dPresentation, props: { ...FLIP_3D_DEFAULTS, ...options } };
}

function Flip3dDemo(props: Flip3dOptions) {
  return <TransitionDemo presentation={flip3d(props)} timing={flip3dTiming} />;
}

const T = 24;
export const flip3dEntry = defineEntry<Flip3dOptions>({
  id: "tr-flip-3d",
  category: "transitions",
  title: "Giro 3D",
  description:
    "La escena retrocede y da media vuelta en 3D como una tarjeta, con una franja de luz que le cruza la cara y un destello en el canto cuando queda de perfil. Del otro lado está la escena nueva, que se asienta con un pequeño rebote.",
  component: Flip3dDemo,
  defaultProps: FLIP_3D_DEFAULTS,
  propsDoc: {
    axis: "Eje del giro: y gira como una puerta giratoria (de costado); x, como una hoja de calendario (de arriba a abajo).",
    reverse: "Si gira para el otro lado.",
    sheen: "Si se ve la franja de luz que cruza las caras y el destello del canto.",
    sound: "Si suenan el whoosh del giro y el clic al asentarse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 10,
  timeline: demoTimeline(T, 0.25, 0.85),
  palette: "azul-blanco",
  sounds: ["whoosh", "click"],
  tags: ["3d", "giro", "flip", "tarjeta", "perspectiva", "brillo"],
  tips: [
    "En horizontal queda mejor el eje y; en vertical (9:16) probá axis x, que aprovecha la altura del cuadro.",
    "Para ir y volver entre dos escenas, usá reverse en la vuelta: se lee como dar vuelta la misma tarjeta.",
    "Con sheen en false el giro queda más sobrio, ideal para contenidos serios o institucionales.",
  ],
});
