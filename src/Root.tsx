import { Composition, Folder, type CalculateMetadataFunction } from "remotion";
import { ALL_ENTRIES } from "./registry";
import { CATEGORY_IDS } from "./registry/types";
import { Showcase, type ShowcaseProps } from "./showcase/Showcase";
import { loadClapyFonts } from "./system/fonts";
import { PRESETS } from "./system/presets";

loadClapyFonts();

const calculateMetadata: CalculateMetadataFunction<ShowcaseProps> = ({ props }) => {
  const preset = PRESETS[props.preset] ?? PRESETS["yt-1080p"];
  return { width: preset.width, height: preset.height };
};

/**
 * One composition per catalog element. Change its size with the `preset` prop and its colors
 * with `palette` / `invert`, in the Studio or from the CLI:
 *   npx remotion render src/index.ts intro-kinetic-gate --props='{"preset":"vertical-1080","palette":"lima-negro"}'
 */
export function Root() {
  return (
    <>
      {CATEGORY_IDS.map((category) => {
        const entries = ALL_ENTRIES.filter((e) => e.category === category);
        if (entries.length === 0) return null;
        return (
          <Folder key={category} name={category}>
            {entries.map((e) => (
              <Composition
                key={e.id}
                id={e.id}
                component={Showcase}
                durationInFrames={e.durationInFrames}
                fps={30}
                width={1920}
                height={1080}
                defaultProps={{
                  entryId: e.id,
                  preset: "yt-1080p",
                  palette: e.palette ?? "amarillo-negro",
                  invert: false,
                  props: {},
                }}
                calculateMetadata={calculateMetadata}
              />
            ))}
          </Folder>
        );
      })}
    </>
  );
}
