import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, pairAt, progress, Sfx, useClapy, type Palette } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady } from "./_shared";

export type MarqueeProps = {
  text: string;
  /** Text of the second band (empty = same as the first). */
  text2: string;
  /** 1 or 2 bands. */
  rows: number;
  /** Tilt in degrees. */
  tilt: number;
  /** With 2 bands and a tilt: cross them in an X instead of stacking them. */
  crossed: boolean;
  /** Speed in units per frame. */
  speed: number;
  separator: "punto" | "estrella" | "rombo" | "flecha";
  sound: boolean;
};

const SEP = 0.34;
const SEP_GAP = 0.42;

function Separator({ kind, size, color, dir }: { kind: MarqueeProps["separator"]; size: number; color: string; dir: 1 | -1 }) {
  const shape =
    kind === "estrella" ? (
      <path
        d={Array.from({ length: 10 }, (_, i) => {
          const r = i % 2 === 0 ? 50 : 21;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          return `${i === 0 ? "M" : "L"} ${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
        }).join(" ") + " Z"}
      />
    ) : kind === "rombo" ? (
      <path d="M 0 -50 L 36 0 L 0 50 L -36 0 Z" />
    ) : kind === "flecha" ? (
      <path d="M -46 -12 L 6 -12 L 6 -40 L 50 0 L 6 40 L 6 12 L -46 12 Z" transform={dir < 0 ? "scale(-1 1)" : undefined} />
    ) : (
      <circle r={40} />
    );
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ flexShrink: 0, display: "block" }} fill={color}>
      {shape}
    </svg>
  );
}

function Band({
  text,
  colors,
  border,
  fontSize,
  bandH,
  length,
  unitW,
  offset,
  dir,
  separator,
  reveal,
  hide,
  rotate,
  x: dx,
  y,
}: {
  text: string;
  colors: { bg: string; fg: string };
  border: string | null;
  fontSize: number;
  bandH: number;
  length: number;
  unitW: number;
  offset: number;
  dir: 1 | -1;
  separator: MarqueeProps["separator"];
  reveal: number;
  hide: number;
  rotate: number;
  x: number;
  y: number;
}) {
  const font = fontSpec("condensed", true);
  const count = Math.ceil(length / unitW) + 2;
  const shift = ((offset % unitW) + unitW) % unitW;
  const x = dir < 0 ? -shift : -unitW + shift;
  const sep = fontSize * SEP;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: length,
        height: bandH,
        marginLeft: -length / 2 + dx,
        marginTop: -bandH / 2 + y,
        transform: `rotate(${rotate}deg)`,
        clipPath: `inset(0 ${(1 - reveal) * 100}% 0 ${hide * 100}%)`,
        backgroundColor: colors.bg,
        overflow: "hidden",
        borderTop: border ? `${bandH * 0.05}px solid ${border}` : undefined,
        borderBottom: border ? `${bandH * 0.05}px solid ${border}` : undefined,
      }}
    >
      <div style={{ display: "flex", height: "100%", alignItems: "center", transform: `translateX(${x}px)` }}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", width: unitW, flexShrink: 0 }}>
            <div style={{ ...fontStyle(font, fontSize), color: colors.fg, lineHeight: 1 }}>{text}</div>
            <div style={{ margin: `0 ${fontSize * SEP_GAP}px` }}>
              <Separator kind={separator} size={sep} color={colors.fg} dir={dir} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Second band colors: the inverse pair; in a two-color palette it gets ink rules to stand out. */
function secondBand(palette: Palette) {
  const c = pairAt(palette, 1);
  return { colors: c, border: c.bg === palette.paper ? palette.ink : null };
}

/** Infinite ticker bands: one or two rows running opposite ways, flat or crossed in an X. */
export function Marquee({ text, text2, rows, tilt, crossed, speed, separator, sound }: MarqueeProps) {
  const frame = useCurrentFrame();
  const { width, height, u, ut, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const font = fontSpec("condensed", true);
  const fontSize = (isPortrait ? 104 : 112) * ut;
  const bandH = fontSize * 1.34;
  const second = (text2 ?? "").trim() || text;
  const units = useMemo(() => {
    const extra = (SEP + 2 * SEP_GAP) * fontSize;
    const w = (t: string) => (textWidth100(t, font, ready) * fontSize) / 100 + extra;
    return [w(text), w(second)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, second, fontSize, ready]);
  const length = Math.hypot(width, height) + 400 * u;
  const two = rows >= 2;
  const cross = two && crossed && Math.abs(tilt) > 0.01;
  const pace = speed * u;
  const travel = pace * (frame + 26 * progress(frame, 0, 34, EASE.out));
  const outStart = durationInFrames - 16;
  const reveal = (d: number) => progress(frame, d, 20, EASE.inOut);
  const hide = (d: number) => progress(frame, outStart + d, 14, EASE.in);
  const b = secondBand(palette);
  const a = pairAt(palette, 0);
  // Stacked bands sit side by side along the normal of the tilt, so they touch exactly.
  const d = cross || !two ? 0 : bandH / 2;
  const rad = (tilt * Math.PI) / 180;
  const nx = -Math.sin(rad) * d;
  const ny = Math.cos(rad) * d;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {two && (
        <Band
          text={second}
          colors={b.colors}
          border={b.border}
          fontSize={fontSize}
          bandH={bandH}
          length={length}
          unitW={units[1]}
          offset={travel}
          dir={1}
          separator={separator}
          reveal={reveal(5)}
          hide={hide(3)}
          rotate={cross ? -tilt : tilt}
          x={nx}
          y={ny}
        />
      )}
      <Band
        text={text}
        colors={a}
        border={null}
        fontSize={fontSize}
        bandH={bandH}
        length={length}
        unitW={units[0]}
        offset={travel * 1.06}
        dir={-1}
        separator={separator}
        reveal={reveal(0)}
        hide={hide(0)}
        rotate={tilt}
        x={-nx}
        y={-ny}
      />
      <Sfx name="whoosh" at={0} volume={0.7} enabled={sound} />
      <Sfx name="swoosh" at={outStart} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const marqueeEntry = defineEntry<MarqueeProps>({
  id: "txt-marquee",
  category: "text",
  title: "Marquesina",
  description:
    "Bandas de texto que corren sin fin, una o dos en sentidos opuestos, rectas o cruzadas en X. Para titulares tipo «último momento», cortinas entre escenas o un fondo con mucha energía.",
  component: Marquee,
  defaultProps: {
    text: "Último momento",
    text2: "No te lo pierdas",
    rows: 2,
    tilt: -6,
    crossed: false,
    speed: 7,
    separator: "punto",
    sound: true,
  },
  propsDoc: {
    text: "Texto de la primera banda (se repite y va en mayúsculas).",
    text2: "Texto de la segunda banda. Vacío para repetir el de la primera.",
    rows: "Cantidad de bandas: 1 o 2. Con 2 corren en sentidos opuestos.",
    tilt: "Inclinación en grados (0 = rectas). Entre -8 y 8 se ve dinámica sin perder lectura.",
    crossed: "Con 2 bandas inclinadas, si se cruzan en X (tipo cinta de peligro) en vez de ir una pegada a la otra.",
    speed: "Velocidad en unidades por cuadro (7 ≈ 210 px por segundo en Full HD).",
    separator: "Separador entre repeticiones: punto, estrella, rombo o flecha (apunta hacia donde corre).",
    sound: "Si suena un whoosh al entrar y un swoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 60,
  palette: "rojo-negro",
  sounds: ["whoosh", "swoosh"],
  tags: ["marquesina", "ticker", "banda", "último momento", "cinta"],
  tips: [
    "Textos de 2 a 4 palabras: la banda los repite, así que cortos se leen mejor.",
    "Con crossed en true y tilt -8 queda el clásico cruce de cintas; la banda de abajo se lee menos, así que poné ahí el texto secundario.",
    "Sobre video, una sola banda recta abajo funciona como cintillo de noticias.",
  ],
});
