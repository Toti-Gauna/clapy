import { Children, type ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { accentOn, useLife } from "./_shared";

export type SplitScreenProps = {
  labelA: string;
  labelB: string;
  /** split: two halves with a divider. slider: both full frame and a divider that wipes between them. */
  mode: "split" | "slider";
  sound: boolean;
};

/** Pill label used on each side. */
function SidePill({ text, x, y, align, p, out, bg }: { text: string; x: number; y: number; align: "left" | "right"; p: number; out: number; bg: string }) {
  const { ut, palette, font } = useClapy();
  if (!text) return null;
  const s = Math.max(0, p) * (1 - out);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        [align]: x,
        transform: `scale(${s})`,
        transformOrigin: align === "left" ? "0% 50%" : "100% 50%",
        display: "flex",
        alignItems: "center",
        gap: 12 * ut,
        padding: `${12 * ut}px ${24 * ut}px`,
        borderRadius: 999,
        backgroundColor: bg,
        color: onColor(palette, bg),
        fontFamily: font.mono,
        fontWeight: 700,
        fontSize: 26 * ut,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
}

/**
 * Two-up comparison. Pass two children (A then B). Side by side in landscape, stacked in portrait
 * and square, with "Antes / Después" pills and an animated divider; in slider mode both fill the
 * frame and the divider wipes from one to the other.
 */
export function SplitScreen({ labelA, labelB, mode, sound, children }: SplitScreenProps & { children?: ReactNode }) {
  const { frame, leave, exitAt, durationInFrames } = useLife(18, 16);
  const { width, height, fps, u, ut, safe, palette, isLandscape } = useClapy();
  const [a, b] = Children.toArray(children);
  const across = isLandscape; // divider is vertical (A left, B right)
  const size = across ? width : height;
  const lineW = 8 * u;
  const knob = 76 * u;
  const pillA = palette.kind === "multi" ? accentOn(palette, 0) : palette.ink;
  const pillB = palette.kind === "multi" ? accentOn(palette, 2) : palette.ink;

  // Where the divider is (fraction of the frame along the split axis).
  let pos = 0.5;
  if (mode === "slider") {
    const sweep = progress(frame, 26, 40, EASE.inOut);
    const back = progress(frame, 78, 30, EASE.inOut);
    pos = 0.96 - sweep * 0.82 + back * 0.36;
  }
  const at = pos * size;

  // Enter / exit of the parts.
  const wipeA = progress(frame, 0, 20, EASE.out) * (1 - progress(frame, durationInFrames - 14, 14, EASE.in));
  const wipeB = progress(frame, 5, 20, EASE.out) * (1 - progress(frame, durationInFrames - 12, 12, EASE.in));
  const line = progress(frame, 10, 20, EASE.out) * (1 - leave);
  const knobS = pop(frame, fps, 20) * (1 - progress(frame, exitAt, 10, EASE.in));
  const pA = pop(frame, fps, 16);
  const pB = pop(frame, fps, 22);
  const outPills = progress(frame, exitAt - 6, 10, EASE.in);

  // Panel rectangles.
  const clipA =
    mode === "split"
      ? across
        ? `inset(0 ${100 - 50 * wipeA}% 0 0)`
        : `inset(0 0 ${100 - 50 * wipeA}% 0)`
      : `inset(0 ${(1 - wipeA) * 100}% 0 0)`;
  const clipB =
    mode === "split"
      ? across
        ? `inset(0 0 0 ${100 - 50 * wipeB}%)`
        : `inset(${100 - 50 * wipeB}% 0 0 0)`
      : across
        ? `inset(0 0 0 ${Math.max(pos * 100, 100 - wipeB * 100)}%)`
        : `inset(${Math.max(pos * 100, 100 - wipeB * 100)}% 0 0 0)`;

  // In split mode each half shows its own content, centered in the half.
  const half = (node: ReactNode, side: 0 | 1) =>
    mode === "split" ? (
      <div
        style={{
          position: "absolute",
          left: across ? (side ? width / 2 : 0) : 0,
          top: across ? 0 : side ? height / 2 : 0,
          width: across ? width / 2 : width,
          height: across ? height : height / 2,
          transform: across
            ? `translateX(${(side ? 1 : -1) * (1 - (side ? wipeB : wipeA)) * 12 * u}px)`
            : `translateY(${(side ? 1 : -1) * (1 - (side ? wipeB : wipeA)) * 12 * u}px)`,
        }}
      >
        {node}
      </div>
    ) : (
      <AbsoluteFill>{node}</AbsoluteFill>
    );

  // Labels: inside the safe area of their own side; in slider mode they fade when covered.
  const labelY = safe.top;
  const pillH = 26 * ut * 1.25 + 24 * ut;
  const labelBY = across ? safe.top : mode === "split" ? height / 2 + 28 * ut : height - safe.bottom - pillH;
  const coverA = mode === "slider" ? interpolate(at, across ? [safe.left + 200 * ut, safe.left + 330 * ut] : [safe.top + 40 * ut, safe.top + 110 * ut], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const coverB =
    mode === "slider"
      ? across
        ? interpolate(at, [width - safe.right - 360 * ut, width - safe.right - 230 * ut], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : interpolate(at, [labelBY - 60 * ut, labelBY - 10 * ut], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ clipPath: clipA }}>{half(a, 0)}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clipB }}>{half(b, 1)}</AbsoluteFill>
      {/* Divider. */}
      <div
        style={{
          position: "absolute",
          left: across ? at - lineW / 2 : 0,
          top: across ? 0 : at - lineW / 2,
          width: across ? lineW : width,
          height: across ? height : lineW,
          backgroundColor: palette.ink,
          transform: across ? `scaleY(${line})` : `scaleX(${line})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: (across ? at : width / 2) - knob / 2,
          top: (across ? height / 2 : at) - knob / 2,
          width: knob,
          height: knob,
          borderRadius: "50%",
          backgroundColor: palette.ink,
          transform: `scale(${knobS}) rotate(${across ? 0 : 90}deg)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg viewBox="0 0 24 24" style={{ width: knob * 0.56, height: knob * 0.56 }}>
          {mode === "slider" ? (
            <path d="M9.5 6.5 L4 12 L9.5 17.5 Z M14.5 6.5 L20 12 L14.5 17.5 Z" fill={palette.paper} />
          ) : (
            <path d="M5 10.5 H14 V6.5 L20 12 L14 17.5 V13.5 H5 Z" fill={palette.paper} />
          )}
        </svg>
      </div>
      <SidePill text={labelA} x={safe.left} y={labelY} align="left" p={pA * coverA} out={outPills} bg={pillA} />
      <SidePill
        text={labelB}
        x={across ? (mode === "split" ? width / 2 + 28 * ut : safe.right) : safe.left}
        y={labelBY}
        align={across && mode === "slider" ? "right" : "left"}
        p={pB * coverB}
        out={outPills}
        bg={pillB}
      />
      <Sfx name="whoosh" at={0} volume={0.45} enabled={sound} />
      <Sfx name="pop" at={16} volume={0.45} enabled={sound} />
      <Sfx name="pop" at={22} volume={0.45} enabled={sound} />
      {mode === "slider" && <Sfx name="swoosh" at={26} volume={0.4} enabled={sound} />}
      {mode === "slider" && <Sfx name="swoosh" at={78} volume={0.3} enabled={sound} />}
    </AbsoluteFill>
  );
}

/** Demo: the same shot "before" (flat, no grade) and "after" (graded). */
function SplitScreenDemo(props: SplitScreenProps) {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 50) * 0.5;
  return (
    <SplitScreen {...props}>
      <AbsoluteFill style={{ filter: "grayscale(1) contrast(0.8) brightness(0.92)" }}>
        <FakeCamera />
      </AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(1.35) contrast(1.08) brightness(${1.02 + drift * 0.01})` }}>
        <FakeCamera />
      </AbsoluteFill>
    </SplitScreen>
  );
}

export const splitScreenEntry = defineEntry<SplitScreenProps>({
  id: "fr-split-screen",
  category: "frames",
  title: "Pantalla partida: antes y después",
  description:
    "Compara dos tomas: lado a lado en horizontal y una arriba de la otra en vertical, con etiquetas «Antes / Después» y una línea divisoria animada. En modo slider la línea barre de una toma a la otra.",
  component: SplitScreenDemo,
  defaultProps: { labelA: "Antes", labelB: "Después", mode: "split", sound: true },
  propsDoc: {
    labelA: "Etiqueta de la primera toma (vacía para ocultarla).",
    labelB: "Etiqueta de la segunda toma (vacía para ocultarla).",
    mode: "split: dos mitades con la línea en el medio. slider: las dos tomas a pantalla completa y la línea barre de una a la otra (tienen que estar alineadas).",
    sound: "Si suena un «whoosh» al entrar, un «pop» por etiqueta y un «swoosh» cuando barre el slider.",
  },
  durationInFrames: 150,
  stillFrame: 75,
  palette: "amarillo-negro",
  sounds: ["whoosh", "pop", "swoosh"],
  tags: ["comparación", "antes y después", "pantalla partida", "split", "slider"],
  tips: [
    "Pasale dos hijos: el primero es «antes» y el segundo «después». <SplitScreen><Video1 /><Video2 /></SplitScreen>.",
    "El modo slider luce cuando las dos tomas están alineadas (la misma imagen con y sin corrección de color, o con y sin efecto).",
    "En vertical las tomas van una arriba de la otra: elegí encuadres horizontales para que no se recorten de más.",
  ],
});
