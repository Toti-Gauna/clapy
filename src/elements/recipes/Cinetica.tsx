import { AbsoluteFill } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { Fill, fillEntry } from "../kinetic/Fill";
import { Justified, justifiedEntry } from "../kinetic/Justified";
import { PosterGrid, posterGridEntry } from "../kinetic/PosterGrid";
import { Rotator, rotatorEntry } from "../kinetic/Rotator";
import { Slices, slicesEntry } from "../kinetic/Slices";
import { Tunnel, tunnelEntry } from "../kinetic/Tunnel";
import { VideoType, videoTypeEntry } from "../kinetic/VideoType";
import { WordSlam, wordSlamEntry } from "../kinetic/WordSlam";
import { barcodeEntry } from "../transitions/Barcode";
import { chevronsEntry } from "../transitions/Chevrons";
import { gridFlipEntry } from "../transitions/GridFlip";
import { halftoneEntry } from "../transitions/Halftone";
import { spinEntry } from "../transitions/Spin";
import { typeMask, typeMaskEntry, typeMaskTiming } from "../transitions/TypeMask";
import { wordWipeEntry } from "../transitions/WordWipe";
import { Flip, MusicBed, Paper, Reel, cutStarts, reelLength, reelTimeline, soundsOf, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type CineticaProps = {
  /** Phrase of the first scene: one word lands on each beat. */
  opening: string;
  /** Phrase of the last scene, justified to the full width. */
  closing: string;
  music: boolean;
  sound: boolean;
};

type Next = NonNullable<Cut["next"]>;

/** Tempo of the music. At 120 BPM and 30 fps a beat lasts 15 frames. */
const BPM = 120;
const BEAT = (60 / BPM) * 30;

/**
 * A scene that lasts whole beats before the next transition starts, so every cut lands on the beat
 * of the music: the frames the transition overlaps are added on top.
 */
const beats = (n: number, next?: Next): Cut => ({
  d: Math.round(n * BEAT) + (next ? next.timing.getDurationInFrames({ fps: 30 }) : 0),
  next,
});

/** The new scene shows up inside a giant word. */
const RITMO: Next = { make: (sound) => typeMask({ word: "RITMO", sound }), timing: typeMaskTiming };

const CUTS: Cut[] = [
  beats(7, RITMO),
  beats(6, TR.barcode),
  beats(5, TR.spin),
  beats(6, TR.cards),
  beats(7, TR.chevrons),
  beats(6, TR.halftone),
  beats(7, TR.wordWipe),
  beats(7),
];
const STARTS = cutStarts(CUTS);

/**
 * Kinetic typography in action, on the beat of the music: words that slam, a carousel of keywords,
 * a title cut in strips, a tunnel of words, a Swiss poster that rearranges itself, letters that
 * fill with liquid and a giant word that shows the footage inside. Dark and light scenes alternate
 * with the same palette (`Flip`).
 */
export function Cinetica({ opening, closing, music, sound }: CineticaProps) {
  const scenes = [
    <Paper key="slam">
      <WordSlam {...wordSlamEntry.defaultProps} text={opening} bpm={BPM} sound={sound} />
    </Paper>,
    <Flip key="rotator">
      <Paper>
        <Rotator {...rotatorEntry.defaultProps} beatsPerWord={1} bpm={BPM} sound={sound} />
      </Paper>
    </Flip>,
    <Paper key="slices">
      <Slices {...slicesEntry.defaultProps} bpm={BPM} sound={sound} />
    </Paper>,
    <Paper key="tunnel">
      <Tunnel {...tunnelEntry.defaultProps} beatsPerWord={1} bpm={BPM} sound={sound} />
    </Paper>,
    <Flip key="poster">
      <Paper>
        <PosterGrid {...posterGridEntry.defaultProps} bpm={BPM} sound={sound} />
      </Paper>
    </Flip>,
    <Paper key="fill">
      <Fill {...fillEntry.defaultProps} bpm={BPM} sound={sound} />
    </Paper>,
    <Flip key="video">
      <Paper>
        <VideoType {...videoTypeEntry.defaultProps} bpm={BPM} sound={sound}>
          <FakeCamera />
        </VideoType>
      </Paper>
    </Flip>,
    <Paper key="end">
      <Justified {...justifiedEntry.defaultProps} text={closing} bpm={BPM} sound={sound} />
    </Paper>,
  ];
  return (
    <AbsoluteFill>
      <Reel cuts={CUTS} scenes={scenes} sound={sound} />
      <MusicBed enabled={music} volume={0.26} />
    </AbsoluteFill>
  );
}

export const cineticaEntry = defineEntry<CineticaProps>({
  id: "recipe-cinetica",
  category: "recipes",
  title: "Tipografía cinética al ritmo",
  description:
    "Ocho escenas de tipografía cinética que caen con la música: palabras que golpean, un carrusel de palabras clave, un título cortado en tiras, un túnel de palabras, un afiche suizo que se reacomoda, letras que se llenan de líquido y una palabra gigante con el video adentro. Cierra con un bloque justificado a todo el ancho.",
  component: Cinetica,
  defaultProps: {
    opening: wordSlamEntry.defaultProps.text,
    closing: justifiedEntry.defaultProps.text,
    music: true,
    sound: true,
  },
  propsDoc: {
    opening: "Frase de la primera escena: cae una palabra en cada golpe.",
    closing: "Frase de la última escena, justificada a todo el ancho.",
    music: "Si suena la música de fondo.",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: STARTS[4] + 75,
  timeline: reelTimeline(CUTS),
  palette: "cinetica",
  sounds: soundsOf(
    wordSlamEntry,
    rotatorEntry,
    slicesEntry,
    tunnelEntry,
    posterGridEntry,
    fillEntry,
    videoTypeEntry,
    justifiedEntry,
    chevronsEntry,
    barcodeEntry,
    spinEntry,
    gridFlipEntry,
    typeMaskEntry,
    halftoneEntry,
    wordWipeEntry,
  ),
  tags: ["receta", "tipografía cinética", "ritmo", "texto", "música", "transiciones"],
  tips: [
    "Todo va a 120 BPM: cada escena dura un número entero de golpes (15 cuadros) y los cortes caen con la música. Si tu tema tiene otro tempo, cambiá `BPM` arriba del archivo: las escenas y los elementos se acomodan solos.",
    "Las escenas claras usan `Flip`, que da vuelta la paleta: así se alternan fondo oscuro y claro con los mismos colores.",
    'Cambiá `FakeCamera` por tu toma (`<OffthreadVideo src={staticFile("media/camara.mp4")} />`): en la escena de la palabra gigante el video se ve adentro de las letras.',
  ],
});
