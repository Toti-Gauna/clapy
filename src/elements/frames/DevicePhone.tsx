import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, mix, pop, progress, Sfx, useClapy } from "../../system";
import { DotBackdrop, Headline, layoutHeadline, Slot, tilt3d, useLife } from "./_shared";

/** Height / width of the phone body. */
export const PHONE_RATIO = 2.06;

/**
 * A generic phone drawn from shapes (rounded body, island, side buttons) with the content clipped
 * to its screen. `screenOn` (0→1) wipes the screen on from the bottom.
 */
export function PhoneMockup({ width, screenOn = 1, style, children }: { width: number; screenOn?: number; style?: CSSProperties; children?: ReactNode }) {
  const { palette } = useClapy();
  const W = width;
  const H = W * PHONE_RATIO;
  const bezel = W * 0.042;
  const button = (side: "left" | "right", top: number, height: number) => (
    <div
      style={{
        position: "absolute",
        [side]: -W * 0.013,
        top: H * top,
        width: W * 0.03,
        height: H * height,
        borderRadius: W * 0.012,
        backgroundColor: palette.ink,
      }}
    />
  );
  return (
    <div style={{ position: "relative", width: W, height: H, ...style }}>
      {button("left", 0.17, 0.045)}
      {button("left", 0.245, 0.08)}
      {button("left", 0.345, 0.08)}
      {button("right", 0.28, 0.12)}
      <div style={{ position: "absolute", inset: 0, borderRadius: W * 0.16, backgroundColor: palette.ink }} />
      <div
        style={{
          position: "absolute",
          inset: W * 0.011,
          borderRadius: W * 0.15,
          border: `${W * 0.005}px solid ${alpha(palette.paper, 0.22)}`,
        }}
      />
      <Slot style={{ inset: bezel, backgroundColor: palette.paper }} radius={W * 0.126}>
        {children}
        <div style={{ position: "absolute", inset: 0, backgroundColor: palette.paper, clipPath: `inset(0 0 ${screenOn * 100}% 0)` }} />
      </Slot>
      <div
        style={{
          position: "absolute",
          left: (W - W * 0.3) / 2,
          top: bezel + W * 0.032,
          width: W * 0.3,
          height: W * 0.088,
          borderRadius: W,
          backgroundColor: palette.ink,
        }}
      />
    </div>
  );
}

export type DevicePhoneProps = {
  kicker: string;
  title: string;
  /** Side of the phone in landscape and square (the headline goes on the other side). */
  side: "left" | "right";
  sound: boolean;
};

/**
 * Phone mockup + headline. Landscape and square: side by side. Portrait: headline on top and the
 * phone centered. The phone spins in, floats and leaves at the end of its Sequence.
 */
export function DevicePhone({ kicker, title, side, sound, children }: DevicePhoneProps & { children?: ReactNode }) {
  const { frame, leave, exitAt } = useLife(30, 22);
  const { fps, u, ut, box, isPortrait } = useClapy();

  // Layout.
  let phoneW: number;
  let phoneX: number;
  let phoneY: number;
  let headX: number;
  let headY: number;
  let headW: number;
  let head: ReturnType<typeof layoutHeadline>;
  const hasHead = title.trim().length > 0 || kicker.trim().length > 0;
  if (isPortrait) {
    headW = box.width;
    head = layoutHeadline({ kicker, title, width: headW, maxSize: 76 * ut, maxHeight: box.height * 0.24, maxLines: 3, ut });
    const gap = hasHead ? 56 * u : 0;
    const phoneH = Math.min(box.height - head.height - gap, box.width * 0.6 * PHONE_RATIO);
    phoneW = phoneH / PHONE_RATIO;
    const groupH = head.height + gap + phoneH;
    headX = box.x;
    headY = box.y + (box.height - groupH) / 2;
    phoneX = box.x + (box.width - phoneW) / 2;
    phoneY = headY + head.height + gap;
  } else {
    const phoneH = box.height * 0.96;
    phoneW = phoneH / PHONE_RATIO;
    const gap = hasHead ? 90 * u : 0;
    headW = hasHead ? Math.min(box.width - phoneW - gap, 980 * u) : 0;
    head = layoutHeadline({ kicker, title, width: headW, maxSize: 96 * ut, maxHeight: box.height * 0.8, maxLines: 4, ut });
    const groupW = phoneW + gap + head.usedWidth;
    const gx = box.x + (box.width - groupW) / 2;
    phoneX = side === "right" ? gx + head.usedWidth + gap : gx;
    headX = side === "right" ? gx : gx + phoneW + gap;
    phoneY = box.y + (box.height - phoneH) / 2;
    headY = box.y + (box.height - head.height) / 2;
  }

  // Motion: spin in on a spring, float, spin out.
  const dir = side === "right" || isPortrait ? 1 : -1;
  const rise = progress(frame, 0, 26, EASE.out);
  const spin = pop(frame, fps, 0, { damping: 11, stiffness: 90, mass: 0.9 });
  const float = progress(frame, 20, 30, EASE.inOut);
  const bob = Math.sin((frame / 96) * Math.PI * 2) * 10 * u * float;
  const sway = Math.sin((frame / 140) * Math.PI * 2) * 1.4 * float;
  const rest = isPortrait ? 0 : -3 * dir;
  const rotZ = mix(-38 * dir, rest, spin) + sway + leave * 24 * dir;
  const rotY = (1 - rise) * 55 * dir;
  const ty = (1 - rise) * (phoneW * PHONE_RATIO * 0.7 + 200 * u) + bob + leave * (phoneW * PHONE_RATIO + 200 * u);
  const screenOn = progress(frame, 16, 16, EASE.inOut);

  return (
    <AbsoluteFill>
      {hasHead && (
        <div style={{ position: "absolute", left: headX, top: headY }}>
          <Headline
            kicker={kicker}
            title={title}
            width={headW}
            maxSize={isPortrait ? 76 * ut : 96 * ut}
            maxHeight={isPortrait ? box.height * 0.24 : box.height * 0.8}
            maxLines={isPortrait ? 3 : 4}
            align={isPortrait ? "center" : "left"}
            start={10}
            exitAt={exitAt}
          />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: phoneX,
          top: phoneY,
          transform: `translateY(${ty}px) ${tilt3d(3000 * u, "Y", rotY)}rotate(${rotZ}deg) scale(${1 - leave * 0.08})`,
        }}
      >
        <PhoneMockup width={phoneW} screenOn={screenOn}>
          {children}
        </PhoneMockup>
      </div>
      <Sfx name="whoosh" at={0} volume={0.55} enabled={sound} />
      <Sfx name="pop" at={20} volume={0.5} enabled={sound} />
      <Sfx name="swoosh" at={exitAt} volume={0.45} enabled={sound} />
    </AbsoluteFill>
  );
}

function DevicePhoneDemo(props: DevicePhoneProps) {
  return (
    <AbsoluteFill>
      <DotBackdrop />
      <DevicePhone {...props}>
        <FakeCamera />
      </DevicePhone>
    </AbsoluteFill>
  );
}

export const devicePhoneEntry = defineEntry<DevicePhoneProps>({
  id: "fr-device-phone",
  category: "frames",
  title: "Celular con titular",
  description:
    "Un celular genérico dibujado con formas (cuerpo redondeado, isla, botones) que entra girando con tu contenido en la pantalla. En horizontal va al lado de un titular; en vertical, centrado.",
  component: DevicePhoneDemo,
  defaultProps: {
    kicker: "Nuevo",
    title: "Tus videos, listos para el celular",
    side: "right",
    sound: true,
  },
  propsDoc: {
    kicker: "Etiqueta corta arriba del título (vacía para ocultarla).",
    title: "Titular. Se corta en líneas y se ajusta solo; podés forzar cortes con \\n.",
    side: "Lado del celular en horizontal y cuadrado: right (titular a la izquierda) o left.",
    sound: "Si suena un «whoosh» al entrar, un «pop» al prenderse la pantalla y un «swoosh» al salir.",
  },
  durationInFrames: 150,
  stillFrame: 75,
  palette: "rosa-negro",
  sounds: ["whoosh", "pop", "swoosh"],
  tags: ["celular", "mockup", "dispositivo", "app", "vertical"],
  tips: [
    "Ideal para mostrar un video vertical o una app: pasale tu grabación del celular como hijo y se recorta a la pantalla.",
    "Sin kicker ni título el celular queda solo y centrado, útil para superponerlo a otra escena.",
    "Se va solo al final de su Sequence: poné el Sequence del largo que quieras que se vea.",
  ],
});
