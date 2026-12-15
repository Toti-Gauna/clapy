import { AbsoluteFill } from "remotion";
import { DemoBackdrop } from "../demo/context";
import { getEntry } from "../registry";
import { getPalette, type PaletteId } from "../system/palettes";
import type { PresetId } from "../system/presets";
import { ClapyProvider } from "../system/provider";

export type ShowcaseProps = {
  entryId: string;
  preset: PresetId;
  palette: PaletteId;
  invert: boolean;
  /**
   * Export only the element, with no background and no demo stand-ins (camera, screen, scenes).
   * Render it with an alpha codec (ProRes 4444 or WebM VP9) to use it in any editor.
   */
  transparent?: boolean;
  /** Overrides for the element's own props. */
  props: Record<string, unknown>;
};

/** Renders one catalog element inside the chosen preset and palette. */
export function Showcase({ entryId, preset, palette, invert, transparent = false, props }: ShowcaseProps) {
  const entry = getEntry(entryId);
  const Element = entry.component;
  const p = getPalette(palette, invert);
  return (
    <ClapyProvider preset={preset} palette={palette} invert={invert}>
      <DemoBackdrop hidden={transparent}>
        <AbsoluteFill style={{ backgroundColor: transparent ? undefined : p.paper }}>
          <Element {...entry.defaultProps} {...props} />
        </AbsoluteFill>
      </DemoBackdrop>
    </ClapyProvider>
  );
}
