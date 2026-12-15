import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { CSSProperties } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy, type Palette } from "../../system";
import {
  brightest,
  bump,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  dirVector,
  lerp,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";
import { r3, Stage } from "./_shared-b";

/**
 * Card stack: the old scene shrinks into a rounded card with a soft shadow, on top of a small deck
 * whose first card is the new scene. The old card flies off with a turn, the deck moves up one
 * place and the new card grows back to full frame.
 *
 * The old card has to stay on top of the new scene while it flies away, but TransitionSeries draws
 * the entering scene last. The old card gets a positive z-index for that: TransitionSeries' scene
 * containers do not create stacking contexts, so it lands above the new scene, while the table and
 * the spare cards (z-index auto) stay below it.
 */
export type CardStackOptions = {
  /** Where the old card flies to. */
  direction: Direction;
  /** Spare cards peeking out under the new one (0 to 3). */
  cards: number;
  sound: boolean;
};

export const CARD_STACK_DEFAULTS: CardStackOptions = { direction: "left", cards: 2, sound: true };

/** Recommended timing: 32 frames. */
export const cardStackTiming = linearTiming({ durationInFrames: 32 });

/** Card size, as a share of the frame. */
const CARD = 0.74;
/** Each card down the deck is this much smaller... */
const SHRINK = 0.93;

const SHRINK_END = 0.32;
const FLY = [0.27, 0.62] as const;
const ADVANCE = [0.38, 0.66] as const;
const EXPAND = [0.62, 1] as const;

function spareColors(p: Palette): string[] {
  return p.kind === "multi" ? [accentAt(p, 1), accentAt(p, 3), accentAt(p, 4)] : [p.ink, alpha(p.ink, 0.55), alpha(p.ink, 0.3)];
}

function CardStackPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<CardStackOptions>) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const radius = 0.045 * vmin;
  const step = 0.065 * H;
  const spares = Math.max(0, Math.min(3, Math.round(passedProps.cards)));
  const shadowColor = darkest(palette);
  const rimColor = brightest(palette);

  const advance = EASE.inOut(seg(p, ADVANCE[0], ADVANCE[1]));

  /** Style of a card at deck level `level` (0 = front), with an extra scale `k` and offset. */
  const card = (scale: number, x: number, y: number, rot: number, lift: number): CSSProperties => ({
    position: "absolute",
    inset: 0,
    transform: `translate(${r1(x)}px, ${r1(y)}px) rotate(${r3(rot)}deg) scale(${r3(scale)})`,
    borderRadius: lift > 0 ? r1(radius / Math.max(0.05, scale)) : undefined,
    overflow: "hidden",
    boxShadow:
      lift > 0.01
        ? `0 ${r1((26 * u) / scale)}px ${r1((70 * u) / scale)}px ${alpha(shadowColor, 0.55 * lift)}, 0 ${r1((6 * u) / scale)}px ${r1((16 * u) / scale)}px ${alpha(shadowColor, 0.35 * lift)}`
        : undefined,
  });
  /** A light rim over the card's content, so its edge reads on a dark table too. */
  const rim = (scale: number, amount: number) =>
    amount > 0.01 ? (
      <AbsoluteFill style={{ borderRadius: "inherit", boxShadow: `inset 0 0 0 ${r1(Math.max(1, (2 * u) / scale))}px ${alpha(rimColor, 0.38 * amount)}` }} />
    ) : null;
  const levelScale = (level: number) => CARD * Math.pow(SHRINK, level);
  const levelY = (level: number) => step * level;

  if (!entering) {
    // The old card: shrinks, then flies off with a turn.
    const q = EASE.inOut(seg(p, 0, SHRINK_END));
    const f = EASE.in(seg(p, FLY[0], FLY[1]));
    const m = dirVector(passedProps.direction);
    const horizontal = m.x !== 0;
    const reach = horizontal ? W / 2 + CARD * (W / 2 + H / 2) + 60 * u : H / 2 + CARD * (H / 2 + W / 2) + 60 * u;
    const sign = horizontal ? m.x : -m.y;
    // A small wind-up the other way before the throw.
    const wind = 0.03 * bump(p, FLY[0] - 0.08, FLY[0] + 0.12);
    const dx = horizontal ? m.x * (reach * f - wind * W) : 0.1 * W * f * (m.y < 0 ? 1 : -1);
    const dy = horizontal ? -0.12 * H * f : m.y * (reach * f - wind * H);
    const rot = (horizontal ? 13 : 7) * sign * f;
    const scale = lerp(1, CARD, q) * (1 - 0.05 * f);
    // A tiny lift before the throw: the card rises a little as it shrinks.
    const lift = -0.012 * H * q * (1 - f);
    const spare = spareColors(palette);
    return (
      <AbsoluteFill>
        {active ? (
          <>
            <Stage palette={palette} />
            {/* Spare cards under the new one, drawn back to front. */}
            {Array.from({ length: spares }, (_, k) => spares - 1 - k).map((k) => {
              const level = 2 + k - advance;
              return (
                <div
                  key={k}
                  style={{
                    ...card(levelScale(level), 0, levelY(level), 0, 1),
                    backgroundColor: spare[k % spare.length],
                    // Spare cards come out from behind the shrinking old card.
                    opacity: r3(seg(p, 0.04, 0.2)),
                  }}
                />
              );
            })}
          </>
        ) : null}
        <div
          style={{
            ...(active ? card(scale, dx, dy + lift, rot, q) : { position: "absolute", inset: 0 }),
            zIndex: active ? 2 : undefined,
          }}
        >
          {children}
          {active ? rim(scale, q) : null}
        </div>
      </AbsoluteFill>
    );
  }

  // The new card: second in the deck, moves to the front, then grows to full frame.
  const e = EASE.inOut(seg(p, EXPAND[0], EXPAND[1]));
  const level = 1 - advance;
  const scale = lerp(levelScale(level), 1, e);
  const y = lerp(levelY(level), 0, e);
  const lift = 1 - e;
  // Cards further back are a little darker.
  const shade = 0.28 * level;
  return (
    <AbsoluteFill>
      <div style={{ ...(active ? card(scale, 0, y, 0, lift) : { position: "absolute", inset: 0 }), opacity: p <= 0 ? 0 : undefined }}>
        {children}
        {active && shade > 0.005 ? <AbsoluteFill style={{ backgroundColor: alpha(darkest(palette), shade) }} /> : null}
        {active ? rim(scale, lift) : null}
      </div>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "click", at: 1, volume: 0.5 },
          { name: "swoosh", at: 0.52 * T - 8, volume: 0.8 },
          { name: "pop", at: ADVANCE[1] * T, volume: 0.35 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The card stack as a @remotion/transitions presentation. */
export function cardStack(options: Partial<CardStackOptions> = {}): TransitionPresentation<CardStackOptions> {
  return { component: CardStackPresentation, props: { ...CARD_STACK_DEFAULTS, ...options } };
}

function CardStackDemo(props: CardStackOptions) {
  return <TransitionDemo presentation={cardStack(props)} timing={cardStackTiming} />;
}

const T = 32;
export const cardStackEntry = defineEntry<CardStackOptions>({
  id: "tr-card-stack",
  category: "transitions",
  title: "Tarjetas",
  description:
    "La escena se achica en una tarjeta con esquinas redondeadas y sombra suave, arriba de un mazo. La tarjeta sale volando con un giro, el mazo sube un lugar y la escena nueva crece desde su tarjeta hasta ocupar todo el cuadro.",
  component: CardStackDemo,
  defaultProps: CARD_STACK_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde sale volando la tarjeta vieja: left, right, up o down.",
    cards: "Cuántas tarjetas de repuesto asoman debajo de la nueva, de 0 a 3.",
    sound: "Si suenan el clic al levantar la tarjeta, el swoosh del vuelo y el pop al acomodarse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 17,
  timeline: demoTimeline(T, 0.1, 0.9),
  palette: "crema-tinta",
  sounds: ["click", "swoosh", "pop"],
  tags: ["tarjetas", "mazo", "cards", "sombra", "interfaz", "swipe"],
  tips: [
    "Ideal para pasar de un ítem al siguiente en una lista, un ranking o un catálogo: se siente como deslizar tarjetas en una app.",
    "Alterná direction entre left y right en cortes seguidos para que no se vuelva monótono.",
    "Con paletas de fondo claro (crema-tinta) la sombra se lee mejor; en fondos oscuros el filo claro de la tarjeta es el que marca el borde.",
  ],
});
