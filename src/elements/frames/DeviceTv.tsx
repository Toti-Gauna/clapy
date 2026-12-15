import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { accentOn, darkest, DotBackdrop, Headline, layoutHeadline, Slot, useLife } from "./_shared";

/** Proportions of the TV, relative to the width of the panel. */
const BEZEL = 0.014;
const CHIN = 0.03;
const SCREEN_H = (1 - BEZEL * 2) * (9 / 16);
const PANEL_H = SCREEN_H + BEZEL + CHIN;
const NECK_H = 0.085;
const FOOT_H = 0.022;
/** Total height / width of the TV on its stand. */
export const TV_RATIO = PANEL_H + NECK_H + FOOT_H;

/**
 * A generic TV / monitor on a stand, drawn from shapes. `power` (0→1) runs a CRT-style turn-on:
 * a line opens across, then the picture opens from the center with a flash. Running it back
 * (1→0) turns it off. `channel` shows an on-screen label once the picture is on.
 */
export function TvMockup({
  width,
  power = 1,
  channel = "",
  style,
  children,
}: {
  width: number;
  power?: number;
  channel?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const frame = useCurrentFrame();
  const { u, ut, palette, font } = useClapy();
  const W = width;
  const sw = W * (1 - BEZEL * 2);
  const sh = W * SCREEN_H;
  const panelH = W * PANEL_H;
  // CRT phases.
  const lineW = interpolate(power, [0, 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
  const open = interpolate(power, [0.3, 0.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
  const flash = interpolate(power, [0.3, 0.55, 1], [1, 0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineH = Math.max(2 * u, sh * 0.008);
  const osd = interpolate(power, [0.85, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Line and flash contrast with the screen when off (paper); the LED with the panel (ink).
  const glow = palette.kind === "multi" ? accentOn(palette, 1, palette.paper) : palette.ink;
  const led = palette.kind === "multi" ? accentOn(palette, 1, palette.ink) : palette.paper;
  const osdBg = palette.kind === "multi" ? accentAt(palette, 0) : palette.ink;
  return (
    <div style={{ position: "relative", width: W, height: W * TV_RATIO, ...style }}>
      {/* Stand: neck + foot. */}
      <div
        style={{
          position: "absolute",
          left: W * 0.4625,
          top: panelH - W * 0.01,
          width: W * 0.075,
          height: W * NECK_H + W * 0.012,
          backgroundColor: palette.ink,
          clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: W * 0.32,
          top: panelH + W * NECK_H,
          width: W * 0.36,
          height: W * FOOT_H,
          borderRadius: W,
          backgroundColor: palette.ink,
        }}
      />
      {/* Panel. */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: panelH, borderRadius: W * 0.012, backgroundColor: palette.ink }}>
        <div
          style={{
            position: "absolute",
            right: W * 0.03,
            top: W * (BEZEL + SCREEN_H) + (W * CHIN) / 2 - W * 0.004,
            width: W * 0.008,
            height: W * 0.008,
            borderRadius: "50%",
            backgroundColor: led,
            opacity: power > 0.05 ? 1 : 0.35,
          }}
        />
        <Slot style={{ left: W * BEZEL, top: W * BEZEL, width: sw, height: sh, backgroundColor: palette.paper }} radius={W * 0.004}>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0)` }}>
            {children}
            {/* Scanlines and flash. */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `repeating-linear-gradient(180deg, ${alpha(darkest(palette), 0.08)} 0 ${2 * u}px, transparent ${2 * u}px ${5 * u}px)`,
              }}
            />
            <div style={{ position: "absolute", inset: 0, backgroundColor: glow, opacity: flash }} />
          </div>
          {open < 1 && (
            <div
              style={{
                position: "absolute",
                left: (sw * (1 - lineW)) / 2,
                top: sh / 2 - lineH / 2,
                width: sw * lineW,
                height: lineH,
                borderRadius: lineH,
                backgroundColor: glow,
                opacity: power > 0 ? 1 : 0,
              }}
            />
          )}
          {channel && osd > 0 && (
            <div
              style={{
                position: "absolute",
                left: sw * 0.035,
                top: sw * 0.035,
                display: "flex",
                alignItems: "center",
                gap: 10 * ut,
                padding: `${8 * ut}px ${16 * ut}px`,
                borderRadius: 8 * ut,
                backgroundColor: osdBg,
                color: onColor(palette, osdBg),
                fontFamily: font.mono,
                fontWeight: 700,
                fontSize: Math.min(22 * ut, sw * 0.024),
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                opacity: osd,
                transform: `translateY(${(1 - osd) * -10 * u}px)`,
              }}
            >
              <div
                style={{
                  width: 12 * ut,
                  height: 12 * ut,
                  borderRadius: "50%",
                  backgroundColor: onColor(palette, osdBg),
                  opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25,
                }}
              />
              {channel}
            </div>
          )}
        </Slot>
      </div>
    </div>
  );
}

export type DeviceTvProps = {
  kicker: string;
  title: string;
  /** On-screen label (top left of the picture). Empty: none. */
  channel: string;
  sound: boolean;
};

/**
 * TV on a stand with a headline: side by side in landscape, stacked in portrait and square. The
 * TV rises, turns on like a CRT, and at the end of its Sequence turns off and leaves.
 */
export function DeviceTv({ kicker, title, channel, sound, children }: DeviceTvProps & { children?: ReactNode }) {
  const { frame, enter, leave, exitAt, durationInFrames } = useLife(24, 14);
  const { u, ut, box, isLandscape } = useClapy();
  const hasHead = title.trim().length > 0 || kicker.trim().length > 0;

  let W: number;
  let tvX: number;
  let tvY: number;
  let headX: number;
  let headY: number;
  let headW: number;
  let maxSize: number;
  let maxHeight: number;
  if (isLandscape) {
    const gap = hasHead ? 80 * u : 0;
    W = Math.min(box.width * (hasHead ? 0.62 : 0.8), (box.height * 0.96) / TV_RATIO);
    headW = hasHead ? Math.min(box.width - W - gap, 760 * u) : 0;
    maxSize = 84 * ut;
    maxHeight = box.height * 0.8;
    const head = layoutHeadline({ kicker, title, width: headW, maxSize, maxHeight, maxLines: 4, ut });
    const groupW = W + gap + head.usedWidth;
    tvX = box.x + (box.width - groupW) / 2;
    headX = tvX + W + gap;
    tvY = box.y + (box.height - W * TV_RATIO) / 2;
    headY = box.y + (box.height - head.height) / 2;
  } else {
    headW = box.width;
    maxSize = 72 * ut;
    maxHeight = box.height * 0.3;
    const head = layoutHeadline({ kicker, title, width: headW, maxSize, maxHeight, maxLines: 3, ut });
    const gap = hasHead ? 70 * u : 0;
    W = Math.min(box.width, (box.height - head.height - gap) / TV_RATIO);
    const groupH = head.height + gap + W * TV_RATIO;
    headX = box.x;
    headY = box.y + (box.height - groupH) / 2;
    tvX = box.x + (box.width - W) / 2;
    tvY = headY + head.height + gap;
  }

  const offAt = durationInFrames - 34;
  const power = progress(frame, 18, 24, EASE.linear) * (1 - progress(frame, offAt, 18, EASE.linear));
  const ty = (1 - enter) * 220 * u + leave * 260 * u;

  return (
    <AbsoluteFill>
      {hasHead && (
        <div style={{ position: "absolute", left: headX, top: headY }}>
          <Headline
            kicker={kicker}
            title={title}
            width={headW}
            maxSize={maxSize}
            maxHeight={maxHeight}
            maxLines={isLandscape ? 4 : 3}
            align={isLandscape ? "left" : "center"}
            start={12}
            exitAt={exitAt - 12}
          />
        </div>
      )}
      <div style={{ position: "absolute", left: tvX, top: tvY, opacity: progress(frame, 0, 6) * (1 - leave), transform: `translateY(${ty}px)` }}>
        <TvMockup width={W} power={power} channel={channel}>
          {children}
        </TvMockup>
      </div>
      <Sfx name="whoosh" at={0} volume={0.45} enabled={sound} />
      <Sfx name="glitch" at={18} volume={0.35} enabled={sound} />
      <Sfx name="whoosh-reverse" at={offAt - 4} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

function DeviceTvDemo(props: DeviceTvProps) {
  return (
    <AbsoluteFill>
      <DotBackdrop />
      <DeviceTv {...props}>
        <FakeCamera />
      </DeviceTv>
    </AbsoluteFill>
  );
}

export const deviceTvEntry = defineEntry<DeviceTvProps>({
  id: "fr-device-tv",
  category: "frames",
  title: "Tele con pie",
  description:
    "Un televisor o monitor genérico con pie, dibujado con formas, que se prende como un tubo viejo (una línea que se abre) con tu contenido y una etiqueta de canal. Lleva un titular al costado o arriba.",
  component: DeviceTvDemo,
  defaultProps: { kicker: "Al aire", title: "Nuevo episodio todos los jueves", channel: "Canal 1", sound: true },
  propsDoc: {
    kicker: "Etiqueta corta arriba del título (vacía para ocultarla).",
    title: "Titular: al lado del tele en horizontal, arriba en vertical y cuadrado. Vacío: el tele queda solo.",
    channel: "Etiqueta en pantalla, arriba a la izquierda de la imagen (vacía para ocultarla).",
    sound: "Si suena un «whoosh» al entrar, un «glitch» al prenderse y un «whoosh» invertido al apagarse.",
  },
  durationInFrames: 150,
  stillFrame: 80,
  palette: "naranja-tinta",
  sounds: ["whoosh", "glitch", "whoosh-reverse"],
  tags: ["tele", "televisor", "monitor", "mockup", "crt", "canal"],
  tips: [
    "El encendido tipo tubo es ideal para presentar un clip «de archivo» o una entrevista.",
    "Usá channel para un dato corto (EN VIVO, CANAL 1, 1998); para textos largos, mejor un lower third de Overlays.",
  ],
});
