import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, pop, progress, Sfx, useClapy } from "../../system";
import { accentOn, DotBackdrop, Slot, tilt3d, useLife } from "./_shared";

export type BrowserWindowProps = {
  /** Text of the address bar (it types itself in). */
  url: string;
  /** Strength of the idle float: 0 = still, 1 = gentle. */
  float: number;
  sound: boolean;
};

/**
 * A floating, flat browser window (three dots + address bar) with a content slot. Wide in
 * landscape, narrower and taller in portrait. Enters, floats and leaves at the end of its Sequence.
 */
export function BrowserWindow({ url, float, sound, children }: BrowserWindowProps & { children?: ReactNode }) {
  const { frame, enter, leave } = useLife(26, 16);
  const { fps, u, ut, box, palette, font, orientation } = useClapy();
  const portrait = orientation === "portrait";

  // Size: 16:9-ish page in landscape, a tall page in portrait.
  const barH = (portrait ? 70 : 60) * u;
  const rim = 7 * u;
  const radius = 26 * u;
  let w: number;
  let h: number;
  if (orientation === "landscape") {
    const pageH = box.height * 0.86 - barH - rim;
    w = Math.min(box.width * 0.86, pageH * 1.72 + rim * 2);
    h = (w - rim * 2) / 1.72 + barH + rim;
  } else if (portrait) {
    w = box.width;
    h = Math.min(box.height * 0.84, w * 1.62);
  } else {
    w = box.width * 0.92;
    h = Math.min(box.height * 0.88, w * 0.94);
  }
  const x = box.x + (box.width - w) / 2;
  const y = box.y + (box.height - h) / 2;

  // Motion: rise with a 3D tilt, float, drop out.
  const fade = progress(frame, 0, 8, EASE.out);
  const floatOn = progress(frame, 10, 40, EASE.inOut) * float;
  const bobY = Math.sin((frame / 120) * Math.PI * 2) * 10 * u * floatOn;
  const tilt = Math.sin((frame / 170) * Math.PI * 2) * 0.7 * floatOn;
  const ty = (1 - enter) * 170 * u + leave * 150 * u + bobY;
  const scale = mix(0.9, 1, enter) - leave * 0.05;
  const rotX = (1 - enter) * 16;

  // Address bar: grows, then the URL types itself.
  const pill = progress(frame, 8, 16, EASE.out);
  const typeStart = 16;
  const chars = Math.max(0, Math.min(url.length, Math.floor((frame - typeStart) * 0.75)));
  const typed = url.slice(0, chars);
  const typingDone = typeStart + Math.ceil(url.length / 0.75);
  const caretOn = frame < typingDone + 30 && Math.floor(frame / 8) % 2 === 0;

  // Page load: a loading bar, then the content wipes in.
  const load = progress(frame, typingDone - 6, 16, EASE.inOut);
  const loadFade = 1 - progress(frame, typingDone + 10, 8, EASE.out);
  const reveal = progress(frame, typingDone + 2, 16, EASE.out);

  const dotColors =
    palette.kind === "multi"
      ? [accentOn(palette, 0, palette.ink), accentOn(palette, 1, palette.ink), accentOn(palette, 4, palette.ink)]
      : [palette.paper, palette.paper, palette.paper];
  const dot = barH * 0.24;
  const pillW = w * (portrait ? 0.6 : 0.46);
  const pillH = barH * 0.58;
  const textSize = Math.min(pillH * 0.46, 24 * ut);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: radius,
          backgroundColor: palette.ink,
          opacity: fade * (1 - leave),
          transform: `translateY(${ty}px) ${tilt3d(2600 * u, "X", rotX)}rotate(${tilt}deg) scale(${scale})`,
          transformOrigin: "50% 100%",
        }}
      >
        {/* Title bar. */}
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: barH, display: "flex", alignItems: "center", paddingLeft: barH * 0.42, gap: dot * 0.7 }}>
          {dotColors.map((c, i) => (
            <div
              key={i}
              style={{
                width: dot,
                height: dot,
                borderRadius: "50%",
                backgroundColor: c,
                transform: `scale(${pop(frame, fps, 10 + i * 3)})`,
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: (w - pillW) / 2,
            top: (barH - pillH) / 2,
            width: pillW,
            height: pillH,
            borderRadius: pillH / 2,
            backgroundColor: palette.paper,
            transform: `scaleX(${mix(0.3, 1, pill)})`,
            opacity: pill,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: textSize * 0.6,
            color: palette.ink,
            fontFamily: font.mono,
            fontSize: textSize,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {/* Padlock. */}
          <div style={{ position: "relative", width: textSize * 0.7, height: textSize * 0.9, flexShrink: 0, opacity: progress(frame, 14, 8) }}>
            <div
              style={{
                position: "absolute",
                left: textSize * 0.12,
                top: 0,
                width: textSize * 0.46,
                height: textSize * 0.5,
                border: `${textSize * 0.11}px solid ${palette.ink}`,
                borderBottom: "none",
                borderRadius: `${textSize * 0.25}px ${textSize * 0.25}px 0 0`,
                boxSizing: "border-box",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                width: textSize * 0.7,
                height: textSize * 0.48,
                borderRadius: textSize * 0.1,
                backgroundColor: palette.ink,
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            {typed}
            <div style={{ width: textSize * 0.08, height: textSize * 1.1, marginLeft: textSize * 0.06, backgroundColor: palette.ink, opacity: caretOn ? 1 : 0 }} />
          </div>
        </div>
        {/* Menu icon. */}
        <div style={{ position: "absolute", right: barH * 0.42, top: barH / 2 - dot * 0.55, display: "flex", flexDirection: "column", gap: dot * 0.26, opacity: progress(frame, 16, 8) }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: dot * 1.1, height: dot * 0.18, borderRadius: dot, backgroundColor: alpha(palette.paper, 0.9) }} />
          ))}
        </div>
        {/* Page. */}
        <Slot style={{ left: rim, right: rim, top: barH, bottom: rim, backgroundColor: palette.paper }} radius={radius - rim}>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - reveal) * 100}% 0)` }}>{children}</div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              height: 5 * u,
              width: `${load * 100}%`,
              backgroundColor: palette.kind === "multi" ? accentAt(palette, 1) : palette.ink,
              opacity: loadFade,
            }}
          />
        </Slot>
      </div>
      <Sfx name="whoosh" at={0} volume={0.5} enabled={sound} />
      {url.length > 0 && <Sfx name="type" at={typeStart} volume={0.45} enabled={sound} />}
      <Sfx name="swoosh" at={typingDone + 2} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

function BrowserWindowDemo(props: BrowserWindowProps) {
  const frame = useCurrentFrame();
  const { isPortrait, isLandscape } = useClapy();
  // The demo page is short: give it a taller canvas so it fills the window, and scroll a little.
  const tall = isPortrait ? 1.55 : isLandscape ? 1.25 : 1.35;
  return (
    <AbsoluteFill>
      <DotBackdrop />
      <BrowserWindow {...props}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${tall * 100}%` }}>
          <FakeScreen chrome={false} taskbar={false} scroll={progress(frame, 70, 40, EASE.inOut) * 0.18} />
        </div>
      </BrowserWindow>
    </AbsoluteFill>
  );
}

export const browserWindowEntry = defineEntry<BrowserWindowProps>({
  id: "fr-browser-window",
  category: "frames",
  title: "Ventana de navegador flotante",
  description:
    "Una ventana de navegador plana, con los tres puntos y la barra de direcciones que se escribe sola, que flota suave con tu contenido adentro. Ideal para mostrar una web o una app.",
  component: BrowserWindowDemo,
  defaultProps: { url: "clapy.dev/demo", float: 1, sound: true },
  propsDoc: {
    url: "Dirección que se escribe en la barra (sin https://).",
    float: "Cuánto flota la ventana: 0 la deja quieta, 1 es un vaivén suave.",
    sound: "Si suena un «whoosh» al entrar, el tipeo de la dirección y un «swoosh» cuando carga la página.",
  },
  durationInFrames: 150,
  stillFrame: 80,
  palette: "violeta-crema",
  sounds: ["whoosh", "type", "swoosh"],
  tags: ["navegador", "ventana", "web", "mockup", "pantalla"],
  tips: [
    "Pasale una grabación sin la barra del navegador (o recortada) como hijo: la ventana ya dibuja la suya.",
    "En vertical la ventana se hace angosta y alta: queda mejor con una web responsive o una captura de celular.",
    "Combina con un fondo animado de la categoría Fondos; la ventana es transparente alrededor.",
  ],
});
