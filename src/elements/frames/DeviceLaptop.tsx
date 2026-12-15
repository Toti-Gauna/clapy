import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, mix, pop, progress, Sfx, useClapy } from "../../system";
import { DotBackdrop, Headline, layoutHeadline, Slot, tilt3d, useLife } from "./_shared";

/** Proportions of the laptop, relative to the width of its base. */
const LID_W = 0.8;
const SIDE = 0.022 * LID_W;
const TOP = 0.034 * LID_W;
const BOTTOM = 0.032 * LID_W;
const SCREEN_W = LID_W - SIDE * 2;
const SCREEN_H = SCREEN_W / 1.6;
const LID_H = SCREEN_H + TOP + BOTTOM;
const BASE_H = 0.04;
/** Total height / width of the laptop. */
export const LAPTOP_RATIO = LID_H + BASE_H;

/**
 * A generic laptop drawn from shapes. `open` (0→1) swings the lid open in 3D; `screenOn`
 * (0→1) fades the screen in from a flash. The content is clipped to the 16:10 screen.
 */
export function LaptopMockup({
  width,
  open = 1,
  screenOn = 1,
  style,
  children,
}: {
  width: number;
  open?: number;
  screenOn?: number;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const { u, palette } = useClapy();
  const W = width;
  const lidW = W * LID_W;
  const lidH = W * LID_H;
  const baseH = W * BASE_H;
  const angle = mix(-90, 0, open);
  return (
    <div style={{ position: "relative", width: W, height: W * LAPTOP_RATIO, ...style }}>
      {/* Lid. */}
      <div
        style={{
          position: "absolute",
          left: (W - lidW) / 2,
          top: 0,
          width: lidW,
          height: lidH,
          transformOrigin: "50% 100%",
          transform: tilt3d(6400 * u, "X", angle) || "none",
          borderRadius: `${lidW * 0.03}px ${lidW * 0.03}px ${lidW * 0.006}px ${lidW * 0.006}px`,
          backgroundColor: palette.ink,
          opacity: open > 0.02 ? 1 : 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: lidW / 2 - W * 0.005,
            top: (W * TOP) / 2 - W * 0.005,
            width: W * 0.01,
            height: W * 0.01,
            borderRadius: "50%",
            backgroundColor: alpha(palette.paper, 0.5),
          }}
        />
        <Slot style={{ left: W * SIDE, top: W * TOP, width: W * SCREEN_W, height: W * SCREEN_H, backgroundColor: palette.paper }} radius={W * 0.004}>
          <div style={{ position: "absolute", inset: 0, opacity: screenOn, transform: `scale(${mix(1.04, 1, screenOn)})` }}>{children}</div>
          <div style={{ position: "absolute", inset: 0, backgroundColor: palette.ink, opacity: screenOn > 0 && screenOn < 1 ? (1 - screenOn) * 0.85 : 0 }} />
        </Slot>
      </div>
      {/* Base (deck) with the thumb notch. */}
      <svg
        width={W}
        height={baseH}
        viewBox={`0 0 ${W} ${baseH}`}
        style={{ position: "absolute", left: 0, top: lidH + W * 0.002, overflow: "visible" }}
      >
        <path
          d={`M ${W * 0.012} 0 L ${W * 0.988} 0 L ${W} ${baseH * 0.5} Q ${W} ${baseH} ${W * 0.975} ${baseH} L ${W * 0.025} ${baseH} Q 0 ${baseH} 0 ${baseH * 0.5} Z`}
          fill={palette.ink}
        />
        <path
          d={`M ${W * 0.43} 0 L ${W * 0.57} 0 L ${W * 0.565} ${baseH * 0.34} Q ${W * 0.563} ${baseH * 0.42} ${W * 0.555} ${baseH * 0.42} L ${W * 0.445} ${baseH * 0.42} Q ${W * 0.437} ${baseH * 0.42} ${W * 0.435} ${baseH * 0.34} Z`}
          fill={alpha(palette.paper, 0.35)}
        />
        <rect x={W * 0.012} y={baseH * 0.62} width={W * 0.976} height={Math.max(1, baseH * 0.06)} fill={alpha(palette.paper, 0.18)} />
      </svg>
    </div>
  );
}

export type DeviceLaptopProps = {
  kicker: string;
  title: string;
  sound: boolean;
};

/**
 * Laptop mockup with a headline on top. The laptop rises closed, the lid swings open, the screen
 * turns on, and at the end of its Sequence the lid closes and it leaves.
 */
export function DeviceLaptop({ kicker, title, sound, children }: DeviceLaptopProps & { children?: ReactNode }) {
  const { frame, leave, exitAt, durationInFrames } = useLife(22, 16);
  const { fps, u, ut, box, isPortrait, isLandscape } = useClapy();

  const hasHead = title.trim().length > 0 || kicker.trim().length > 0;
  const headW = box.width * (isLandscape ? 0.8 : 1);
  const maxSize = (isLandscape ? 76 : 72) * ut;
  const maxHeight = box.height * (isPortrait ? 0.3 : 0.24);
  const maxLines = isLandscape ? 2 : 3;
  const head = layoutHeadline({ kicker, title, width: headW, maxSize, maxHeight, maxLines, ut });
  const gap = hasHead ? (isPortrait ? 90 : 56) * u : 0;
  const W = Math.min(box.width * (isPortrait ? 1 : 0.84), (box.height - head.height - gap) / LAPTOP_RATIO);
  const groupH = head.height + gap + W * LAPTOP_RATIO;
  const top = box.y + (box.height - groupH) / 2;

  // Timeline: rise closed, open the lid, turn the screen on; close and drop at the end.
  const closeAt = durationInFrames - 30;
  const rise = progress(frame, 0, 22, EASE.out);
  const openSpring = pop(frame, fps, 12, { damping: 12, stiffness: 70, mass: 1 });
  const open = Math.max(0, openSpring - progress(frame, closeAt, 16, EASE.in));
  const screenOn = progress(frame, 34, 16, EASE.out) * (1 - progress(frame, closeAt - 6, 8, EASE.in));
  const ty = (1 - rise) * 260 * u + leave * 320 * u;
  const breathe = mix(1, 1.015, progress(frame, 40, durationInFrames - 70, EASE.inOut));

  return (
    <AbsoluteFill>
      {hasHead && (
        <div style={{ position: "absolute", left: box.x + (box.width - headW) / 2, top }}>
          <Headline
            kicker={kicker}
            title={title}
            width={headW}
            maxSize={maxSize}
            maxHeight={maxHeight}
            maxLines={maxLines}
            align="center"
            start={8}
            exitAt={exitAt - 10}
          />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: box.x + (box.width - W) / 2,
          top: top + head.height + gap,
          opacity: progress(frame, 0, 6) * (1 - leave),
          transform: `translateY(${ty}px) scale(${breathe})`,
          transformOrigin: "50% 100%",
        }}
      >
        <LaptopMockup width={W} open={open} screenOn={screenOn}>
          {children}
        </LaptopMockup>
      </div>
      <Sfx name="whoosh" at={0} volume={0.45} enabled={sound} />
      <Sfx name="click" at={26} volume={0.7} enabled={sound} />
      <Sfx name="swish-up" at={34} volume={0.35} enabled={sound} />
      <Sfx name="click" at={closeAt + 14} volume={0.6} enabled={sound} />
    </AbsoluteFill>
  );
}

function DeviceLaptopDemo(props: DeviceLaptopProps) {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <DotBackdrop />
      <DeviceLaptop {...props}>
        <FakeScreen scroll={progress(frame, 70, 40, EASE.inOut) * 0.4} />
      </DeviceLaptop>
    </AbsoluteFill>
  );
}

export const deviceLaptopEntry = defineEntry<DeviceLaptopProps>({
  id: "fr-device-laptop",
  category: "frames",
  title: "Notebook",
  description:
    "Una notebook genérica dibujada con formas: sube cerrada, abre la tapa en 3D y prende la pantalla con tu grabación adentro. Lleva un titular arriba.",
  component: DeviceLaptopDemo,
  defaultProps: { kicker: "Demo", title: "Todo el proyecto en una pantalla", sound: true },
  propsDoc: {
    kicker: "Etiqueta corta arriba del título (vacía para ocultarla).",
    title: "Titular arriba de la notebook. Vacío: la notebook queda sola y más grande.",
    sound: "Si suena un «whoosh» al entrar, un «click» al abrir y cerrar la tapa y un «swish» al prender la pantalla.",
  },
  durationInFrames: 150,
  stillFrame: 80,
  palette: "lima-negro",
  sounds: ["whoosh", "click", "swish-up"],
  tags: ["notebook", "laptop", "mockup", "dispositivo", "pantalla"],
  tips: [
    "La pantalla es 16:10: una grabación 16:9 entra entera con apenas un borde; si querés llenarla, usá objectFit: cover en tu video.",
    "Para una demo de software larga, poné la notebook en un Sequence corto de entrada y pasá después a la grabación a pantalla completa.",
  ],
});
