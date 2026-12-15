import { Composition, Folder, type CalculateMetadataFunction } from "remotion";
import { DocCurves, DocHero, DocPalettes, DocPresets, DocType } from "./docs-art/DocArt";
import { ALL_ENTRIES } from "./registry";
import { CATEGORY_IDS } from "./registry/types";
import { Showcase, type ShowcaseProps } from "./showcase/Showcase";
import { loadClapyFonts } from "./system/fonts";
import { PRESETS } from "./system/presets";
import { VIDEOS } from "./videos";

loadClapyFonts();

const calculateMetadata: CalculateMetadataFunction<ShowcaseProps> = ({ props }) => {
  const preset = PRESETS[props.preset] ?? PRESETS["yt-1080p"];
  return { width: preset.width, height: preset.height };
};

/**
 * One composition per catalog element. Change its size with the `preset` prop, its colors with
 * `palette` / `invert`, and export only the element (no background) with `transparent`, in the
 * Studio or from the CLI:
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
                  transparent: false,
                  props: {},
                }}
                calculateMetadata={calculateMetadata}
              />
            ))}
          </Folder>
        );
      })}
      {/* Your own videos (src/videos). */}
      {VIDEOS.length > 0 && (
        <Folder name="videos">
          {VIDEOS.map((v) => (
            <Composition
              key={v.id}
              id={v.id}
              component={v.component}
              durationInFrames={v.durationInFrames}
              fps={v.fps ?? 30}
              width={v.width}
              height={v.height}
              defaultProps={v.defaultProps ?? {}}
            />
          ))}
        </Folder>
      )}
      {/* Reference images for the docs (npm run docs -- --art). */}
      <Folder name="docs">
        <Composition id="doc-hero" component={DocHero} durationInFrames={1} fps={30} width={1920} height={640} />
        <Composition id="doc-palettes" component={DocPalettes} durationInFrames={1} fps={30} width={1920} height={1320} />
        <Composition id="doc-presets" component={DocPresets} durationInFrames={1} fps={30} width={1920} height={1110} />
        <Composition id="doc-type" component={DocType} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="doc-curves" component={DocCurves} durationInFrames={1} fps={30} width={1920} height={990} />
      </Folder>
    </>
  );
}
