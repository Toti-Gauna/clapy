import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, pairAt, progress, Sfx, useClapy, type SfxName } from "../../system";
import { fitSize, fontSpec, fontStyle, useFontsReady, type TextFont } from "../text/_shared";
import { glass, initials } from "./_shared";

export type LowerThirdStyle = "solido" | "linea" | "vidrio" | "etiqueta";

export type LowerThirdProps = {
  name: string;
  role: string;
  style: LowerThirdStyle;
  sound: boolean;
};

type Fonts = { name: TextFont; role: TextFont; nameBase: number; roleBase: number };

const FONTS: Record<LowerThirdStyle, Fonts> = {
  solido: {
    name: fontSpec("display", false, { weight: 700, tracking: -0.02 }),
    role: fontSpec("mono", true, { weight: 700, tracking: 0.16 }),
    nameBase: 62,
    roleBase: 25,
  },
  linea: {
    name: fontSpec("ui", false, { weight: 800, tracking: -0.025 }),
    role: fontSpec("ui", false, { weight: 600, tracking: -0.005 }),
    nameBase: 66,
    roleBase: 31,
  },
  vidrio: {
    name: fontSpec("ui", false, { weight: 800, tracking: -0.02 }),
    role: fontSpec("ui", false, { weight: 600, tracking: 0 }),
    nameBase: 54,
    roleBase: 29,
  },
  etiqueta: {
    name: fontSpec("condensed", true, { tracking: 0.01 }),
    role: fontSpec("mono", true, { weight: 700, tracking: 0.14 }),
    nameBase: 96,
    roleBase: 25,
  },
};

const ENTER_SOUND: Record<LowerThirdStyle, SfxName> = { solido: "swoosh", linea: "swoosh", vidrio: "swish-up", etiqueta: "pop" };

/** Text that slides up out of its own mask (`t` 0 → 1 in, `o` 0 → 1 out downward). */
function Masked({ children, t, o, style }: { children: ReactNode; t: number; o: number; style: CSSProperties }) {
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
      <div style={{ ...style, transform: `translateY(${(1 - t + o) * 115}%)` }}>{children}</div>
    </div>
  );
}

/** Name + role lower third in four styles: bars wipe in and the text rises from masks. */
export function LowerThird({ name, role, style, sound }: LowerThirdProps) {
  const frame = useCurrentFrame();
  const { u, ut, safe, box, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const kind: LowerThirdStyle = FONTS[style] ? style : "solido";
  const f = FONTS[kind];
  const maxW = isPortrait ? box.width * 0.84 : box.width * 0.52;
  const nameSize = fitSize(name, f.name, maxW, f.nameBase * ut, ready);
  const roleSize = role ? fitSize(role, f.role, maxW, f.roleBase * ut, ready) : 0;
  const out = durationInFrames - 18;
  const p = (start: number, dur: number, ease = EASE.out) => progress(frame, start, dur, ease);
  const align = isPortrait ? "center" : "flex-start";
  const nameStyle: CSSProperties = { ...fontStyle(f.name, nameSize), lineHeight: 1.18 };
  const roleStyle: CSSProperties = { ...fontStyle(f.role, roleSize), lineHeight: 1.3 };

  let content: ReactNode = null;
  if (kind === "solido") {
    const role2 = pairAt(palette, 1);
    const bar = (start: number, outAt: number): CSSProperties => ({
      clipPath: `inset(0 ${(1 - p(start, 14, EASE.snap)) * 100}% 0 ${p(outAt, 12, EASE.snap) * 100}%)`,
    });
    content = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: align }}>
        <div style={{ ...bar(0, out + 6), backgroundColor: palette.ink, padding: `${0.26 * nameSize}px ${0.55 * nameSize}px` }}>
          <Masked t={p(7, 16)} o={p(out, 9, EASE.in)} style={{ ...nameStyle, color: palette.paper }}>
            {name}
          </Masked>
        </div>
        {role && (
          <div style={{ ...bar(5, out + 3), backgroundColor: role2.bg, padding: `${0.34 * roleSize}px ${0.55 * nameSize}px` }}>
            <Masked t={p(11, 16)} o={p(out - 2, 9, EASE.in)} style={{ ...roleStyle, color: role2.fg }}>
              {role}
            </Masked>
          </div>
        )}
      </div>
    );
  } else if (kind === "linea") {
    const grow = p(0, 14, EASE.snap) * (1 - p(out + 8, 10, EASE.snap));
    const panel = p(5, 18, EASE.inOut) * (1 - p(out + 2, 12, EASE.inOut));
    const rule = p(12, 16, EASE.inOut) * (1 - p(out, 10, EASE.in));
    content = (
      <div style={{ display: "flex", alignItems: "stretch" }}>
        <div style={{ width: 8 * u, backgroundColor: accentAt(palette, 0), transform: `scaleY(${grow})`, transformOrigin: "bottom" }} />
        <div
          style={{
            backgroundColor: palette.paper,
            padding: `${0.3 * nameSize}px ${0.5 * nameSize}px ${0.34 * nameSize}px`,
            clipPath: `inset(0 ${(1 - panel) * 100}% 0 0)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <Masked t={p(10, 16)} o={p(out - 4, 9, EASE.in)} style={{ ...nameStyle, color: palette.ink }}>
            {name}
          </Masked>
          {role && (
            <>
              <div
                style={{
                  alignSelf: "stretch",
                  height: Math.max(1, 2 * u),
                  margin: `${0.14 * nameSize}px 0 ${0.18 * nameSize}px`,
                  backgroundColor: alpha(palette.ink, 0.35),
                  transform: `scaleX(${rule})`,
                  transformOrigin: "left",
                }}
              />
              <Masked t={p(15, 16)} o={p(out - 6, 9, EASE.in)} style={{ ...roleStyle, color: alpha(palette.ink, 0.72) }}>
                {role}
              </Masked>
            </>
          )}
        </div>
      </div>
    );
  } else if (kind === "vidrio") {
    const enter = p(0, 20);
    const leave = p(out + 4, 14, EASE.in);
    const avatar = p(5, 16, EASE.back) * (1 - leave);
    const av = 1.75 * nameSize + (role ? roleSize * 0.9 : 0);
    const avBg = accentAt(palette, 0);
    content = (
      <div
        style={{
          ...glass(palette, u, 0.58),
          borderRadius: av / 2 + 0.3 * nameSize,
          padding: `${0.3 * nameSize}px ${0.7 * nameSize}px ${0.3 * nameSize}px ${0.3 * nameSize}px`,
          display: "flex",
          alignItems: "center",
          gap: 0.42 * nameSize,
          opacity: enter * (1 - leave),
          transform: `translateY(${(1 - enter) * 34 * u + leave * 20 * u}px) scale(${0.95 + 0.05 * enter})`,
          transformOrigin: "left bottom",
        }}
      >
        <div
          style={{
            width: av,
            height: av,
            borderRadius: "50%",
            backgroundColor: avBg,
            color: onColor(palette, avBg),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            ...fontStyle(fontSpec("display", true, { weight: 700, tracking: -0.02 }), av * 0.36),
            transform: `scale(${avatar})`,
            flexShrink: 0,
          }}
        >
          {initials(name)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Masked t={p(8, 16)} o={p(out, 9, EASE.in)} style={{ ...nameStyle, color: palette.ink }}>
            {name}
          </Masked>
          {role && (
            <Masked t={p(12, 16)} o={p(out - 2, 9, EASE.in)} style={{ ...roleStyle, color: alpha(palette.ink, 0.75) }}>
              {role}
            </Masked>
          )}
        </div>
      </div>
    );
  } else {
    const tag = pairAt(palette, 1);
    const popIn = (start: number) => p(start, 16, EASE.back);
    const popOut = (start: number) => p(start, 10, EASE.in);
    const a = popIn(0) * (1 - popOut(out + 6));
    const b = popIn(6) * (1 - popOut(out + 2));
    content = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: align }}>
        <div
          style={{
            ...nameStyle,
            lineHeight: 1.08,
            backgroundColor: palette.ink,
            color: palette.paper,
            padding: `${0.06 * nameSize}px ${0.26 * nameSize}px`,
            transform: `rotate(${-2.5 - (1 - a) * 12}deg) scale(${0.4 + 0.6 * a})`,
            transformOrigin: "left bottom",
            opacity: Math.min(1, a * 3),
          }}
        >
          {name}
        </div>
        {role && (
          <div
            style={{
              ...roleStyle,
              backgroundColor: tag.bg,
              color: tag.fg,
              border: tag.bg === palette.paper ? `${Math.max(1, 2 * u)}px solid ${palette.ink}` : undefined,
              padding: `${0.28 * roleSize}px ${0.6 * roleSize}px`,
              marginTop: -0.08 * nameSize,
              marginLeft: isPortrait ? 0 : 0.5 * nameSize,
              transform: `rotate(${1.8 + (1 - b) * 10}deg) scale(${0.4 + 0.6 * b})`,
              transformOrigin: "left top",
              opacity: Math.min(1, b * 3),
            }}
          >
            {role}
          </div>
        )}
      </div>
    );
  }

  return (
    <AbsoluteFill>
      <div
        style={
          isPortrait
            ? { position: "absolute", left: box.x, width: box.width, bottom: safe.bottom + 40 * u, display: "flex", justifyContent: "center" }
            : { position: "absolute", left: safe.left, bottom: safe.bottom + 16 * u }
        }
      >
        {content}
      </div>
      <Sfx name={ENTER_SOUND[kind]} at={0} volume={0.55} enabled={sound} />
      {kind === "etiqueta" && <Sfx name="pop" at={6} volume={0.4} enabled={sound} />}
      <Sfx name="swoosh" at={out} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

function LowerThirdDemo(props: LowerThirdProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <LowerThird {...props} />
    </AbsoluteFill>
  );
}

export const lowerThirdEntry = defineEntry<LowerThirdProps>({
  id: "ov-lower-third",
  category: "overlays",
  title: "Lower third",
  description:
    "Nombre y cargo en el tercio inferior, en cuatro estilos (sólido, línea, vidrio y etiqueta): las barras entran barriendo y el texto sube desde una máscara. Abajo a la izquierda en horizontal y centrado sobre la zona segura en vertical.",
  component: LowerThirdDemo,
  defaultProps: { name: "Martina Sol", role: "Directora creativa", style: "solido", sound: true },
  propsDoc: {
    name: "Nombre de la persona. Si es largo, la letra se achica para que entre.",
    role: "Cargo, empresa o descripción corta. Vacío para mostrar solo el nombre.",
    style: "solido (barras de color), linea (panel con una línea de acento), vidrio (panel esmerilado con avatar de iniciales) o etiqueta (rótulos inclinados tipo sticker).",
    sound: "Si suena al entrar y al salir.",
  },
  durationInFrames: 120,
  stillFrame: 60,
  palette: "azul-blanco",
  sounds: ["swoosh", "swish-up", "pop"],
  tags: ["lower third", "nombre", "cargo", "zócalo", "presentación"],
  tips: [
    "Mostralo la primera vez que aparece cada persona, unos 3 a 4 segundos: después ya no hace falta.",
    "vidrio queda muy bien sobre footage con mucho detalle; solido y etiqueta funcionan sobre cualquier cosa.",
    "No lo combines con subtítulos en el mismo momento: los dos compiten por la parte de abajo del cuadro.",
  ],
});
