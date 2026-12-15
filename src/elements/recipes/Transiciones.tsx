import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry, type AnyEntry } from "../../registry/types";
import { EASE, alpha, pairAt, progress, useClapy } from "../../system";
import { Slices, slicesEntry } from "../kinetic/Slices";
import { StackedTitle, stackedTitleEntry } from "../text/StackedTitle";
import { fitSize, fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { barcodeEntry } from "../transitions/Barcode";
import { blinds3DEntry } from "../transitions/Blinds3D";
import { cardStackEntry } from "../transitions/CardStack";
import { chevronsEntry } from "../transitions/Chevrons";
import { clockWipeEntry } from "../transitions/ClockWipe";
import { cubeEntry } from "../transitions/Cube";
import { doorsEntry } from "../transitions/Doors";
import { dropBounceEntry } from "../transitions/DropBounce";
import { elasticSlideEntry } from "../transitions/ElasticSlide";
import { filmRollEntry } from "../transitions/FilmRoll";
import { flip3dEntry } from "../transitions/Flip3D";
import { gridFlipEntry } from "../transitions/GridFlip";
import { halftoneEntry } from "../transitions/Halftone";
import { hexagonsEntry } from "../transitions/Hexagons";
import { lightLeakEntry } from "../transitions/LightLeak";
import { pageTurnEntry } from "../transitions/PageTurn";
import { paperTearEntry } from "../transitions/PaperTear";
import { pinwheelEntry } from "../transitions/Pinwheel";
import { pixelSortEntry } from "../transitions/PixelSort";
import { rgbSplitEntry } from "../transitions/RgbSplit";
import { rippleEntry } from "../transitions/Ripple";
import { spinEntry } from "../transitions/Spin";
import { tvOffEntry } from "../transitions/TvOff";
import { typeMaskEntry } from "../transitions/TypeMask";
import { wordWipeEntry } from "../transitions/WordWipe";
import { zigzagEntry } from "../transitions/Zigzag";
import { MusicBed, Paper, Reel, cutStarts, reelLength, soundsOf, stackLines, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type TransicionesProps = {
  /** Word of the first scene, cut in strips. */
  opening: string;
  /** Small line under it. */
  subtitle: string;
  /** Title of the last scene. */
  closing: string;
  music: boolean;
  sound: boolean;
};

type Next = NonNullable<Cut["next"]>;

/** The transitions of the reel, in order, with the catalog entry that names them. */
const SHOW: Array<{ entry: AnyEntry; next: Next }> = [
  { entry: cubeEntry, next: TR.cube },
  { entry: paperTearEntry, next: TR.tear },
  { entry: clockWipeEntry, next: TR.clock },
  { entry: hexagonsEntry, next: TR.hexagons },
  { entry: flip3dEntry, next: TR.flip3d },
  { entry: zigzagEntry, next: TR.zigzag },
  { entry: pageTurnEntry, next: TR.page },
  { entry: filmRollEntry, next: TR.film },
  { entry: pixelSortEntry, next: TR.pixelSort },
  { entry: pinwheelEntry, next: TR.pinwheel },
  { entry: doorsEntry, next: TR.doors },
  { entry: halftoneEntry, next: TR.halftone },
  { entry: rgbSplitEntry, next: TR.rgb },
  { entry: chevronsEntry, next: TR.chevrons },
  { entry: tvOffEntry, next: TR.tvOff },
  { entry: cardStackEntry, next: TR.cardStack },
  { entry: rippleEntry, next: TR.ripple },
  { entry: wordWipeEntry, next: TR.wordWipe },
  { entry: blinds3DEntry, next: TR.blinds },
  { entry: spinEntry, next: TR.spin },
  { entry: gridFlipEntry, next: TR.cards },
  { entry: elasticSlideEntry, next: TR.elastic },
  { entry: lightLeakEntry, next: TR.leak },
  { entry: barcodeEntry, next: TR.barcode },
  { entry: dropBounceEntry, next: TR.drop },
  { entry: typeMaskEntry, next: TR.typeMask },
];
const N = SHOW.length;

/** At 120 BPM a beat lasts 15 frames: every transition starts on a beat. */
const BEAT = 15;
const span = (beats: number, next?: Next): Cut => ({
  d: beats * BEAT + (next ? next.timing.getDurationInFrames({ fps: 30 }) : 0),
  next,
});

// The title, one scene after each transition (three beats from one transition to the next) and the closing.
const CUTS: Cut[] = [span(4, SHOW[0].next), ...SHOW.slice(1).map((s) => span(3, s.next)), span(5)];
const STARTS = cutStarts(CUTS);
/** Frame where transition `k` starts (the scene it brings in starts with it). */
const startOf = (k: number) => STARTS[k + 1];
const midOf = (k: number) => startOf(k) + Math.round(SHOW[k].next.timing.getDurationInFrames({ fps: 30 }) / 2);

const WORDS = ["Ritmo", "Color", "Forma", "Pulso", "Corte", "Capa", "Giro", "Trama"];

/** A full-screen card with one giant word or number, slowly pushing in. */
function BigCard({ text, tone, font }: { text: string; tone: number; font: "condensed" | "display" }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { palette, box } = useClapy();
  const ready = useFontsReady();
  const { bg, fg } = pairAt(palette, tone);
  const spec = fontSpec(font, true);
  const size = fitSize(text, spec, box.width * 0.86, box.height * (font === "condensed" ? 0.62 : 0.4), ready);
  const push = 1.07 - 0.07 * progress(frame, 0, durationInFrames, EASE.inOut);
  return (
    <AbsoluteFill style={{ backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...fontStyle(spec, size), color: fg, lineHeight: 1, transform: `scale(${push})` }}>{text}</div>
    </AbsoluteFill>
  );
}

/** The scene that a transition brings in: a number, a camera shot or a word, in turns. */
function Scene({ k }: { k: number }) {
  const kind = k % 3;
  if (kind === 1) return <FakeCamera />;
  if (kind === 2) return <BigCard text={WORDS[Math.floor(k / 3) % WORDS.length]} tone={k + 2} font="display" />;
  return <BigCard text={String(k + 1).padStart(2, "0")} tone={k} font="condensed" />;
}

/**
 * Name of the transition that is playing, in a corner: a counter, the title and the catalog id
 * underneath. It wipes in when the transition starts and out right before the next one.
 */
function NameTag({ n, entry }: { n: number; entry: AnyEntry }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { palette, box, ut, height } = useClapy();
  const ready = useFontsReady();
  const ui = fontSpec("ui", true);
  const mono = fontSpec("mono", false);
  const counter = `${String(n).padStart(2, "0")}/${N}`;
  const size = 34 * ut;
  const pad = 0.5 * size;
  const counterW = (textWidth100(counter, mono, ready) / 100) * size * 0.8 + 2 * pad;
  const titleSize = Math.min(size, fitSize(entry.title, ui, box.width - counterW - 2 * pad, size, ready));
  const enter = progress(frame, 0, 10, EASE.out);
  const exit = progress(frame, durationInFrames - 8, 8, EASE.in);
  const clip = `inset(0 ${(1 - enter) * 100}% 0 ${exit * 100}%)`;
  const lift = (1 - enter) * 0.4 * size;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          bottom: height - (box.y + box.height),
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          clipPath: clip,
        }}
      >
        <div style={{ display: "flex", alignItems: "stretch" }}>
          <div
            style={{
              ...fontStyle(mono, size * 0.8),
              backgroundColor: palette.ink,
              color: palette.paper,
              padding: `0 ${pad}px`,
              display: "flex",
              alignItems: "center",
            }}
          >
            {counter}
          </div>
          <div style={{ backgroundColor: palette.paper, padding: `${0.42 * size}px ${pad}px`, overflow: "hidden" }}>
            <div style={{ ...fontStyle(ui, titleSize), color: palette.ink, lineHeight: 1, transform: `translateY(${lift}px)` }}>
              {entry.title}
            </div>
          </div>
        </div>
        <div
          style={{
            ...fontStyle(mono, size * 0.62),
            backgroundColor: alpha(palette.paper, 0.86),
            color: alpha(palette.ink, 0.8),
            padding: `${0.22 * size}px ${pad}px`,
          }}
        >
          {entry.id}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * A reel of the new full-screen transitions, one after the other on the beat, each with its name
 * and catalog id in a corner. The scenes between them take turns: a giant number, a camera shot and
 * a giant word, on the colors of the palette.
 */
export function Transiciones({ opening, subtitle, closing, music, sound }: TransicionesProps) {
  const scenes = [
    <Paper key="open">
      <Slices {...slicesEntry.defaultProps} text={opening} subtitle={subtitle} bpm={120} sound={sound} />
    </Paper>,
    ...SHOW.slice(0, -1).map((_, k) => <Scene key={k} k={k} />),
    <Paper key="end">
      <StackedTitle lines={stackLines(closing)} label="Clapy" index="tr" outline={1} align="center" sound={sound} />
    </Paper>,
  ];
  return (
    <AbsoluteFill>
      <Reel cuts={CUTS} scenes={scenes} sound={sound} />
      {SHOW.map(({ entry }, k) => {
        const from = startOf(k) - 2;
        const until = k < N - 1 ? startOf(k + 1) - 2 : startOf(k) + 54;
        return (
          <Sequence key={entry.id} from={from} durationInFrames={until - from} name={`nombre ${entry.id}`}>
            <NameTag n={k + 1} entry={entry} />
          </Sequence>
        );
      })}
      <MusicBed enabled={music} volume={0.22} />
    </AbsoluteFill>
  );
}

export const transicionesEntry = defineEntry<TransicionesProps>({
  id: "recipe-transiciones",
  category: "recipes",
  title: "Reel de transiciones",
  description:
    "Las transiciones nuevas una detrás de otra, al ritmo de la música, cada una con su nombre y su id del catálogo en una esquina. Entre transición y transición se turnan un número gigante, una toma de cámara y una palabra, con los colores de la paleta. Sirve para elegir transiciones o como cortina de un video.",
  component: Transiciones,
  defaultProps: {
    opening: "Transiciones",
    subtitle: "Pantalla completa, con sonido",
    closing: "Elegí la tuya",
    music: true,
    sound: true,
  },
  propsDoc: {
    opening: "Palabra de la primera escena, cortada en tiras.",
    subtitle: "Línea chica debajo de la palabra.",
    closing: "Título de la última escena.",
    music: "Si suena la música de fondo.",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: midOf(6),
  timeline: [0.04, 0.3, 0.5, 0.7, 0.96].map((p) => midOf(Math.round(p * (N - 1)))),
  palette: "aura",
  sounds: soundsOf(slicesEntry, stackedTitleEntry, ...SHOW.map((s) => s.entry)),
  tags: ["receta", "transiciones", "reel", "catálogo", "ritmo"],
  tips: [
    "Para armar tu propio reel, cambiá la lista `SHOW` del archivo: cada fila es una transición del catálogo (`TR`) con la ficha que le da el nombre.",
    "Cada transición arranca en un golpe de la música (120 BPM, 15 cuadros) y la siguiente llega tres golpes después.",
    "Cambiá `FakeCamera` por tus tomas para ver cada transición sobre tu propio material.",
  ],
});
