import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, useClapy, type Palette } from "../../system";
import {
  brightest,
  bump,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  lerp,
  r1,
  rgb01,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { r3, smooth } from "./_shared-b";

/**
 * TV off: the old scene switches off like a tube set. The picture brightens and collapses into a
 * glowing line, the line shrinks into a dot that flares and dies, and after a beat of darkness the
 * new scene switches on: a dot lights up, stretches into a line and the line opens into the
 * picture, overexposed and scan-lined at first, until it settles.
 */
export type TvOffOptions = {
  /** Glow around the picture, the line and the dot, and a flash when the dot flares. */
  glow: boolean;
  /** Scan lines over the picture while it is squeezed. */
  scanlines: boolean;
  sound: boolean;
};

export const TV_OFF_DEFAULTS: TvOffOptions = { glow: true, scanlines: true, sound: true };

/** Recommended timing: 30 frames. */
export const tvOffTiming = linearTiming({ durationInFrames: 30 });

// Phases, as progress of the transition.
const SQUEEZE: [number, number] = [0, 0.3]; // the old picture collapses into a line
const SHRINK: [number, number] = [0.3, 0.45]; // the line shrinks into a dot
const DIE: [number, number] = [0.45, 0.58]; // the dot flares and dies
const IGNITE: [number, number] = [0.64, 0.67]; // a new dot lights up
const GROW: [number, number] = [0.66, 0.76]; // ...stretches into a line
const OPEN: [number, number] = [0.75, 0.98]; // ...and the line opens into the new picture

/** How the new picture opens: quick, but readable. */
const OPENING = Easing.bezier(0.33, 0.85, 0.4, 1);

/** The phosphor glow: the most cyan accent in multi palettes, the light color in dúo ones. */
function glowOf(p: Palette): string {
  if (p.kind !== "multi" || p.accents.length === 0) return brightest(p);
  let best = p.accents[0];
  let score = -Infinity;
  for (const c of p.accents) {
    const [r, g, b] = rgb01(c);
    const s = Math.min(g, b) - r + 0.3 * Math.max(r, g, b);
    if (s > score) {
      score = s;
      best = c;
    }
  }
  return best;
}

/** Layered glow around the beam (and the squeezed picture), `g` = strength (1 = normal). */
function glowShadow(L: number, color: string, g: number): string | undefined {
  if (g <= 0) return undefined;
  return [
    `0 0 ${r1(0.9 * L)}px ${r1(0.3 * L)}px ${alpha(color, r3(Math.min(1, 0.85 * g)))}`,
    `0 0 ${r1(4 * L)}px ${r1(0.9 * L)}px ${alpha(color, r3(Math.min(1, 0.4 * g)))}`,
    `0 0 ${r1(12 * L)}px ${r1(2.5 * L)}px ${alpha(color, r3(Math.min(1, 0.18 * g)))}`,
  ].join(", ");
}

type Look = {
  /** Horizontal and vertical scale of the picture. */
  sx: number;
  sy: number;
  /** Overexposure (light added on top), 0–1. */
  boost: number;
  /** Solid wash in the beam color, 0–1 (1 = the picture is just a bright band). */
  white: number;
  /** Scan line strength, 0–1. */
  lines: number;
  /** Glow around the picture, 0–1. */
  halo: number;
  /** Darkened corners, 0–1. */
  vignette: number;
};

/**
 * The scene, squeezed and lit as `look` says (`null` = untouched). It keeps its place in the tree
 * all along, hidden with opacity when the beam stands in for it, so the scene never remounts.
 */
function Picture({ look, hidden = false, children }: { look: Look | null; hidden?: boolean; children: ReactNode }) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const dark = darkest(palette);
  const light = brightest(palette);
  const glow = glowOf(palette);
  const L = Math.max(2, 0.009 * vmin);
  const lit = hidden ? null : look;
  const w = W * (look?.sx ?? 1);
  const h = H * (look?.sy ?? 1);
  const top = (H - h) / 2;
  // Scan lines in screen space (they don't squash with the picture), a whole number of pixels.
  const period = Math.max(3, Math.round(4 * u));
  const gap = Math.max(1, Math.round(period * 0.45));
  const lineColor = alpha(dark, r3(0.3 * (lit?.lines ?? 0)));
  return (
    <>
      <AbsoluteFill
        style={
          look
            ? { transform: `scale(${r3(look.sx)}, ${Math.max(0.0005, Math.round(look.sy * 10000) / 10000)})`, opacity: hidden ? 0 : undefined }
            : undefined
        }
      >
        {children}
        {lit && lit.vignette > 0 ? (
          <AbsoluteFill
            style={{
              backgroundImage: `radial-gradient(ellipse 75% 70% at 50% 50%, ${alpha(dark, 0)} 55%, ${alpha(dark, r3(0.7 * lit.vignette))} 100%)`,
            }}
          />
        ) : null}
        {lit && lit.boost > 0 ? <AbsoluteFill style={{ backgroundColor: alpha(glow, r3(lit.boost)), mixBlendMode: "plus-lighter" }} /> : null}
        {lit && lit.white > 0 ? <AbsoluteFill style={{ backgroundColor: alpha(light, r3(lit.white)) }} /> : null}
      </AbsoluteFill>
      {lit && (lit.lines > 0 || lit.halo > 0) ? (
        <div
          style={{
            position: "absolute",
            left: r1((W - w) / 2),
            top: r1(top),
            width: r1(w),
            height: r1(Math.max(1, h)),
            backgroundImage:
              lit.lines > 0
                ? `repeating-linear-gradient(to bottom, ${lineColor} 0px, ${lineColor} ${gap}px, transparent ${gap}px, transparent ${period}px)`
                : undefined,
            backgroundPosition: `0px ${r1(-top)}px`,
            boxShadow: glowShadow(L, glow, lit.halo),
          }}
        />
      ) : null}
    </>
  );
}

/** The bright beam: a line with round ends (a dot when it is as wide as it is thick), glowing. */
function Beam({ w, h, glowing, opacity = 1 }: { w: number; h: number; glowing: number; opacity?: number }) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const L = Math.max(2, 0.009 * vmin);
  const glow = glowOf(palette);
  const g = clamp(glowing, 0, 2);
  return (
    <div
      style={{
        position: "absolute",
        left: r1((W - w) / 2),
        top: r1((H - h) / 2),
        width: r1(w),
        height: r1(h),
        borderRadius: r1(h / 2),
        opacity: r3(opacity),
        backgroundColor: brightest(palette),
        boxShadow: glowShadow(L, glow, g),
      }}
    />
  );
}

function TvOffPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<TvOffOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const glowOn = passedProps.glow;
  const linesOn = passedProps.scanlines;
  const L = Math.max(2, 0.009 * vmin);
  const flat = L / H;

  // Each scene keeps the same place in the tree all along (no remounts, so its audio and state carry
  // through the transition); the beam stands in for it while it is hidden.
  if (!entering) {
    // Switching off: squeeze, shrink, flare and die, over a dark screen.
    const t1 = seg(p, ...SQUEEZE);
    const fall = Math.pow(t1, 1.7);
    const t2 = seg(p, ...SHRINK);
    const t3 = seg(p, ...DIE);
    const flash = glowOn ? bump(p, SHRINK[1] - 0.05, SHRINK[1] + 0.09) : 0;
    const glow = glowOf(palette);
    const look: Look = {
      sx: 1 + 0.04 * fall,
      sy: lerp(1, flat, fall),
      boost: 0.85 * smooth(t1, 0.05, 0.85),
      white: smooth(t1, 0.8, 1),
      lines: linesOn ? smooth(t1, 0, 0.45) : 0,
      halo: glowOn ? smooth(t1, 0.35, 1) : 0,
      vignette: smooth(t1, 0, 0.6),
    };
    // The dot flares as the line arrives, then shrinks and fades like phosphor.
    const dot = L * (1 + 0.9 * bump(t3, 0, 0.45)) * (1 - smooth(t3, 0.3, 1));
    return (
      <AbsoluteFill style={{ backgroundColor: active ? darkest(palette) : undefined }}>
        <Picture look={active ? look : null} hidden={active && p >= SQUEEZE[1]}>
          {children}
        </Picture>
        {active && p >= SQUEEZE[1] && p < DIE[0] ? (
          <Beam w={lerp(1.04 * W, L, EASE.inOut(t2))} h={L} glowing={glowOn ? 1 : 0} />
        ) : null}
        {active && p >= DIE[0] && dot > 0.3 ? (
          <Beam w={dot} h={dot} glowing={glowOn ? 1 + 0.7 * bump(t3, 0, 0.45) : 0} opacity={1 - smooth(t3, 0.55, 1)} />
        ) : null}
        {active && flash > 0 ? (
          <AbsoluteFill
            style={{
              backgroundImage: `radial-gradient(circle at 50% 50%, ${alpha(glow, r3(0.5 * flash))} 0px, ${alpha(glow, r3(0.16 * flash))} ${r1(0.14 * vmin)}px, ${alpha(glow, 0)} ${r1(0.55 * Math.max(W, H))}px)`,
              mixBlendMode: "plus-lighter",
            }}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  // Switching on: a dot, a line, then the picture opens, overexposed at first.
  const shown = p >= 1 || (active && p >= IGNITE[0]);
  const t4 = seg(p, ...IGNITE);
  const t5 = seg(p, ...GROW);
  const t6 = seg(p, ...OPEN);
  const open = OPENING(t6);
  const frame = Math.round(p * T);
  const flicker = 0.88 + 0.24 * rnd("tv-off", frame);
  const look: Look = {
    sx: lerp(1.04, 1, open),
    sy: lerp(flat, 1, open),
    boost: 0.85 * (1 - smooth(t6, 0.05, 0.9)) * flicker,
    white: 1 - smooth(t6, 0, 0.3),
    lines: linesOn ? 1 - smooth(t6, 0.3, 1) : 0,
    halo: glowOn ? 1 - smooth(t6, 0, 0.45) : 0,
    vignette: 1 - smooth(t6, 0.15, 1),
  };
  const growing = p < GROW[0] ? L * (0.35 + 0.65 * EASE.out(t4)) : lerp(L, 1.04 * W, EASE.out(t5));
  return (
    <AbsoluteFill style={{ opacity: shown ? undefined : 0 }}>
      <Picture look={active ? look : null} hidden={active && p < OPEN[0]}>
        {children}
      </Picture>
      {active && p >= IGNITE[0] && p < OPEN[0] ? (
        <Beam
          w={growing}
          h={p < GROW[0] ? growing : L}
          glowing={glowOn ? 1 + 0.6 * (1 - t5) : 0}
          opacity={p < GROW[0] ? 0.4 + 0.6 * t4 : 1}
        />
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "click", at: 0, volume: 0.45 },
          { name: "whoosh-reverse", at: SHRINK[1] * T - 11, volume: 0.6 },
          { name: "pop", at: IGNITE[0] * T, volume: 0.3 },
          { name: "swish-up", at: (OPEN[0] + 0.03) * T - 17, volume: 0.45 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The TV switching off and on as a @remotion/transitions presentation. */
export function tvOff(options: Partial<TvOffOptions> = {}): TransitionPresentation<TvOffOptions> {
  return { component: TvOffPresentation, props: { ...TV_OFF_DEFAULTS, ...options } };
}

function TvOffDemo(props: TvOffOptions) {
  return <TransitionDemo presentation={tvOff(props)} timing={tvOffTiming} />;
}

const T = 30;
export const tvOffEntry = defineEntry<TvOffOptions>({
  id: "tr-tv-off",
  category: "transitions",
  title: "Apagado de tele",
  description:
    "La escena se apaga como un televisor de tubo: la imagen se encandila y se aplasta en una línea que brilla, la línea se encoge hasta un punto que destella y se muere. Después de un instante a oscuras, la escena nueva se prende desde un punto, se estira en una línea y se abre, sobreexpuesta y con líneas de barrido hasta que se asienta.",
  component: TvOffDemo,
  defaultProps: TV_OFF_DEFAULTS,
  propsDoc: {
    glow: "Si la imagen, la línea y el punto brillan con un halo, con un destello cuando el punto se apaga.",
    scanlines: "Si se ven líneas de barrido sobre la imagen mientras se aplasta y se abre.",
    sound: "Si suenan el clic del botón, el zumbido del apagado, el chispazo del encendido y el barrido al abrirse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 7,
  timeline: demoTimeline(T, 0.1, 0.85),
  palette: "blanco-negro",
  sounds: ["click", "whoosh-reverse", "pop", "swish-up"],
  tags: ["tele", "televisor", "apagado", "retro", "crt", "línea", "brillo"],
  tips: [
    "Funciona como cierre de bloque o cambio de tema: el instante a oscuras marca un corte claro.",
    "Con glow apagado queda más gráfico y plano, ideal para estéticas minimalistas.",
    "Combinala con escenas de estética retro o de archivo para reforzar la idea de pantalla vieja.",
  ],
});
