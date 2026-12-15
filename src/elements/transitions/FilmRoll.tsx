import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  r1,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { r3 } from "./_shared-b";

/**
 * Film roll: the camera pulls back and the scene turns out to be one frame of a film strip lying
 * on a light table (dark base, backlit perforations, frame lines, edge numbers). The strip
 * advances one frame, with the jitter of a film gate registering it, and the camera pushes back
 * into the next frame, which is the new scene.
 */
export type FilmRollOptions = {
  /** Which way the strip moves: up (the next frame comes from below) or down. */
  direction: "up" | "down";
  sound: boolean;
};

export const FILM_ROLL_DEFAULTS: FilmRollOptions = { direction: "up", sound: true };

/** Recommended timing: 30 frames. */
export const filmRollTiming = linearTiming({ durationInFrames: 30 });

// Phases, as progress of the transition.
const OUT: [number, number] = [0, 0.32]; // the camera pulls back to show the strip
const SLIDE: [number, number] = [0.27, 0.62]; // the strip advances one frame
const SETTLE: [number, number] = [0.62, 0.76]; // the gate registers it, with a jitter
const IN: [number, number] = [0.7, 1]; // the camera pushes into the new frame

/** Scale of the frames while the strip is in view. */
const ZOOM = 0.58;
/** Frame line (gap between frames), as a share of the frame height. */
const GAP = 0.07;
/** Pull of the claw: quick start, then the frame slides into place. */
const PULL = Easing.bezier(0.6, 0, 0.25, 1);

type Geometry = {
  /** Scale of a frame on screen. */
  s: number;
  /** 0 → 1 while zoomed out (for things that only exist in the strip view). */
  z: number;
  /** Strip position, in frames (0 = the old frame centered, 1 = the new one). */
  at: number;
  /** Sideways weave of the gate, in px. */
  weave: number;
  /** Vertical step between frames on screen, in px (signed by direction). */
  step: number;
  /** How far the strip moves in one frame, in px (for the motion streaks of the perforations). */
  speed: number;
};

function useGeometry(p: number, direction: FilmRollOptions["direction"], T: number): Geometry {
  const { width: W, height: H } = useClapy();
  const out = EASE.inOut(seg(p, ...OUT));
  const back = EASE.inOut(seg(p, ...IN));
  const z = clamp(out - back);
  const s = 1 - (1 - ZOOM) * z;
  const t = seg(p, ...SETTLE);
  const jitter = 0.035 * Math.sin(2 * Math.PI * 2 * t) * (1 - t) * (1 - t);
  const at = PULL(seg(p, ...SLIDE)) + jitter;
  const dt = 1 / Math.max(1, T);
  const moved = Math.abs(PULL(seg(p + dt / 2, ...SLIDE)) - PULL(seg(p - dt / 2, ...SLIDE)));
  const frame = Math.round(p * T);
  const weaving = p > SLIDE[0] && p < SETTLE[1] ? 1 : 0;
  const weave = weaving * 0.004 * W * s * (rnd("film-roll-weave", frame) - 0.5);
  const step = (direction === "down" ? -1 : 1) * H * (1 + GAP) * s;
  return { s, z, at, weave, step, speed: moved * Math.abs(step) };
}

/** A scene in its frame of the strip: scaled, placed, with the round corners of a film frame. */
function Frame({
  index,
  geo,
  flicker,
  active,
  children,
}: {
  index: number;
  geo: Geometry;
  flicker: number;
  active: boolean;
  children: ReactNode;
}) {
  const { width: W, height: H, palette } = useClapy();
  const dy = (index - geo.at) * geo.step;
  return (
    <AbsoluteFill
      style={
        active
          ? {
              transform: `translate(${r1(geo.weave)}px, ${r1(dy)}px) scale(${r3(geo.s)})`,
              borderRadius: r1(0.022 * Math.min(W, H) * geo.z),
              overflow: "hidden",
            }
          : undefined
      }
    >
      {children}
      {flicker > 0 ? <AbsoluteFill style={{ backgroundColor: alpha(darkest(palette), r3(flicker)) }} /> : null}
    </AbsoluteFill>
  );
}

/** The light table and the strip itself (everything but the two scenes). */
function Strip({ geo, flicker }: { geo: Geometry; flicker: number }) {
  const { width: W, height: H, u, font, palette } = useClapy();
  const dark = darkest(palette);
  const light = brightest(palette);
  const { s, at, weave, step, speed } = geo;
  const M = 0.12 * Math.sqrt(W * H) * s; // perforated margin, each side
  const fw = W * s;
  const fh = H * s;
  const pitch = Math.abs(step);
  const stripW = fw + 2 * M;
  const left = W / 2 - stripW / 2 + weave;
  const frameLeft = W / 2 - fw / 2 + weave;
  const cy = (n: number) => H / 2 + (n - at) * step;
  // Frames that can be on screen.
  const reach = Math.ceil(H / 2 / pitch) + 1;
  const first = Math.floor(at) - reach;
  const slots = Array.from({ length: 2 * reach + 2 }, (_, i) => first + i).filter((n) => Math.abs(cy(n) - H / 2) < H / 2 + pitch);
  const holeW = 0.36 * M;
  const holeH = 0.48 * (pitch / 4);
  const holeR = 0.25 * Math.min(holeW, holeH);
  // While the strip runs fast, the perforations streak (a cheap motion blur, which also keeps them
  // from strobing backwards).
  const streak = Math.min(speed, pitch / 4);
  const holeFade = holeH / (holeH + streak);
  const line = Math.max(1.5, 2.2 * u * s);
  const fontSize = 0.17 * M;
  return (
    <>
      <AbsoluteFill
        style={{
          backgroundColor: light,
          backgroundImage: `radial-gradient(ellipse 80% 80% at 50% 50%, ${alpha(dark, 0)} 45%, ${alpha(dark, 0.32)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: r1(left),
          top: -H,
          width: r1(stripW),
          height: 3 * H,
          // The film base lets a little of the table's light through, so dark frames still read on it.
          backgroundColor: alpha(dark, 0.88),
          boxShadow: `0 ${r1(0.012 * H * s)}px ${r1(0.05 * W * s)}px ${alpha(dark, 0.5)}`,
        }}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {slots.map((n) => {
          const y = cy(n);
          const top = y - fh / 2;
          const holes = [0, 1, 2, 3].flatMap((k) => {
            const hy = y - pitch / 2 + (k + 0.5) * (pitch / 4) - (holeH + streak) / 2;
            return [left + 0.4 * M - holeW / 2, left + stripW - 0.4 * M - holeW / 2].map((hx, side) => (
              <rect
                key={`h${k}-${side}`}
                x={r1(hx)}
                y={r1(hy)}
                width={r1(holeW)}
                height={r1(holeH + streak)}
                rx={r1(holeR)}
                fill={light}
                fillOpacity={r3(holeFade)}
              />
            ));
          });
          const label = String(((24 + n) % 100 + 100) % 100).padStart(2, "0");
          const tx = left + 0.82 * M;
          return (
            <g key={n}>
              {holes}
              {/* The frame: clear film where no scene sits in it, and a faint edge around it. */}
              <rect
                x={r1(frameLeft - line)}
                y={r1(top - line)}
                width={r1(fw + 2 * line)}
                height={r1(fh + 2 * line)}
                rx={r1(0.022 * Math.min(W, H) * s)}
                fill={n === 0 || n === 1 ? "none" : alpha(light, 0.1)}
                stroke={alpha(light, 0.42)}
                strokeWidth={r1(line)}
              />
              {/* Edge number and its mark. */}
              <polygon
                points={[
                  [tx - 0.3 * fontSize, y - 1.45 * fontSize],
                  [tx + 0.3 * fontSize, y - 1.1 * fontSize],
                  [tx - 0.3 * fontSize, y - 0.75 * fontSize],
                ]
                  .map(([px, py]) => `${r1(px)},${r1(py)}`)
                  .join(" ")}
                fill={alpha(light, r3(0.55 * holeFade))}
              />
              <text
                x={r1(tx)}
                y={r1(y + 0.35 * fontSize)}
                fontFamily={font.mono}
                fontWeight={700}
                fontSize={r1(fontSize)}
                textAnchor="middle"
                fill={alpha(light, r3(0.55 * holeFade))}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      {flicker > 0 ? <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(flicker)) }} /> : null}
    </>
  );
}

function FilmRollPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<FilmRollOptions>) {
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const geo = useGeometry(p, passedProps.direction, T);
  // Projector flicker while the strip is in view.
  const flicker = active ? 0.07 * geo.z * rnd("film-roll-flicker", Math.round(p * T)) : 0;

  // The scenes keep the same place in the tree all along (no remounts, so their audio and state
  // carry through the transition).
  if (!entering) {
    return (
      <AbsoluteFill>
        {active && geo.s < 0.9999 ? <Strip geo={geo} flicker={flicker} /> : null}
        <Frame index={0} geo={geo} flicker={flicker} active={active}>
          {children}
        </Frame>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ opacity: p <= 0 ? 0 : undefined }}>
      <Frame index={1} geo={geo} flicker={flicker} active={active}>
        {children}
      </Frame>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "shutter", at: SLIDE[0] * T, volume: 0.4 },
          { name: "swoosh", at: ((SLIDE[0] + SLIDE[1]) / 2) * T - 8, volume: 0.45 },
          { name: "click", at: SETTLE[0] * T, volume: 0.5 },
          { name: "tick", at: (SETTLE[0] + 0.06) * T, volume: 0.25 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The film roll as a @remotion/transitions presentation. */
export function filmRoll(options: Partial<FilmRollOptions> = {}): TransitionPresentation<FilmRollOptions> {
  return { component: FilmRollPresentation, props: { ...FILM_ROLL_DEFAULTS, ...options } };
}

function FilmRollDemo(props: FilmRollOptions) {
  return <TransitionDemo presentation={filmRoll(props)} timing={filmRollTiming} />;
}

const T = 30;
export const filmRollEntry = defineEntry<FilmRollOptions>({
  id: "tr-film-roll",
  category: "transitions",
  title: "Rollo de película",
  description:
    "La cámara se aleja y la escena resulta ser un cuadro de una tira de película sobre una mesa de luz, con perforaciones, líneas entre cuadros y números de borde. La tira avanza un cuadro, tiembla como en la ventanilla de un proyector y la cámara entra en el cuadro siguiente: la escena nueva.",
  component: FilmRollDemo,
  defaultProps: FILM_ROLL_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde corre la tira: up (el cuadro nuevo llega desde abajo) o down (desde arriba).",
    sound: "Si suenan el obturador, el arrastre de la tira y el clic del cuadro al trabarse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 13,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "menta-tinta",
  sounds: ["shutter", "swoosh", "click", "tick"],
  tags: ["película", "cine", "fotograma", "rollo", "analógico", "proyector"],
  tips: [
    "Ideal para recorridos por fotos o momentos: cada escena se siente como un cuadro del mismo rollo.",
    "Alterná direction up y down en transiciones seguidas para que la tira vaya y vuelva.",
    "Combinala con grano o polvo de película en las escenas para completar el look analógico.",
  ],
});
