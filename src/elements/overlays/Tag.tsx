import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, Sfx, useClapy } from "../../system";

/**
 * REFERENCE ELEMENT — shows the Clapy conventions every element follows:
 * 1. Sizes in `u` (never raw px) and positions from `safe`, so it fits every preset.
 * 2. Colors only from `palette` (works in every palette and inverted).
 * 3. Timing from the element's own frame 0, with EASE curves; it leaves before it ends.
 * 4. Optional sound with <Sfx>, switchable with the `sound` prop.
 */
export type TagProps = {
  text: string;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  /** Frames the tag stays fully visible. */
  hold: number;
  sound: boolean;
};

export function Tag({ text, position, hold, sound }: TagProps) {
  const frame = useCurrentFrame();
  const { u, ut, safe, palette, font } = useClapy();
  const inDur = 14;
  const enter = progress(frame, 0, inDur, EASE.out);
  const exit = progress(frame, inDur + hold, 12, EASE.in);
  const left = position.endsWith("left");
  const top = position.startsWith("top");
  const shift = (1 - enter + exit) * 40 * u * (left ? -1 : 1);
  return (
    <>
      <div
        style={{
          position: "absolute",
          [top ? "top" : "bottom"]: safe[top ? "top" : "bottom"],
          [left ? "left" : "right"]: safe[left ? "left" : "right"],
          transform: `translateX(${shift}px)`,
          opacity: enter * (1 - exit),
          display: "flex",
          alignItems: "center",
          gap: 14 * ut,
          padding: `${14 * ut}px ${24 * ut}px`,
          borderRadius: 999,
          backgroundColor: palette.ink,
          color: palette.paper,
          fontFamily: font.mono,
          fontWeight: 700,
          fontSize: 30 * ut,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        <div style={{ width: 14 * ut, height: 14 * ut, borderRadius: "50%", backgroundColor: palette.paper }} />
        {text}
      </div>
      <Sfx name="pop" enabled={sound} volume={0.6} />
    </>
  );
}

function TagDemo(props: TagProps) {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Tag {...props} hold={Math.max(1, durationInFrames - 40)} />
    </AbsoluteFill>
  );
}

export const tagEntry = defineEntry<TagProps>({
  id: "ov-tag",
  category: "overlays",
  title: "Etiqueta",
  description: "Una píldora corta (EN VIVO, NUEVO, DEMO) que entra desde el costado y se va sola. Es el elemento de referencia de cómo se arma un elemento de Clapy.",
  component: TagDemo,
  defaultProps: { text: "En vivo", position: "top-left", hold: 60, sound: true },
  propsDoc: {
    text: "Texto de la etiqueta (corto, se muestra en mayúsculas).",
    position: "Esquina: top-left, top-right, bottom-left o bottom-right. Siempre dentro del área segura.",
    hold: "Cuadros que queda quieta antes de irse.",
    sound: "Si suena un «pop» al entrar.",
  },
  durationInFrames: 90,
  stillFrame: 30,
  sounds: ["pop"],
  tags: ["etiqueta", "badge", "en vivo"],
});
