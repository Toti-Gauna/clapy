import { Children, type ReactNode } from "react";
import { AbsoluteFill, random } from "remotion";
import { DemoScene, FakeCamera, FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { darkest, EM, Scaled, Slot, useLife } from "./_shared";

export type PolaroidStackProps = {
  /** One caption per card (also sets how many cards there are). */
  captions: string[];
  /** Frames between one card and the next. */
  every: number;
  sound: boolean;
};

/** Card proportions, relative to its width: square photo and a thick bottom margin. */
const MARGIN = 0.06;
const PHOTO = 1 - MARGIN * 2;
const BOTTOM = 0.26;
const CARD_RATIO = MARGIN + PHOTO + BOTTOM;

/** Size of each card for the current frame and number of cards (captions stay visible). */
export function polaroidSize(n: number, { box, isPortrait, isLandscape }: { box: { width: number; height: number }; isPortrait: boolean; isLandscape: boolean }) {
  const k = Math.max(0, n - 1);
  const cw = isPortrait
    ? Math.min(box.width * 0.7, (box.height * 0.96) / (CARD_RATIO * (1 + k * 0.27)))
    : isLandscape
      ? Math.min(box.width / (1 + k * 0.8), (box.height * 0.78) / CARD_RATIO)
      : Math.min(box.width * 0.5, (box.height * 0.94) / (CARD_RATIO * (1 + k * 0.25)));
  return { cw, ch: cw * CARD_RATIO, photo: cw * PHOTO };
}

/**
 * Instant-photo cards that drop one by one onto a loose stack, each with its own tilt, develop
 * like instant film and fly off at the end of the Sequence. Each child is the photo of one card.
 * Landscape spreads the stack sideways; portrait spreads it downwards.
 */
export function PolaroidStack({ captions, every, sound, children }: PolaroidStackProps & { children?: ReactNode }) {
  const { frame, durationInFrames } = useLife(1, 1);
  const clapy = useClapy();
  const { u, ut, box, palette, font, isPortrait, isLandscape } = clapy;
  const items = Children.toArray(children);
  const n = Math.max(1, captions.length || items.length);
  const { cw, ch, photo } = polaroidSize(n, clapy);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Landscape: a fan from left to right. Portrait and square: a cascade that climbs, so each
  // caption peeks out under the next card.
  const spreadX = isLandscape ? (box.width - cw) * 0.94 : isPortrait ? (box.width - cw) * 0.6 : (box.width - cw) * 0.9;
  const spreadY = isLandscape ? (box.height - ch) * 0.4 : box.height * (isPortrait ? 0.96 : 0.94) - ch;
  const gapF = Math.max(6, every);
  const outStart = durationInFrames - 20 - (n - 1) * 4;
  const film = darkest(palette);

  const cards = Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) - 0.5 : 0;
    const j1 = random(`polaroid-x-${i}`) - 0.5;
    const j2 = random(`polaroid-y-${i}`) - 0.5;
    const rest = (random(`polaroid-r-${i}`) - 0.5) * 16 + (i % 2 ? 3 : -3);
    const fx = isPortrait ? j1 * spreadX : t * spreadX + j1 * 16 * u;
    const fy = isLandscape ? j2 * spreadY + (i % 2 ? 1 : -1) * ch * 0.04 : -t * spreadY + j2 * 14 * u;
    // Drop in from a side, alternating.
    const at = 6 + i * gapF;
    const p = progress(frame, at, 20, EASE.out);
    const rot = progress(frame, at, 24, EASE.back);
    const fromAngle = (i * 2.4 + 0.6) % (Math.PI * 2);
    const dist = Math.max(box.width, box.height) * 0.9;
    const land = progress(frame, at + 14, 8, EASE.out);
    const bump = Math.sin(land * Math.PI) * 0.025;
    const develop = progress(frame, at + 10, 40, EASE.inOut);
    // Leave: the top card first.
    const out = progress(frame, outStart + (n - 1 - i) * 4, 16, EASE.in);
    const x = cx + fx + Math.cos(fromAngle) * dist * (1 - p) + out * (i % 2 ? 1 : -1) * 260 * u;
    const y = cy + fy + Math.sin(fromAngle) * dist * (1 - p) + out * dist * 0.9;
    const angle = mix(rest + (i % 2 ? 40 : -40), rest, rot) + out * (i % 2 ? 24 : -24);
    const scale = mix(1.3, 1, p) - bump;
    const cardBg = palette.kind === "multi" ? accentAt(palette, i) : palette.ink;
    const textColor = onColor(palette, cardBg);
    const caption = captions[i] ?? "";
    const capSize = Math.min(30 * ut, (cw * 0.84) / Math.max(4, caption.length * (EM.mono + 0.12)));
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x - cw / 2,
          top: y - ch / 2,
          width: cw,
          height: ch,
          transform: `rotate(${angle}deg) scale(${scale})`,
          opacity: frame < at ? 0 : 1,
          borderRadius: cw * 0.012,
          backgroundColor: cardBg,
          outline: `${4 * u}px solid ${palette.paper}`,
        }}
      >
        <Slot style={{ left: cw * MARGIN, top: cw * MARGIN, width: photo, height: photo, backgroundColor: film }} radius={cw * 0.004}>
          <AbsoluteFill style={{ opacity: develop, filter: `saturate(${mix(0.2, 1, develop)})` }}>{items.length ? items[i % items.length] : null}</AbsoluteFill>
          <AbsoluteFill style={{ backgroundColor: alpha(film, 0.35 * (1 - develop)) }} />
        </Slot>
        {caption && (
          <div
            style={{
              position: "absolute",
              left: cw * MARGIN,
              right: cw * MARGIN,
              top: cw * (MARGIN + PHOTO),
              height: cw * BOTTOM,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: textColor,
              fontFamily: font.mono,
              fontWeight: 700,
              fontSize: capSize,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {caption}
          </div>
        )}
      </div>
    );
  });

  return (
    <AbsoluteFill>
      {cards}
      {Array.from({ length: n }, (_, i) => (
        <Sfx key={i} name="shutter" at={6 + i * gapF + 12} volume={0.5} enabled={sound} />
      ))}
      <Sfx name="whoosh" at={outStart} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

/** Demo photo number `i`. */
function DemoPhoto({ i, size }: { i: number; size: number }) {
  const { width, height, palette } = useClapy();
  if (i % 3 === 1) {
    // A variant whose background differs from the card color, so the photo reads as a photo.
    return (
      <Scaled width={size} height={size} vw={width} vh={height}>
        <DemoScene label={String.fromCharCode(65 + i)} title="Rodaje" variant={palette.kind === "duo" ? 1 : i + 3} />
      </Scaled>
    );
  }
  if (i % 3 === 2) return <FakeScreen chrome={false} taskbar={false} />;
  return <FakeCamera />;
}

function PolaroidStackDemo(props: PolaroidStackProps) {
  const clapy = useClapy();
  const n = Math.max(1, props.captions.length);
  const { photo } = polaroidSize(n, clapy);
  return (
    <PolaroidStack {...props}>
      {Array.from({ length: n }, (_, i) => (
        <DemoPhoto key={i} i={i} size={photo} />
      ))}
    </PolaroidStack>
  );
}

export const polaroidStackEntry = defineEntry<PolaroidStackProps>({
  id: "fr-polaroid-stack",
  category: "frames",
  title: "Pila de fotos instantáneas",
  description:
    "Tarjetas tipo foto instantánea que caen una por una sobre una pila suelta, cada una con su inclinación y su epígrafe, y se revelan como película instantánea. Al final salen volando.",
  component: PolaroidStackDemo,
  defaultProps: { captions: ["Día 1", "Rodaje", "Edición", "Estreno"], every: 18, sound: true },
  propsDoc: {
    captions: "Un epígrafe por tarjeta (cortos, en mayúsculas). La cantidad de epígrafes define cuántas tarjetas hay.",
    every: "Cuadros entre una tarjeta y la siguiente.",
    sound: "Si suena un obturador de cámara cuando cae cada tarjeta y un «whoosh» al irse.",
  },
  durationInFrames: 180,
  stillFrame: 120,
  palette: "blanco-negro",
  sounds: ["shutter", "whoosh"],
  tags: ["fotos", "polaroid", "instantánea", "recuerdos", "detrás de escena", "galería"],
  tips: [
    "Cada hijo es la foto de una tarjeta (un <Img>, un video o una escena); se recorta en cuadrado.",
    "Con 3 a 5 tarjetas queda una pila legible; con más, subí la duración o bajá every.",
    "Buen cierre para un detrás de escena o un resumen de proyecto.",
  ],
});
