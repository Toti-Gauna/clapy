import { AbsoluteFill, Sequence } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { confettiEntry, Confetti } from "../motion/Confetti";
import { FollowCta, followCtaEntry } from "../outros/FollowCta";
import { Sticker, stickerEntry } from "../overlays/Sticker";
import { BigNumber, bigNumberEntry } from "../text/BigNumber";
import { Captions, captionsEntry, type CaptionWord } from "../text/Captions";
import { WordPop, wordPopEntry } from "../text/WordPop";
import { flashInvertEntry } from "../transitions/FlashInvert";
import { glitchCutEntry } from "../transitions/GlitchCut";
import { pushBarEntry } from "../transitions/PushBar";
import { MusicBed, Paper, Reel, reelLength, reelTimeline, soundsOf, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type ShortProps = {
  hook: string;
  /** Words of the hook painted with the accent. */
  highlight: string[];
  /** What is said on camera: it becomes word-by-word captions. */
  caption: string;
  stat: number;
  statPrefix: string;
  statSuffix: string;
  statLabel: string;
  handle: string;
  music: boolean;
  sound: boolean;
};

const CUTS: Cut[] = [
  { d: 75, next: TR.glitch },
  { d: 180, next: TR.flash },
  { d: 110, next: TR.pushBar },
  { d: 135 },
];

/**
 * Times a phrase for captions: one word every `each` seconds, with a short breath after commas and
 * periods. Swap it for the real timings of a transcription (Whisper and others give them).
 */
export function timeWords(text: string, start = 0.3, each = 0.3): CaptionWord[] {
  const words: CaptionWord[] = [];
  let t = start;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const len = each + Math.min(word.length, 10) * 0.012;
    words.push({ text: word, start: t, end: t + len });
    t += len + (/[.,:;!?]$/.test(word) ? 0.22 : 0);
  }
  return words;
}

/**
 * A vertical short with captions: a hook that pops word by word, the camera with captions and a
 * sticker, a big number with confetti and a follow call to action. Made for 9:16, works in any format.
 */
export function Short({ hook, highlight, caption, stat, statPrefix, statSuffix, statLabel, handle, music, sound }: ShortProps) {
  return (
    <AbsoluteFill>
      <Reel
        cuts={CUTS}
        sound={sound}
        scenes={[
          <Paper key="hook">
            <WordPop text={hook} highlight={highlight} perWord={5} font="display" uppercase sound={sound} />
          </Paper>,
          <AbsoluteFill key="camera">
            <FakeCamera />
            <Captions words={timeWords(caption)} style="caja" maxWords={0} />
            <Sequence from={20} layout="none">
              <Sticker label="Tip" ring="Truco del día" position="top-right" spin={40} sound={sound} />
            </Sequence>
          </AbsoluteFill>,
          <Paper key="number">
            <BigNumber
              value={stat}
              decimals={0}
              prefix={statPrefix}
              suffix={statSuffix}
              label={statLabel}
              countFrames={40}
              sound={sound}
            />
            <Confetti mode="cannons" count={140} delay={44} x={0.5} y={0.5} power={1} layer="all" seed={4} sound={sound} />
          </Paper>,
          <Paper key="follow">
            <FollowCta title="Seguime" handle={handle} sound={sound} />
          </Paper>,
        ]}
      />
      <MusicBed enabled={music} />
    </AbsoluteFill>
  );
}

export const shortEntry = defineEntry<ShortProps>({
  id: "recipe-short",
  category: "recipes",
  title: "Short con subtítulos",
  description:
    "Un short vertical de 15 segundos: gancho que salta palabra por palabra, cámara con subtítulos y sticker, número grande con confeti y llamado a seguirte. Pensado para Reels, Shorts y TikTok.",
  component: Short,
  defaultProps: {
    hook: "Editá en minutos, no en horas",
    highlight: ["minutos"],
    caption: "Grabá una vez, pedile los cortes a Claude y exportá cada formato de una.",
    stat: 3,
    statPrefix: "x",
    statSuffix: "",
    statLabel: "Más rápido que editar a mano",
    handle: "@martinasol",
    music: true,
    sound: true,
  },
  propsDoc: {
    hook: "Frase del gancho de los primeros segundos (corta: 4 a 7 palabras).",
    highlight: "Palabras del gancho que se pintan con el color de acento.",
    caption: "Lo que se dice a cámara: se convierte en subtítulos palabra por palabra (con tiempos automáticos; en tu video, usá los de la transcripción).",
    stat: "Número grande que cuenta desde cero.",
    statPrefix: "Texto antes del número (x, +, $...).",
    statSuffix: "Texto después del número (%, k, M...).",
    statLabel: "Explicación debajo del número.",
    handle: "Tu usuario, en el cierre.",
    music: "Si suena la música de fondo.",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: 192,
  timeline: reelTimeline(CUTS),
  palette: "lima-negro",
  sounds: soundsOf(wordPopEntry, glitchCutEntry, captionsEntry, stickerEntry, flashInvertEntry, bigNumberEntry, confettiEntry, pushBarEntry, followCtaEntry),
  tags: ["receta", "short", "reel", "tiktok", "vertical", "subtítulos", "gancho"],
  tips: [
    "Elegila en formato vertical (9:16) para Reels, Shorts y TikTok; en horizontal también se acomoda.",
    "Los primeros 2 segundos deciden si alguien se queda: el gancho tiene que ser corto y concreto.",
    "Con tu grabación real, pasale a `Captions` las palabras con los tiempos de la transcripción.",
  ],
});
