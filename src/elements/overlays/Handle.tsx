import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { fitSize, fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { cornerStyle, DrawIcon, ICON_NAMES, type Corner, type IconName } from "./_shared";

export type HandleProps = {
  /** User name or handle ("@tu.usuario"). */
  handle: string;
  icon: IconName;
  position: Corner;
  sound: boolean;
};

const TEXT = fontSpec("ui", false, { weight: 800, tracking: -0.015 });
const CORNERS: Corner[] = ["top-left", "top-right", "bottom-left", "bottom-right"];

/**
 * "@usuario" pill: the icon circle pops in, the pill unrolls out of it with the name, and at
 * the end it rolls back into the circle, which shrinks away.
 */
export function Handle({ handle, icon, position, sound }: HandleProps) {
  const frame = useCurrentFrame();
  const { fps, u, ut, safe, box, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const corner: Corner = CORNERS.includes(position) ? position : "bottom-left";
  const right = corner.endsWith("right");
  const iconName: IconName = ICON_NAMES.includes(icon) ? icon : "at";
  const text = String(handle ?? "");

  const H = 92 * ut;
  const inset = 8 * ut;
  const circle = H - inset * 2;
  const textGap = 20 * ut;
  const padR = 36 * ut;
  const bw = Math.max(1, 2 * u);
  const maxW = isPortrait ? box.width : box.width * 0.5;
  const size = fitSize(text, TEXT, maxW - H - textGap - padR, 40 * ut, ready);
  const textW = (textWidth100(text, TEXT, ready) * size) / 100;
  const W = Math.min(maxW, inset + circle + textGap + textW + padR + bw * 2);

  const out = durationInFrames - 22;
  const popIn = pop(frame, fps, 0, { damping: 11, stiffness: 170, mass: 0.7 });
  const popOut = progress(frame, out + 12, 10, EASE.in);
  const expand = progress(frame, 7, 18, EASE.out) * (1 - progress(frame, out, 14, EASE.inOut));
  const textIn = progress(frame, 11, 16, EASE.out) * (1 - progress(frame, out - 4, 10, EASE.in));
  const hidden = (1 - expand) * (W - H);
  const circleBg = accentAt(palette, 0);
  const scale = Math.max(0, popIn) * (1 - popOut);

  return (
    <AbsoluteFill>
      <div
        style={{
          ...cornerStyle(corner, safe),
          width: W,
          height: H,
          transform: `scale(${scale})`,
          transformOrigin: `${right ? W - H / 2 : H / 2}px ${H / 2}px`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: H / 2,
            backgroundColor: palette.paper,
            border: `${bw}px solid ${alpha(palette.ink, 0.2)}`,
            clipPath: right ? `inset(0 0 0 ${hidden}px round ${H / 2}px)` : `inset(0 ${hidden}px 0 0 round ${H / 2}px)`,
          }}
        >
          <div
            style={{
              ...fontStyle(TEXT, size),
              position: "absolute",
              left: inset + circle + textGap - bw,
              top: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              color: palette.ink,
              opacity: textIn,
              transform: `translateX(${(1 - textIn) * -24 * u}px)`,
            }}
          >
            {text}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: inset,
            top: inset,
            width: circle,
            height: circle,
            borderRadius: "50%",
            backgroundColor: circleBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateX(${right ? hidden : 0}px) rotate(${(1 - Math.min(1, popIn)) * -140}deg)`,
          }}
        >
          <DrawIcon name={iconName} size={circle * 0.56} color={onColor(palette, circleBg)} progress={progress(frame, 3, 18)} stroke={2.4} />
        </div>
      </div>
      <Sfx name="pop" at={0} volume={0.55} enabled={sound} />
      <Sfx name="swoosh" at={7} volume={0.35} enabled={sound} />
      <Sfx name="swoosh" at={out} volume={0.25} enabled={sound} />
    </AbsoluteFill>
  );
}

function HandleDemo(props: HandleProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Handle {...props} />
    </AbsoluteFill>
  );
}

export const handleEntry = defineEntry<HandleProps>({
  id: "ov-handle",
  category: "overlays",
  title: "Usuario (@handle)",
  description:
    "Una píldora con «@usuario»: el círculo del ícono aparece con un pop, la píldora se desenrolla con el nombre y al final se vuelve a enrollar. Íconos genéricos, sin logos de marcas.",
  component: HandleDemo,
  defaultProps: { handle: "@tu.usuario", icon: "at", position: "bottom-left", sound: true },
  propsDoc: {
    handle: "Nombre de usuario o cuenta, tal cual se muestra (por ejemplo @tu.usuario).",
    icon: "Ícono del círculo: at, user, camera, play, globe, music, chat, link, heart, star, bell, bolt, info, check, pin, arrow-up o arrow-down.",
    position: "Esquina de la zona segura: top-left, top-right, bottom-left o bottom-right.",
    sound: "Si suena al aparecer y al irse.",
  },
  durationInFrames: 120,
  stillFrame: 54,
  palette: "rosa-negro",
  sounds: ["pop", "swoosh"],
  tags: ["usuario", "handle", "redes", "arroba", "créditos"],
  tips: [
    "Usá el ícono genérico que mejor cuente la red (camera para fotos, play para videos, music para audio): nada de logos de marcas.",
    "Abajo a la izquierda no compite con la cara; en verticales arriba a la izquierda también queda limpio.",
    "Si mostrás varias cuentas, encadená un elemento por cuenta en vez de apilarlas.",
  ],
});
