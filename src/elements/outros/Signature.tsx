import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, mix, progress, Sfx, useClapy, type SfxName } from "../../system";
import { dotPosition, Lockup, lockupColors, useLockupLayout, type LockupAnim } from "../intros/KineticGate";
import { contrasts, wobble } from "../intros/_shared";

export type SignatureProps = {
  name: string;
  subtitle: string;
  monogram: string;
  sound: boolean;
};

const lin = (x: number) => x;
const NAME_STEP = 1.2;
const SUB_STEP = 0.5;

/**
 * Closing signature: the dot pops and opens a circle onto paper, the lockup of the kinetic gate
 * intro (monogram, name, mono subtitle) writes itself, rests breathing, and takes itself apart.
 */
export function Signature({ name, subtitle, monogram, sound }: SignatureProps) {
  const frame = useCurrentFrame();
  const { width, height, u, palette: p, durationInFrames: D } = useClapy();
  const lay = useLockupLayout(name, subtitle, monogram);
  const colors = lockupColors(p);
  const duo = p.kind === "duo";
  const n = lay.mono.glyphs.length;
  const nLetters = [...lay.lines.join("")].length;

  // Timeline.
  const CROUCH = 7;
  const LAUNCH = 11;
  const ARRIVE = 24;
  const WIPE0 = LAUNCH;
  const WIPE_D = 18;
  const drawAt = (k: number) => 16 + k * 7;
  const NAME0 = 27;
  const SUB0 = NAME0 + nLetters * NAME_STEP + 2;
  const typed = SUB0 + lay.sub.text.length * SUB_STEP;
  const E = D - 32;
  const HOP1 = Math.min(E - 22, Math.max(typed + 14, 72));
  const HOP2 = E + 10;
  const VANISH = HOP2 + 9;

  const mono = { x: lay.small.x, y: lay.small.y, h: lay.smallH };
  const dp = dotPosition(lay.mono, mono.x, mono.y, mono.h);

  // The dot: pops big at the center, crouches, shoots up to its spot above the monogram while the
  // circle opens behind it; hops once while the lockup rests, hops again on the way out and vanishes.
  const R0 = Math.max(dp.r * 4, 46 * u);
  const fly = progress(frame, LAUNCH, ARRIVE - LAUNCH, lin);
  const flyE = EASE.back(fly);
  const crouch = EASE.out(progress(frame, CROUCH, LAUNCH - CROUCH, lin)) * (1 - progress(frame, LAUNCH, 2, lin));
  const stretch = fly > 0 && fly < 1 ? (1 - fly) * (1 - fly) : 0;
  const hop = (t0: number) => {
    const q = (frame - t0) / 10;
    return q > 0 && q < 1 ? 4 * q * (1 - q) : 0;
  };
  const h = hop(HOP1) + hop(HOP2);
  const squash = wobble(frame - 6, 0.2, 1.6, 1.3) * (1 - progress(frame, CROUCH, 1, lin)) + wobble(frame - ARRIVE, 0.24, 1.6, 1.3) + wobble(frame - (HOP1 + 10), 0.25, 1.5, 1.4);
  const dot = {
    dx: (lay.cx - dp.x) * (1 - flyE),
    dy: (lay.cy - dp.y) * (1 - flyE) - h * dp.r * 3.2,
    sx: 1 + squash * 0.8 + crouch * 0.28 - stretch * 0.3 - h * 0.12,
    sy: 1 - squash - crouch * 0.34 + stretch * 0.7 + h * 0.18,
    scale: mix(R0 / dp.r, 1, EASE.inOut(fly)) * EASE.back(progress(frame, 0, 7, lin)) * (1 - EASE.in(progress(frame, VANISH, 7, lin))),
  };

  const anim: LockupAnim = {
    mono,
    draw: lay.mono.glyphs.map(
      (_, k) => EASE.inOut(progress(frame, drawAt(k), 14, lin)) * (1 - EASE.inOut(progress(frame, E + 8 + (n - 1 - k) * 4, 12, lin))),
    ),
    letter: (i) => progress(frame, NAME0 + i * NAME_STEP, 12, lin),
    letterOut: (i) => progress(frame, E + i * 0.9, 9, lin),
    subChars: Math.max(0, (frame - SUB0) / SUB_STEP),
    subOpacity: 1 - progress(frame, E - 2, 8, lin),
    cursor: frame < SUB0 ? 0 : frame < typed ? 1 : (Math.floor((frame - typed) / 6) % 2 === 0 ? 1 : 0.15) * (1 - progress(frame, typed + 9, 5)),
    dot,
  };

  // Base color and the circle that opens from the dot onto paper (same language as the intro).
  const base = duo ? p.ink : accentAt(p, 2);
  const a0 = accentAt(p, 0);
  const baseDot = duo ? p.paper : contrasts(a0, base, 0.1) ? a0 : p.ink;
  const ring = duo ? p.paper : accentAt(p, 1);
  const ox = lay.cx;
  const oy = lay.cy;
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(width - ox, oy), Math.hypot(ox, height - oy), Math.hypot(width - ox, height - oy));
  const t = progress(frame, WIPE0, WIPE_D, lin);
  const r = t <= 0 ? -1 : mix(0, far * 1.02, EASE.inOut(t) * 0.92 + EASE.in(t) * 0.08);
  const open = r >= far;
  const ringW = Math.min(110 * u, Math.max(6 * u, r * 0.13));
  const gap = duo ? Math.min(40 * u, r * 0.07 + 3 * u) : 0;
  const breathe = 1 + 0.025 * EASE.inOut(progress(frame, NAME0, E - NAME0, lin));

  const sfx: { name: SfxName; t: number; v: number }[] = [
    { name: "pop", t: 1, v: 0.45 },
    { name: "swish-up", t: LAUNCH - 8, v: 0.3 },
    { name: "swoosh", t: WIPE0 - 2, v: 0.4 },
    { name: "click", t: ARRIVE, v: 0.4 },
    ...lay.mono.glyphs.map((_, k) => ({ name: "tick" as SfxName, t: drawAt(k) + 3, v: 0.4 })),
    ...Array.from({ length: Math.ceil(nLetters / 2) }, (_, i) => ({ name: "tick" as SfxName, t: NAME0 + i * NAME_STEP * 2 + 2, v: 0.2 })),
    ...(lay.sub.text ? [{ name: "ding" as SfxName, t: SUB0, v: 0.35 }] : []),
    { name: "tick", t: HOP1 + 10, v: 0.3 },
    { name: "swoosh", t: E, v: 0.3 },
    { name: "pop", t: VANISH, v: 0.35 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: open ? p.paper : base, overflow: "hidden" }}>
      {!open && (
        <Lockup lay={lay} colors={{ ...colors, dot: baseDot }} anim={{ ...anim, draw: anim.draw.map(() => 0), letter: () => 0, subChars: 0, cursor: 0 }} />
      )}
      {r > 0 && !open && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          <circle cx={ox} cy={oy} r={r + gap + ringW / 2} fill="none" stroke={ring} strokeWidth={ringW} />
        </svg>
      )}
      {r > 0 && (
        <AbsoluteFill style={{ backgroundColor: p.paper, clipPath: open ? undefined : `circle(${r}px at ${ox}px ${oy}px)` }}>
          <AbsoluteFill style={{ transform: `scale(${breathe})`, transformOrigin: `${lay.cx}px ${lay.cy}px` }}>
            <Lockup lay={lay} colors={colors} anim={anim} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {sfx.map((s, i) => (
        <Sfx key={i} name={s.name} at={Math.max(0, Math.round(s.t))} volume={s.v} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const signatureEntry = defineEntry<SignatureProps>({
  id: "outro-signature",
  category: "outros",
  title: "Firma",
  description:
    "El cierre que hace juego con el «Portal cinético»: un punto salta y abre un círculo, el monograma se escribe, el nombre se arma y queda respirando antes de desarmarse sobre el fondo.",
  component: Signature,
  defaultProps: { name: "Martina Sol", subtitle: "Directora creativa", monogram: "MS", sound: true },
  propsDoc: {
    name: "Nombre completo. La primera palabra va en el color principal y el resto en un acento (en paletas dúo, calado).",
    subtitle: "Línea chica en mono debajo del nombre (rol, canal o lema). Vacío para no mostrarla.",
    monogram: "Iniciales que se dibujan con trazos (letras A–Z y números). Vacío usa las iniciales del nombre.",
    sound: "Si suenan el punto, el barrido, los trazos, el tipeo y el salto final.",
  },
  durationInFrames: 150,
  stillFrame: 90,
  palette: "blanco-negro",
  sounds: ["pop", "swish-up", "swoosh", "click", "tick", "ding"],
  tags: ["cierre", "firma", "nombre", "monograma", "portfolio"],
  tips: [
    "Usala con los mismos textos que la intro «Portal cinético» (intro-kinetic-gate): el video abre y cierra con la misma firma.",
    "Termina en el color de fondo liso: podés cortar a negro o encadenar una placa final sin saltos.",
  ],
});
