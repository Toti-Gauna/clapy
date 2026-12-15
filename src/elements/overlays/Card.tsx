import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { fontSpec, useFontsReady } from "../text/_shared";
import { cornerStyle, DrawIcon, fitText, LINE, type Corner, type IconName } from "./_shared";

const TITLE = fontSpec("ui", false, { weight: 800, tracking: -0.02 });
const SUB = fontSpec("ui", false, { weight: 600, tracking: 0 });

export type CardProps = {
  title: string;
  subtitle: string;
  icon: IconName;
  position: Corner;
  /** Shows a small arrow at the right, like a link. */
  arrow: boolean;
  sound: boolean;
};

/** An info card (icon + title + subtitle) that pops in at a corner, stays and leaves. */
export function Card({ title, subtitle, icon, position, arrow, sound }: CardProps) {
  const frame = useCurrentFrame();
  const { fps, u, ut, safe, box, palette, font, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const corner: Corner = ["top-left", "top-right", "bottom-left", "bottom-right"].includes(position) ? position : "top-right";
  const left = corner.endsWith("left");
  const top = corner.startsWith("top");
  const out = durationInFrames - 16;
  const enter = pop(frame, fps, 0, { damping: 12, stiffness: 180, mass: 0.7 });
  const leave = progress(frame, out - 3, 14, EASE.in);
  const tile = 92 * ut;
  const tileBg = accentAt(palette, 0);
  const subSize = 25 * ut;
  const padL = 18 * ut;
  const padR = 28 * ut;
  const gap = 24 * ut;
  const arrowSize = 34 * ut;
  const border = Math.max(1, 2 * u);
  const chrome = padL + tile + gap + padR + 2 * border + (arrow ? arrowSize + gap : 0);
  const maxW = Math.min(box.width * (isPortrait ? 0.92 : isSquare ? 0.7 : 0.44), 760 * ut);
  // The card hugs its text. Title and subtitle shrink a little to stay on one line; longer, they
  // take two balanced lines.
  const room = (maxW - chrome) * 0.97;
  const oneLine = fitText(title, TITLE, { maxWidth: room, maxSize: 38 * ut, minSize: 38 * ut * 0.74, maxLines: 1 }, ready);
  const t =
    oneLine.lines.length <= 1
      ? oneLine
      : fitText(title, TITLE, { maxWidth: room, maxSize: 38 * ut, minSize: 38 * ut * 0.74, maxLines: 2, balance: true }, ready);
  const titleSize = t.size;
  const subOne = fitText(subtitle, SUB, { maxWidth: room, maxSize: subSize, minSize: subSize * 0.9, maxLines: 1 }, ready);
  const s =
    subOne.lines.length <= 1
      ? subOne
      : fitText(subtitle, SUB, { maxWidth: room, maxSize: subSize, minSize: subSize * 0.8, maxLines: 2, balance: true }, ready);
  const width = Math.min(maxW, chrome + Math.max(t.width, s.width) + 4);
  const textOut = progress(frame, out - 7, 8, EASE.in);
  const arrowIn = progress(frame, 14, 14, EASE.back);
  // Portrait: bottom corners stay above the app buttons.
  const safeArea = { ...safe, bottom: safe.bottom + (isPortrait ? 30 * u : 0) };
  return (
    <AbsoluteFill>
      <div
        style={{
          ...cornerStyle(corner, safeArea),
          width,
          display: "flex",
          alignItems: "center",
          gap,
          padding: `${18 * ut}px ${padR}px ${18 * ut}px ${padL}px`,
          borderRadius: 30 * ut,
          backgroundColor: palette.paper,
          border: `${border}px solid ${alpha(palette.ink, 0.16)}`,
          transform: `scale(${Math.max(0, enter) * (1 - 0.3 * leave)}) rotate(${(1 - Math.min(1, enter)) * (left ? -6 : 6)}deg)`,
          transformOrigin: `${left ? "left" : "right"} ${top ? "top" : "bottom"}`,
          opacity: Math.min(1, enter * 3) * (1 - leave),
        }}
      >
        <div
          style={{
            width: tile,
            height: tile,
            borderRadius: 22 * ut,
            backgroundColor: tileBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transform: `scale(${0.5 + 0.5 * progress(frame, 3, 14, EASE.back)})`,
          }}
        >
          <DrawIcon name={icon} size={tile * 0.54} color={onColor(palette, tileBg)} progress={progress(frame, 6, 18, EASE.out)} stroke={2.3} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
          {(t.lines.length > 0 ? t.lines : [""]).map((line, k) => (
            <div key={`t${k}`} style={{ overflow: "hidden" }}>
              <div
                style={{
                  ...LINE,
                  fontFamily: font.ui,
                  fontWeight: 800,
                  fontSize: titleSize,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.2,
                  color: palette.ink,
                  transform: `translateY(${(1 - progress(frame, 7 + k * 3, 16, EASE.out) + textOut) * 105}%)`,
                }}
              >
                {line}
              </div>
            </div>
          ))}
          {s.lines.map((line, k) => (
            <div key={k} style={{ overflow: "hidden" }}>
              <div
                style={{
                  ...LINE,
                  fontFamily: font.ui,
                  fontWeight: 600,
                  fontSize: s.size,
                  lineHeight: 1.35,
                  color: alpha(palette.ink, 0.66),
                  transform: `translateY(${(1 - progress(frame, 11 + k * 3, 16, EASE.out) + textOut) * 105}%)`,
                }}
              >
                {line}
              </div>
            </div>
          ))}
        </div>
        {arrow && (
          <svg
            width={arrowSize}
            height={arrowSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke={palette.ink}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0, opacity: arrowIn, transform: `translate(${(1 - arrowIn) * -10 * u}px, ${(1 - arrowIn) * 10 * u}px)` }}
          >
            <path d="M7 17 L17 7" />
            <path d="M8.5 7 H17 V15.5" />
          </svg>
        )}
      </div>
      <Sfx name="pop" at={0} volume={0.6} enabled={sound} />
      <Sfx name="swoosh" at={out} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

function CardDemo(props: CardProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Card {...props} />
    </AbsoluteFill>
  );
}

export const cardEntry = defineEntry<CardProps>({
  id: "ov-card",
  category: "overlays",
  title: "Tarjeta de info",
  description:
    "Una tarjeta compacta con ícono, título y subtítulo que aparece con un pop en una esquina y se va sola. Para mencionar una herramienta, un sitio, una canción o dónde encontrar algo.",
  component: CardDemo,
  defaultProps: {
    title: "Streaming",
    subtitle: "la plataforma de ejemplo",
    icon: "play",
    position: "top-right",
    arrow: true,
    sound: true,
  },
  propsDoc: {
    title: "Título de la tarjeta (una línea; si es largo termina en «…»).",
    subtitle: "Línea chica debajo. Vacío para no mostrarla.",
    icon: "Ícono que se dibuja: check, info, bell, star, bolt, heart, play, link, pin, at, chat, camera, globe, music, user, arrow-up o arrow-down.",
    position: "Esquina del área segura: top-left, top-right, bottom-left o bottom-right. En vertical las de abajo suben sobre los botones de la app.",
    arrow: "Si muestra una flechita a la derecha, como un enlace.",
    sound: "Si suena un «pop» al entrar y un swoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 54,
  palette: "menta-tinta",
  sounds: ["pop", "swoosh"],
  tags: ["tarjeta", "info", "card", "mención", "enlace"],
  tips: [
    "Ponela del lado contrario a la cara o al foco de la toma para no tapar nada.",
    "Título de una o dos palabras y subtítulo corto: se lee en el segundo que dura el pop.",
    "Para varias menciones seguidas usá ov-toast, que apila los avisos.",
  ],
});
