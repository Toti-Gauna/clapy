import { AbsoluteFill, Html5Audio } from "remotion";
import { defineEntry } from "../../registry/types";
import { Audiogram, audiogramEntry } from "../audio/Audiogram";
import { resolveAudio } from "../audio/_shared";
import { KineticType, kineticTypeEntry } from "../intros/KineticType";
import { FollowCta, followCtaEntry } from "../outros/FollowCta";
import { Quote, quoteEntry } from "../text/Quote";
import { circleIrisEntry } from "../transitions/CircleIris";
import { inkBlobEntry } from "../transitions/InkBlob";
import { stripesEntry } from "../transitions/Stripes";
import { Flip, Paper, Reel, reelLength, reelTimeline, soundsOf, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type PodcastProps = {
  /** Audio of the episode clip: a file inside public/ or a URL. Empty: the demo beat. */
  src: string;
  show: string;
  episode: string;
  title: string;
  speaker: string;
  role: string;
  quote: string;
  handle: string;
  sound: boolean;
};

const CUTS: Cut[] = [
  { d: 120, next: TR.iris },
  { d: 240, next: TR.stripes },
  { d: 150, next: TR.ink },
  { d: 135 },
];

/**
 * A podcast clip: kinetic type with the show, the audiogram with the episode audio, a quote of
 * the guest and a follow call to action.
 */
export function Podcast({ src, show, episode, title, speaker, role, quote, handle, sound }: PodcastProps) {
  return (
    <AbsoluteFill>
      <Reel
        cuts={CUTS}
        sound={sound}
        scenes={[
          <Paper key="intro">
            <KineticType phrases={[show, episode, "¡Arrancamos!"]} sound={sound} />
          </Paper>,
          <Paper key="audiogram">
            <Audiogram src={src} kicker={`${show} · ${episode}`} title={title} speaker={speaker} role={role} initials="" />
            {sound && <Html5Audio src={resolveAudio(src)} />}
          </Paper>,
          <Flip key="quote">
            <Paper>
              <Quote quote={quote} author={speaker} role={role} sound={sound} />
            </Paper>
          </Flip>,
          <Paper key="follow">
            <FollowCta title="Suscribite" handle={handle} sound={sound} />
          </Paper>,
        ]}
      />
    </AbsoluteFill>
  );
}

export const podcastEntry = defineEntry<PodcastProps>({
  id: "recipe-podcast",
  category: "recipes",
  title: "Clip de podcast",
  description:
    "Un clip de podcast para redes: tipografía cinética con el programa, el audiograma con el audio del episodio, una cita del invitado y el llamado a suscribirse.",
  component: Podcast,
  defaultProps: {
    src: "",
    show: "Hecho a mano",
    episode: "Episodio 12",
    title: "Cómo se arma un video en una tarde",
    speaker: "Martina Sol",
    role: "Directora creativa",
    quote: "Lo simple, bien hecho, siempre se ve caro.",
    handle: "@hechoamano",
    sound: true,
  },
  propsDoc: {
    src: "Audio del fragmento: un archivo dentro de public/ (media/episodio.mp3) o una URL. Vacío: el ritmo de prueba.",
    show: "Nombre del programa.",
    episode: "Número o nombre del episodio.",
    title: "Título del episodio, en el audiograma.",
    speaker: "Quién habla: en el audiograma y firmando la cita.",
    role: "Rol de quien habla.",
    quote: "Frase destacada del episodio.",
    handle: "Usuario del programa, en el cierre.",
    sound: "Si suenan el audio del episodio y los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: 200,
  timeline: reelTimeline(CUTS),
  palette: "crema-tinta",
  sounds: soundsOf(kineticTypeEntry, circleIrisEntry, audiogramEntry, stripesEntry, quoteEntry, inkBlobEntry, followCtaEntry),
  tags: ["receta", "podcast", "audiograma", "cita", "audio", "redes"],
  tips: [
    "Cortá el fragmento del episodio con ffmpeg (`-ss` y `-t`) y pasalo en `src`; la escena del audiograma dura 8 segundos.",
    "La paleta crema y tinta le da un aire editorial; probá también naranja y tinta.",
    "En vertical, el audiograma apila la foto, el título y las ondas.",
  ],
});
