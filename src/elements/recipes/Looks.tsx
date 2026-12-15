import type { ReactNode } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { Binary, binaryEntry } from "../fx/Binary";
import { CineBars, cineBarsEntry } from "../fx/CineBars";
import { ColorGrade, colorGradeEntry } from "../fx/ColorGrade";
import { Crt, crtEntry } from "../fx/Crt";
import { Duotone, duotoneEntry } from "../fx/Duotone";
import { FilmGrain, filmGrainEntry } from "../fx/FilmGrain";
import { Flare, flareEntry } from "../fx/Flare";
import { LightLeak, lightLeakEntry } from "../fx/LightLeak";
import { Vhs, vhsEntry } from "../fx/Vhs";
import { ZoomPunch, zoomPunchEntry } from "../fx/ZoomPunch";
import { Tag, tagEntry } from "../overlays/Tag";
import { StackedTitle, stackedTitleEntry } from "../text/StackedTitle";
import { halftoneEntry } from "../transitions/Halftone";
import { paperTearEntry } from "../transitions/PaperTear";
import { pixelSortEntry } from "../transitions/PixelSort";
import { rgbSplitEntry as rgbSplitCutEntry } from "../transitions/RgbSplit";
import { rippleEntry } from "../transitions/Ripple";
import { tvOffEntry } from "../transitions/TvOff";
import { MusicBed, Paper, Reel, cutStarts, reelLength, reelTimeline, soundsOf, stackLines, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type LooksProps = {
  /** Subtitle between the cinema bars of the first shot. */
  opening: string;
  /** Title of the last scene. */
  closing: string;
  music: boolean;
  sound: boolean;
};

type Next = NonNullable<Cut["next"]>;

/** At 120 BPM a beat lasts 15 frames. */
const BEAT = 15;
const overlap = (next?: Next) => next?.timing.getDurationInFrames({ fps: 30 }) ?? 0;
/** A scene of whole beats before the next transition starts, so every cut lands on the beat. */
const beats = (n: number, next?: Next): Cut => ({ d: n * BEAT + overlap(next), next });

const CUTS: Cut[] = [
  beats(5, TR.rgb),
  beats(4, TR.halftone),
  beats(4, TR.pixelSort),
  beats(4, TR.tvOff),
  beats(4, TR.tear),
  beats(6, TR.ripple),
  beats(5),
];
const STARTS = cutStarts(CUTS);

/**
 * Look number `i` of the reel with its name in a corner tag: the tag comes in as the transition
 * that brings the look ends, and leaves as the next one starts.
 */
function Look({
  i,
  label,
  at = "top-left",
  sound,
  children,
}: {
  i: number;
  label: string;
  at?: "top-left" | "top-right";
  sound: boolean;
  children: ReactNode;
}) {
  const from = Math.max(0, overlap(CUTS[i - 1]?.next) - 4);
  const leave = CUTS[i].d - overlap(CUTS[i].next);
  return (
    <AbsoluteFill>
      {children}
      <Sequence from={from} name={`etiqueta ${label}`}>
        <Tag text={label} position={at} hold={Math.max(10, leave - from - 22)} sound={sound} />
      </Sequence>
    </AbsoluteFill>
  );
}

/** Cinema bars around the first shot, with the subtitle between them. */
function OpeningBars({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <CineBars ratio={cineBarsEntry.defaultProps.ratio} subtitle={subtitle} exit={false}>
      {children}
    </CineBars>
  );
}

/**
 * The same camera shot through several looks: cinema bars with grain, duotone and binary threshold
 * in the palette's two colors, VHS, CRT monitor and a film grade with light leaks and a flare.
 */
export function Looks({ opening, closing, music, sound }: LooksProps) {
  const scenes = [
    <OpeningBars key="bars" subtitle={opening}>
      <FilmGrain {...filmGrainEntry.defaultProps} intensity={0.35}>
        <FakeCamera />
      </FilmGrain>
    </OpeningBars>,
    <Look key="duo" i={1} label="Duotono" sound={sound}>
      <Duotone {...duotoneEntry.defaultProps}>
        <FakeCamera />
      </Duotone>
    </Look>,
    <Look key="bin" i={2} label="Umbral binario" sound={sound}>
      <Binary {...binaryEntry.defaultProps} threshold={0.52} sweep={0.06}>
        <FakeCamera />
      </Binary>
    </Look>,
    <Look key="vhs" i={3} label="VHS" at="top-right" sound={sound}>
      <Vhs {...vhsEntry.defaultProps}>
        <FakeCamera />
      </Vhs>
    </Look>,
    <Look key="crt" i={4} label="Monitor CRT" sound={sound}>
      <Crt {...crtEntry.defaultProps}>
        <FakeCamera />
      </Crt>
    </Look>,
    <Look key="cine" i={5} label="Cine" sound={sound}>
      <Flare {...flareEntry.defaultProps} delay={0.6} seconds={2.4}>
        <LightLeak {...lightLeakEntry.defaultProps} intensity={0.8}>
          <FilmGrain {...filmGrainEntry.defaultProps} intensity={0.4}>
            <ColorGrade {...colorGradeEntry.defaultProps}>
              <ZoomPunch {...zoomPunchEntry.defaultProps} hits={[1.5]} zoom={1.18} ease="suave" hold={1}>
                <FakeCamera />
              </ZoomPunch>
            </ColorGrade>
          </FilmGrain>
        </LightLeak>
      </Flare>
    </Look>,
    <Paper key="end">
      <StackedTitle lines={stackLines(closing)} label="Clapy" index="fx" outline={1} align="center" sound={sound} />
    </Paper>,
  ];
  return (
    <AbsoluteFill>
      <Reel cuts={CUTS} scenes={scenes} sound={sound} />
      <MusicBed enabled={music} volume={0.24} />
    </AbsoluteFill>
  );
}

export const looksEntry = defineEntry<LooksProps>({
  id: "recipe-looks",
  category: "recipes",
  title: "Una toma, muchos looks",
  description:
    "La misma toma de cámara pasa por varios looks: barras de cine con grano, duotono y umbral binario con los dos colores de la paleta, VHS, monitor CRT y un etalonaje de cine con filtraciones de luz y destello. Sirve para elegir el look de tu video o como intro de un video con estilo.",
  component: Looks,
  defaultProps: { opening: "Una toma, muchos looks", closing: "Elegí tu look", music: true, sound: true },
  propsDoc: {
    opening: "Subtítulo de la primera toma, entre las barras de cine.",
    closing: "Título de la última escena.",
    music: "Si suena la música de fondo.",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: STARTS[1] + 36,
  timeline: reelTimeline(CUTS),
  palette: "amarillo-negro",
  sounds: soundsOf(tagEntry, stackedTitleEntry, rgbSplitCutEntry, halftoneEntry, pixelSortEntry, tvOffEntry, paperTearEntry, rippleEntry),
  tags: ["receta", "looks", "efectos", "duotono", "vhs", "crt", "cine", "grano"],
  tips: [
    'Cambiá `FakeCamera` por tu toma (`<OffthreadVideo src={staticFile("media/camara.mp4")} />`): cada look se aplica sobre lo que pongas adentro.',
    "Los looks que cambian la imagen (duotono, umbral, VHS, CRT, color) envuelven la toma; los que se dibujan encima (grano, filtraciones, destello, barras) se pueden apilar uno adentro del otro.",
    "Probalo con otras paletas: el duotono y el umbral toman los dos colores de la paleta que elijas.",
  ],
});
