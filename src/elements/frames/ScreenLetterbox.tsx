import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { accentOn, clamp, EM, fitLines } from "./_shared";

export type ScreenLetterboxProps = {
  /** Fraction of the recording height cut from the top (browser bar). */
  cropTop: number;
  /** Fraction of the recording height cut from the bottom (taskbar). */
  cropBottom: number;
  /** Title of the toast in the bottom band. Empty: no toast (and the strip stays centered). */
  title: string;
  bandStyle: "plain" | "ink" | "dots" | "tape";
  /** Aspect ratio of the original recording (16:9 = 1.7778). */
  aspect: number;
  /** Start with the whole recording and close the bands. */
  intro: boolean;
  titleAt: number;
  titleHold: number;
  sound: boolean;
};

/**
 * Crops the browser bar and the taskbar off a screen recording, keeps its full width (no zoom) and
 * centers the strip on paper bands. With a title, the bottom band keeps room for a toast inside the
 * safe area. `children` is the recording (it fills a box with the recording's aspect ratio).
 */
export function ScreenLetterbox({
  cropTop,
  cropBottom,
  title,
  bandStyle,
  aspect,
  intro,
  titleAt,
  titleHold,
  sound,
  children,
}: ScreenLetterboxProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width, height, fps, u, ut, safe, box, palette, font, isLandscape } = useClapy();

  // 1. The crop closes in (or is already closed).
  const p = intro ? progress(frame, 6, 26, EASE.inOut) : 1;
  const ct = clamp(cropTop, 0, 0.45) * p;
  const cb = clamp(cropBottom, 0, 0.45) * p;
  const keep = 1 - ct - cb;

  // 2. The toast, measured before the layout so the bottom band can make room for it.
  const hasTitle = title.trim().length > 0;
  const iconSize = 34 * ut;
  const padY = 14 * ut;
  const padX = 24 * ut;
  const textMax = Math.min(box.width, 1400 * u) - iconSize - padX * 2 - 18 * ut;
  const fit = fitLines(title, { width: textMax, maxSize: (isLandscape ? 30 : 36) * ut, em: EM.ui, maxLines: isLandscape ? 1 : 2, lineHeight: 1.2 });
  const toastH = Math.max(iconSize, fit.lines.length * fit.size * 1.2) + padY * 2;
  const gap = 14 * u;

  // 3. Layout: full width; fit by height only when the strip would not fit (ultrawide).
  const minBand = 0.07 * height * p;
  let recW = width;
  let recH = recW / aspect;
  if (recH * keep > height - 2 * minBand) {
    recH = (height - 2 * minBand) / keep;
    recW = recH * aspect;
  }
  const visH = recH * keep;
  const winX = (width - recW) / 2;
  let winY = (height - visH) / 2;
  if (hasTitle) {
    const need = toastH + gap * 2 + safe.bottom;
    const bottomBand = height - winY - visH;
    const up = Math.min(Math.max(0, need - bottomBand), Math.max(0, winY - 0.025 * height));
    winY -= up * p;
  }
  const seam = winY + visH;
  const regionTop = seam + gap;
  const regionBottom = height - safe.bottom;
  const toastY = regionBottom - regionTop >= toastH ? (regionTop + regionBottom - toastH) / 2 : regionBottom - toastH;

  // 4. Colors.
  const bandColor = bandStyle === "ink" ? palette.ink : palette.paper;
  const lineColor = bandStyle === "ink" ? palette.paper : palette.ink;
  const toastBg = palette.kind === "multi" ? accentOn(palette, 0, bandColor) : lineColor;
  const toastFg = onColor(palette, toastBg);
  const iconBg = palette.kind === "multi" ? toastFg : bandColor;

  // 5. Toast timing.
  const tIn = progress(frame, titleAt, 16, EASE.out);
  const tOut = progress(frame, titleAt + titleHold, 12, EASE.in);
  const iconPop = pop(frame, fps, titleAt + 4);
  const textIn = progress(frame, titleAt + 5, 14, EASE.out);
  const tape = 12 * u;

  return (
    <AbsoluteFill style={{ backgroundColor: bandColor, overflow: "hidden" }}>
      {bandStyle === "dots" && (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(circle, ${alpha(palette.ink, 0.22)} ${1.8 * u}px, transparent ${2.3 * u}px)`,
            backgroundSize: `${30 * u}px ${30 * u}px`,
            backgroundPosition: `${(width % (30 * u)) / 2}px ${winY % (30 * u)}px`,
          }}
        />
      )}
      {/* The recording strip. */}
      <div style={{ position: "absolute", left: winX, top: winY, width: recW, height: visH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -ct * recH, width: recW, height: recH }}>{children}</div>
      </div>
      {/* Hairline edges (or caution tape) along the strip. */}
      {bandStyle === "tape"
        ? [winY - tape, seam].map((y, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: winX,
                top: y,
                width: recW,
                height: tape,
                opacity: p,
                backgroundImage: `repeating-linear-gradient(135deg, ${palette.ink} 0 ${9 * u}px, ${palette.paper} ${9 * u}px ${18 * u}px)`,
                backgroundSize: `${25.456 * u}px ${25.456 * u}px`,
                backgroundPosition: `${(i ? -1 : 1) * frame * 1.2 * u}px 0`,
              }}
            />
          ))
        : (
            <div
              style={{
                position: "absolute",
                left: winX - 2 * u,
                top: winY - 2 * u,
                width: recW + 4 * u,
                height: visH + 4 * u,
                border: `${2 * u}px solid ${alpha(lineColor, bandStyle === "ink" ? 0 : 0.9 * p)}`,
              }}
            />
          )}
      {/* Title toast in the bottom band. */}
      {hasTitle && tIn > 0 && tOut < 1 && (
        <div
          style={{
            position: "absolute",
            left: box.x + box.width / 2,
            top: toastY,
            transform: `translate(-50%, ${((1 - tIn) * 26 + tOut * 18) * u}px)`,
            opacity: 1 - tOut,
            clipPath: `inset(0 ${(1 - tIn) * 100}% 0 0 round ${16 * ut}px)`,
            display: "flex",
            alignItems: "center",
            gap: 18 * ut,
            padding: `${padY}px ${padX}px ${padY}px ${padY}px`,
            borderRadius: 16 * ut,
            backgroundColor: toastBg,
            color: toastFg,
            maxWidth: box.width,
          }}
        >
          <div
            style={{
              width: iconSize,
              height: iconSize,
              flexShrink: 0,
              borderRadius: 9 * ut,
              backgroundColor: iconBg,
              transform: `scale(${iconPop})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg viewBox="0 0 10 10" style={{ width: iconSize * 0.42, height: iconSize * 0.42, marginLeft: iconSize * 0.06 }}>
              <path d="M1.5 0.8 L9.2 5 L1.5 9.2 Z" fill={toastBg} />
            </svg>
          </div>
          <div
            style={{
              fontFamily: font.ui,
              fontWeight: 600,
              fontSize: fit.size,
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
              transform: `translateX(${(1 - textIn) * 18 * ut}px)`,
              opacity: textIn,
            }}
          >
            {fit.lines.map((l, i) => (
              <div key={i} style={{ whiteSpace: "nowrap" }}>
                {l}
              </div>
            ))}
          </div>
        </div>
      )}
      {intro && <Sfx name="whoosh" at={6} volume={0.5} enabled={sound} />}
      {hasTitle && <Sfx name="pop" at={titleAt} volume={0.6} enabled={sound} />}
    </AbsoluteFill>
  );
}

function ScreenLetterboxDemo(props: ScreenLetterboxProps) {
  const frame = useCurrentFrame();
  return (
    <ScreenLetterbox {...props}>
      <FakeScreen scroll={progress(frame, 40, 90, EASE.inOut) * 0.3} />
    </ScreenLetterbox>
  );
}

export const screenLetterboxEntry = defineEntry<ScreenLetterboxProps>({
  id: "fr-screen-letterbox",
  category: "frames",
  title: "Recorte de grabación con bandas",
  description:
    "Recorta la barra del navegador y la barra de tareas de una grabación de pantalla, la deja a todo el ancho (sin zoom) y la centra sobre bandas lisas, con lugar para un título abajo.",
  component: ScreenLetterboxDemo,
  defaultProps: {
    cropTop: 0.112,
    cropBottom: 0.062,
    title: "Mirá cómo se arma en dos minutos",
    bandStyle: "plain",
    aspect: 1.7778,
    intro: true,
    titleAt: 30,
    titleHold: 84,
    sound: true,
  },
  propsDoc: {
    cropTop: "Parte de arriba que se recorta, como fracción del alto de la grabación (0,112 = 11,2 %: la barra del navegador).",
    cropBottom: "Parte de abajo que se recorta, como fracción del alto (0,062 = la barra de tareas).",
    title: "Texto del aviso que aparece en la banda de abajo. Vacío: sin aviso y la grabación queda centrada.",
    bandStyle: "Estilo de las bandas: plain (lisas), ink (del color de la tinta), dots (puntos) o tape (cinta de peligro en los bordes).",
    aspect: "Proporción de la grabación original (16:9 = 1,7778).",
    intro: "Si arranca con la grabación entera y las bandas se cierran. Apagalo para que el recorte esté desde el cuadro 0.",
    titleAt: "Cuadro en el que entra el aviso.",
    titleHold: "Cuadros que queda el aviso antes de irse.",
    sound: "Si suena un «whoosh» al cerrarse las bandas y un «pop» con el aviso.",
  },
  durationInFrames: 150,
  stillFrame: 70,
  palette: "azul-blanco",
  sounds: ["whoosh", "pop"],
  tags: ["grabación de pantalla", "recorte", "letterbox", "bandas", "tutorial"],
  tips: [
    "Pasale tu grabación como hijo: <ScreenLetterbox cropTop={0.11} cropBottom={0.06}><OffthreadVideo src={…} /></ScreenLetterbox>. Medí la barra del navegador en tu captura y dividila por el alto total.",
    "Con título, la banda de abajo se agranda lo justo para que el aviso quede dentro del área segura; sin título, la grabación queda centrada.",
    "En vertical la grabación queda chica: sumale un título grande arriba o usá fr-device-phone si el contenido es de celular.",
  ],
});
