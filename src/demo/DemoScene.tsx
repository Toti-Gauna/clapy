import { useDemoHidden } from "./context";
import { AbsoluteFill } from "remotion";
import { FONT } from "../system/fonts";
import { pairAt } from "../system/palettes";
import { useClapy } from "../system/provider";

/** A plain, bold scene card ("A", "B"...) used to demo transitions and layouts. */
function DemoSceneInner({ label = "A", title = "Escena", variant = 0 }: { label?: string; title?: string; variant?: number }) {
  const { palette, u } = useClapy();
  // In multi palettes neighbouring accents can be close (teal and cyan in aura): skip one so A and B contrast.
  const { bg, fg } = pairAt(palette, palette.kind === "multi" ? variant * 2 : variant);
  return (
    <AbsoluteFill style={{ backgroundColor: bg, color: fg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT.condensed, fontSize: 420 * u, lineHeight: 0.9 }}>{label}</div>
      <div style={{ fontFamily: FONT.mono, fontSize: 30 * u, letterSpacing: "0.3em", textTransform: "uppercase", marginTop: 30 * u }}>
        {title}
      </div>
    </AbsoluteFill>
  );
}

/** Hidden in transparent exports (see ./context). */
export function DemoScene(props: Parameters<typeof DemoSceneInner>[0]) {
  return useDemoHidden() ? null : <DemoSceneInner {...props} />;
}
