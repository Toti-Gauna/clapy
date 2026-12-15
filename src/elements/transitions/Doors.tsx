import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { CSSProperties } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy, type Palette } from "../../system";
import {
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { contrastOf, impactShake, r2, r3 } from "./_shared-b";

/**
 * Doors: two panels slide in from the edges and slam shut on the old scene (seam hit, rebound, camera
 * shake). After a short beat they open a crack and swing open in 3D around their outer hinges,
 * toward the camera, and the new scene settles behind them. The new scene draws the doors (it is on
 * top) and stays hidden until they are shut.
 */
export type DoorsOptions = {
  /** Where the panels meet: "vertical" (left and right panels), "horizontal" (top and bottom), or
   *  "auto" (vertical, horizontal only in tall frames such as 9:16). */
  seam: "auto" | "vertical" | "horizontal";
  /** Handles and moldings on the panels. */
  handles: boolean;
  sound: boolean;
};

export const DOORS_DEFAULTS: DoorsOptions = { seam: "auto", handles: true, sound: true };

/** Recommended timing: 34 frames. */
export const doorsTiming = linearTiming({ durationInFrames: 34 });

/** The panels meet. */
const CLOSE = 0.3;
/** End of the rebound after the hit; the new scene appears behind the shut doors. */
const SHUT = 0.4;
/** The doors open a crack (unlatch)... */
const CRACK = [0.5, 0.56] as const;
/** ...and swing open toward the camera. */
const SWING = [0.53, 0.92] as const;

// Constant acceleration all the way to the hit (t²).
const SLIDE = Easing.bezier(1 / 3, 0, 2 / 3, 1 / 3);

/** How shut the doors are: 0 (off frame) → 1 (shut); rebound after the hit, then a small crack. */
function closure(p: number): number {
  if (p < CLOSE) return SLIDE(p / CLOSE);
  if (p < SHUT) return 1 - 0.005 * Math.sin(Math.PI * seg(p, CLOSE, CLOSE + 0.07));
  return 1 - 0.01 * EASE.out(seg(p, CRACK[0], CRACK[1]));
}

/** Swing of each door around its hinge, in degrees. */
function swing(p: number): number {
  return 105 * Math.pow(seg(p, SWING[0], SWING[1]), 2.2);
}

function doorColors(p: Palette): [string, string] {
  return p.kind === "multi" ? [accentAt(p, 1), accentAt(p, 3)] : [p.ink, p.ink];
}

function DoorsPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<DoorsOptions>) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const dark = darkest(palette);
  const c = closure(p);

  if (!entering) {
    // The old scene: pushed in a little and darker as the doors close over it.
    const k = clamp(c);
    return (
      <AbsoluteFill style={{ transform: active ? `scale(${r3(1 + 0.03 * k)})` : undefined }}>
        {children}
        {active ? <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(0.35 * k)) }} /> : null}
      </AbsoluteFill>
    );
  }

  const vertical = passedProps.seam === "auto" ? W / H >= 0.7 : passedProps.seam === "vertical";
  // Length across the seam (the doors' travel) and along it.
  const across = vertical ? W : H;
  const along = vertical ? H : W;
  const theta = swing(p);
  const persp = 1.3 * across;
  // Extra size outside the frame, so the shake never shows an edge.
  const M = 0.03 * vmin;
  // The panels start just off frame (their shadow comes in first).
  const reach = 0.02 * across;
  const offset = (1 - c) * (across / 2 + M + reach);

  // Camera shake after the hit, along the doors' travel.
  const frame = p * T;
  const sh = impactShake(frame, Math.round(CLOSE * T), 0.016 * vmin, 9, "doors");
  const shakeX = vertical ? sh.y : sh.x;
  const shakeY = vertical ? sh.x : sh.y;

  // Shadow ahead of each panel while it slides; gone once they are shut.
  const slideShadow = 1 - seg(p, CLOSE - 0.04, CLOSE);
  // Panels get darker as they turn away from the light.
  const turnShade = 0.5 * Math.sin((Math.min(90, theta) * Math.PI) / 180);
  const colors = doorColors(palette);
  const showNew = p >= SHUT;

  // Size of the visible part of each panel, and its details.
  const half = across / 2;
  const short = Math.min(half, along);
  const inset = 0.09 * short;
  const line = Math.max(1.5, 2.5 * u);
  const handleW = Math.max(4, 0.014 * vmin);
  const handleL = 0.2 * along;
  const handleGap = 0.07 * short;
  const seamLine = Math.max(1.5, 2.5 * u);

  const door = (k: 0 | 1) => {
    const color = colors[k];
    const detail = contrastOf(palette, color);
    const sign = k === 0 ? -1 : 1; // -1: left/top panel, 1: right/bottom panel
    const box: CSSProperties = vertical
      ? { left: k === 0 ? -M : half, top: -M, width: half + M, height: H + 2 * M }
      : { top: k === 0 ? -M : half, left: -M, height: half + M, width: W + 2 * M };
    const origin = vertical ? (k === 0 ? "left center" : "right center") : k === 0 ? "center top" : "center bottom";
    const move = vertical ? `translateX(${r1(sign * offset)}px)` : `translateY(${r1(sign * offset)}px)`;
    // Left and bottom panels turn one way, right and top panels the other, so all swing toward the camera.
    const rot = vertical ? `rotateY(${r2(-sign * theta)}deg)` : `rotateX(${r2(-sign * theta)}deg)`;
    // Visible part of the panel, in its own coordinates.
    const vis = vertical
      ? { x: k === 0 ? M : 0, y: M, w: half, h: H }
      : { x: M, y: k === 0 ? M : 0, w: W, h: half };
    // Where the seam edge is (side of the panel facing the other one).
    const seamSide = vertical ? (k === 0 ? "right" : "left") : k === 0 ? "bottom" : "top";
    const toSeam = vertical ? (k === 0 ? "to right" : "to left") : k === 0 ? "to bottom" : "to top";
    const shadowX = vertical ? -sign * 24 * u : 0;
    const shadowY = vertical ? 0 : -sign * 24 * u;
    const handle: CSSProperties = vertical
      ? {
          left: k === 0 ? vis.x + vis.w - handleGap - handleW : vis.x + handleGap,
          top: vis.y + (vis.h - handleL) / 2,
          width: handleW,
          height: handleL,
        }
      : {
          top: k === 0 ? vis.y + vis.h - handleGap - handleW : vis.y + handleGap,
          left: vis.x + (vis.w - handleL) / 2,
          width: handleL,
          height: handleW,
        };
    return (
      <div
        key={k}
        style={{
          position: "absolute",
          ...box,
          backgroundColor: color,
          transformOrigin: origin,
          transform: `${move} ${rot}`,
          backfaceVisibility: "hidden",
          boxShadow:
            slideShadow > 0.01
              ? `${r1(shadowX)}px ${r1(shadowY)}px ${r1(70 * u)}px ${alpha(dark, r3(0.55 * slideShadow))}`
              : undefined,
          overflow: "hidden",
        }}
      >
        {/* Soft light: brighter toward the seam. */}
        <AbsoluteFill style={{ backgroundImage: `linear-gradient(${toSeam}, ${alpha(dark, 0.22)}, ${alpha(dark, 0)} 70%)` }} />
        {passedProps.handles ? (
          <>
            <div
              style={{
                position: "absolute",
                left: r1(vis.x + inset),
                top: r1(vis.y + inset),
                width: r1(vis.w - 2 * inset),
                height: r1(vis.h - 2 * inset),
                border: `${r1(line)}px solid ${alpha(detail, 0.2)}`,
                borderRadius: r1(0.012 * vmin),
              }}
            />
            <div
              style={{
                position: "absolute",
                left: r1(handle.left as number),
                top: r1(handle.top as number),
                width: r1(handle.width as number),
                height: r1(handle.height as number),
                borderRadius: r1(handleW),
                backgroundColor: alpha(detail, 0.9),
                boxShadow: `0 ${r1(6 * u)}px ${r1(14 * u)}px ${alpha(dark, 0.4)}`,
              }}
            />
          </>
        ) : null}
        {/* The meeting edge: a thin line in the contrast color (light on dark panels). */}
        <div
          style={{
            position: "absolute",
            ...(vertical ? { top: 0, bottom: 0, width: r1(seamLine) } : { left: 0, right: 0, height: r1(seamLine) }),
            [seamSide]: 0,
            backgroundColor: alpha(detail, 0.45),
          }}
        />
        {turnShade > 0.005 ? <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(turnShade)) }} /> : null}
      </div>
    );
  };

  // The new scene: hidden until the doors are shut, then settles while they open.
  const open = seg(p, SWING[0], 1);
  const settle = EASE.inOut(open);
  // Shadows the opening doors cast near their hinges.
  const hingeShadow = 0.55 * Math.sin(Math.PI * seg(p, SWING[0], 0.95));
  const shadowDir = vertical ? ["to right", "to left"] : ["to bottom", "to top"];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: p >= 1 || (p > 0 && showNew) ? undefined : 0, transform: active ? `scale(${r3(1.06 - 0.06 * settle)})` : undefined }}>
        {children}
        {active ? (
          <>
            <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(0.45 * (1 - EASE.out(seg(p, SWING[0], 0.9))))) }} />
            {hingeShadow > 0.005 ? (
              <AbsoluteFill
                style={{
                  backgroundImage: `linear-gradient(${shadowDir[0]}, ${alpha(dark, r3(hingeShadow))}, ${alpha(dark, 0)} 30%), linear-gradient(${shadowDir[1]}, ${alpha(dark, r3(hingeShadow))}, ${alpha(dark, 0)} 30%)`,
                }}
              />
            ) : null}
          </>
        ) : null}
      </AbsoluteFill>
      {active && theta < 100 ? (
        <AbsoluteFill
          style={{
            perspective: r1(persp),
            perspectiveOrigin: "50% 50%",
            transform: `translate(${r1(shakeX)}px, ${r1(shakeY)}px)`,
          }}
        >
          {door(0)}
          {door(1)}
        </AbsoluteFill>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: CLOSE * T - 8, volume: 0.55 },
          { name: "hit", at: CLOSE * T, volume: 0.8 },
          { name: "click", at: CRACK[0] * T, volume: 0.45 },
          { name: "whoosh", at: 0.78 * T - 19, volume: 0.6 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The doors as a @remotion/transitions presentation. */
export function doors(options: Partial<DoorsOptions> = {}): TransitionPresentation<DoorsOptions> {
  return { component: DoorsPresentation, props: { ...DOORS_DEFAULTS, ...options } };
}

function DoorsDemo(props: DoorsOptions) {
  return <TransitionDemo presentation={doors(props)} timing={doorsTiming} />;
}

const T = 34;
export const doorsEntry = defineEntry<DoorsOptions>({
  id: "tr-doors",
  category: "transitions",
  title: "Puertas",
  description:
    "Dos hojas entran desde los bordes y se cierran de golpe sobre la escena, con rebote y sacudón de cámara. Después de un instante se destraban y se abren en 3D hacia la cámara, girando sobre sus bisagras, y detrás aparece la escena nueva.",
  component: DoorsDemo,
  defaultProps: DOORS_DEFAULTS,
  propsDoc: {
    seam: "Dónde se juntan las hojas: vertical (izquierda y derecha), horizontal (arriba y abajo) o auto (vertical, salvo en cuadros muy altos como 9:16).",
    handles: "Si las hojas llevan manijas y molduras. En false quedan lisas.",
    sound: "Si suenan el swoosh del cierre, el golpe, el clic al destrabarse y el whoosh al abrirse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 27,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "rojo-negro",
  sounds: ["swoosh", "hit", "click", "whoosh"],
  tags: ["puertas", "3d", "golpe", "revelar", "bisagra", "cierre"],
  tips: [
    "Sirve para revelar algo importante: un producto, un resultado, el título de una sección. El golpe del cierre marca el corte.",
    "En formatos verticales, auto cierra las hojas de arriba y abajo; si querés puertas de verdad, forzá seam vertical.",
    "Con handles en false las hojas quedan lisas y la transición se siente más gráfica que literal.",
  ],
});
