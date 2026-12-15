import type { ReactNode } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import type { AnyEntry } from "../../registry/types";
import { defineEntry } from "../../registry/types";
import { ClapyProvider, useClapy } from "../../system";
import { GridFloor, gridFloorEntry } from "../backgrounds/GridFloor";
import { BgTitle } from "../backgrounds/_shared";
import { devicePhoneEntry } from "../frames/DevicePhone";
import { duoSlamEntry } from "../intros/DuoSlam";
import { gridBuildEntry } from "../intros/GridBuild";
import { kineticGateEntry } from "../intros/KineticGate";
import { counterRingEntry } from "../motion/CounterRing";
import { followCtaEntry } from "../outros/FollowCta";
import { stackedTitleEntry } from "../text/StackedTitle";
import { wordPopEntry } from "../text/WordPop";
import { flashInvertEntry } from "../transitions/FlashInvert";
import { glitchCutEntry } from "../transitions/GlitchCut";
import { pushBarEntry } from "../transitions/PushBar";
import { whipPanEntry } from "../transitions/WhipPan";
import { zoomThroughEntry } from "../transitions/ZoomThrough";
import { MusicBed, Paper, Reel, reelLength, reelTimeline, soundsOf, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type ShowreelProps = {
  /** Each scene in the palette of its own preview (true) or everything in the chosen palette. */
  palettes: boolean;
  music: boolean;
  sound: boolean;
};

/**
 * A clip of a catalog element: `skip` frames into it, for `d` frames. `scene` replaces the element's
 * own demo when the clip needs something else on top (a title instead of the catalog label).
 */
type Clip = Cut & { entry: AnyEntry; skip: number; scene?: () => ReactNode };

const CLIPS: Clip[] = [
  { entry: kineticGateEntry, skip: 30, d: 66, next: TR.glitch },
  { entry: duoSlamEntry, skip: 4, d: 54, next: TR.flash },
  { entry: wordPopEntry, skip: 32, d: 54, next: TR.whip },
  { entry: devicePhoneEntry, skip: 50, d: 54, next: TR.zoom },
  {
    entry: gridFloorEntry,
    skip: 50,
    d: 54,
    next: TR.pushBar,
    scene: () => (
      <>
        <GridFloor {...gridFloorEntry.defaultProps} />
        <BgTitle name="Clapy" kicker="Efectos premium" anchor={0.3} />
      </>
    ),
  },
  { entry: stackedTitleEntry, skip: 44, d: 54, next: TR.glitch },
  { entry: counterRingEntry, skip: 60, d: 54, next: TR.flash },
  { entry: gridBuildEntry, skip: 10, d: 54, next: TR.whip },
  { entry: followCtaEntry, skip: 64, d: 72 },
];

function ClipScene({ clip, own, sound }: { clip: Clip; own: boolean; sound: boolean }) {
  const { preset } = useClapy();
  const Element = clip.entry.component;
  const props = { ...clip.entry.defaultProps, ...("sound" in clip.entry.defaultProps ? { sound } : {}) };
  const body = (
    <Paper>
      <Sequence from={-clip.skip} durationInFrames={clip.entry.durationInFrames} name={clip.entry.id}>
        {clip.scene ? clip.scene() : <Element {...props} />}
      </Sequence>
    </Paper>
  );
  if (!own || !clip.entry.palette) return body;
  return (
    <ClapyProvider preset={preset.id} palette={clip.entry.palette}>
      {body}
    </ClapyProvider>
  );
}

/**
 * A fast montage of catalog highlights, each in its own two-color palette, cut with quick
 * transitions: the reel at the top of the README.
 */
export function Showreel({ palettes, music, sound }: ShowreelProps) {
  return (
    <AbsoluteFill>
      <Reel
        cuts={CLIPS}
        sound={sound}
        scenes={CLIPS.map((clip) => (
          <ClipScene key={clip.entry.id} clip={clip} own={palettes} sound={sound} />
        ))}
      />
      <MusicBed enabled={music} volume={0.3} />
    </AbsoluteFill>
  );
}

export const showreelEntry = defineEntry<ShowreelProps>({
  id: "recipe-showreel",
  category: "recipes",
  title: "Showreel",
  description:
    "Un montaje rápido con lo mejor del catálogo, cada escena en su paleta de dos colores y cortes veloces. Sirve de reel de presentación o de ejemplo para encadenar elementos ya hechos.",
  component: Showreel,
  defaultProps: { palettes: true, music: true, sound: true },
  propsDoc: {
    palettes: "Cada escena con la paleta de su vista previa (sí) o todo con la paleta elegida (no).",
    music: "Si suena la música de fondo.",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CLIPS),
  stillFrame: 164,
  timeline: reelTimeline(CLIPS),
  palette: "amarillo-negro",
  sounds: soundsOf(...CLIPS.map((c) => c.entry), glitchCutEntry, flashInvertEntry, whipPanEntry, zoomThroughEntry, pushBarEntry),
  tags: ["receta", "showreel", "montaje", "reel", "portfolio", "resumen"],
  tips: [
    "Cada escena es un elemento del catálogo empezado en su mejor momento (`skip`) y cortado a los cuadros justos (`d`).",
    "Para tu propio reel, cambiá la lista de clips: cualquier elemento del catálogo entra igual.",
    "Con cortes de menos de 2 segundos, las transiciones rápidas (glitch, destello, paneo) se sienten mejor que las lentas.",
  ],
});
