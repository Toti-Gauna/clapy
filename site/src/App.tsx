import { Player } from "@remotion/player";
import { useEffect, useMemo, useState } from "react";
import { Showcase } from "../../src/showcase/Showcase";
import { Detail } from "./Detail";
import {
  ALL_ENTRIES,
  CATEGORIES,
  CATEGORY_USED,
  FORMAT_CHOICES,
  MAX_AUDIO_TAGS,
  PALETTE_IDS,
  PALETTES,
  PRESETS,
  REPO,
  SFX_NAMES,
  seconds,
  thumbOf,
  type AnyEntry,
  type Category,
  type PaletteId,
  type PresetId,
} from "./data";

export type View = { preset: PresetId; palette: PaletteId | null; invert: boolean };

function useHashId(): [string | null, (id: string | null) => void] {
  const read = () => {
    const id = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
    return ALL_ENTRIES.some((e) => e.id === id) ? id : null;
  };
  const [id, setId] = useState<string | null>(read);
  useEffect(() => {
    const onHash = () => setId(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const set = (next: string | null) => {
    if (next) window.location.hash = `/${next}`;
    else history.replaceState(null, "", window.location.pathname + window.location.search);
    setId(next);
  };
  return [id, set];
}

function Card({ entry, view, onOpen }: { entry: AnyEntry; view: View; onOpen: () => void }) {
  const [hover, setHover] = useState(false);
  const thumb = thumbOf(entry.id);
  const preset = PRESETS[view.preset];
  return (
    <button
      className="card"
      onClick={onOpen}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="card-media">
        {thumb ? <img src={thumb} alt="" loading="lazy" /> : <div className="card-empty">{entry.title}</div>}
        {hover && (
          <div className="card-live">
            <Player
              component={Showcase}
              inputProps={{
                entryId: entry.id,
                preset: view.preset,
                palette: view.palette ?? entry.palette ?? "amarillo-negro",
                invert: view.invert,
                transparent: false,
                props: {},
              }}
              durationInFrames={entry.durationInFrames}
              compositionWidth={preset.width}
              compositionHeight={preset.height}
              fps={30}
              autoPlay
              loop
              initiallyMuted
              controls={false}
              clickToPlay={false}
              numberOfSharedAudioTags={MAX_AUDIO_TAGS}
              acknowledgeRemotionLicense
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        )}
      </div>
      <div className="card-body">
        <div className="card-title">{entry.title}</div>
        <div className="card-meta">
          <code>{entry.id}</code>
          <span>{seconds(entry.durationInFrames)}</span>
        </div>
      </div>
    </button>
  );
}

function Swatch({ id, active, onClick }: { id: PaletteId; active: boolean; onClick: () => void }) {
  const p = PALETTES[id];
  const colors = p.kind === "duo" ? [p.paper, p.ink] : [p.paper, ...p.accents.slice(0, 3)];
  return (
    <button className={`swatch${active ? " on" : ""}`} onClick={onClick} title={p.label} aria-label={p.label}>
      {colors.map((c, i) => (
        <span key={i} style={{ background: c }} />
      ))}
    </button>
  );
}

export function App() {
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>({ preset: "yt-1080p", palette: null, invert: false });
  const [openId, setOpenId] = useHashId();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ENTRIES.filter((e) => {
      if (category !== "all" && e.category !== category) return false;
      if (!q) return true;
      return [e.id, e.title, e.description, ...(e.tags ?? [])].join(" ").toLowerCase().includes(q);
    });
  }, [category, query]);

  const open = openId ? ALL_ENTRIES.find((e) => e.id === openId) ?? null : null;

  return (
    <div className="page">
      <header className="hero">
        <div className="brand">
          <span className="logo">Clapy</span>
          <span className="pill">docs</span>
        </div>
        <h1>Efectos premium para hacer videos con Claude.</h1>
        <p className="lead">
          Intros, transiciones, tipografía cinética, efectos y looks, overlays, marcos, fondos, motion
          graphics, cierres y recetas de videos completos, hechos con Remotion. Cada uno se adapta a <b>todas las resoluciones</b> y a{" "}
          <b>todas las paletas</b>, y trae su sonido. Pasá el mouse para verlos en movimiento y abrí cualquiera
          para cambiarle el formato, los colores y los textos.
        </p>
        <div className="stats">
          <span>
            <b>{ALL_ENTRIES.length}</b> elementos
          </span>
          <span>
            <b>12</b> formatos
          </span>
          <span>
            <b>{PALETTE_IDS.length}</b> paletas
          </span>
          <span>
            <b>{SFX_NAMES.length}</b> sonidos
          </span>
        </div>
        <div className="links">
          <a className="btn primary" href={REPO}>
            Ver en GitHub
          </a>
          <a className="btn" href={`${REPO}/blob/main/docs/trabajar-con-claude.md`}>
            Cómo hacer videos con Claude
          </a>
          <a className="btn" href={`${REPO}/blob/main/docs/empezar.md`}>
            Empezar
          </a>
        </div>
      </header>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Buscar: glitch, subtítulos, celular…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips">
          <button className={`chip${category === "all" ? " on" : ""}`} onClick={() => setCategory("all")}>
            Todo
          </button>
          {CATEGORY_USED.map((c) => (
            <button key={c} className={`chip${category === c ? " on" : ""}`} onClick={() => setCategory(c)}>
              {CATEGORIES[c].label}
            </button>
          ))}
        </div>
        <div className="row">
          <div className="group">
            <span className="label">Formato</span>
            {FORMAT_CHOICES.map((f) => (
              <button
                key={f.id}
                className={`chip small${view.preset === f.id ? " on" : ""}`}
                onClick={() => setView({ ...view, preset: f.id })}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="group">
            <span className="label">Paleta</span>
            <button className={`chip small${view.palette === null ? " on" : ""}`} onClick={() => setView({ ...view, palette: null })}>
              La de cada uno
            </button>
            {PALETTE_IDS.map((id) => (
              <Swatch key={id} id={id} active={view.palette === id} onClick={() => setView({ ...view, palette: id })} />
            ))}
            <button className={`chip small${view.invert ? " on" : ""}`} onClick={() => setView({ ...view, invert: !view.invert })}>
              Invertir
            </button>
          </div>
        </div>
      </div>

      {(category === "all" ? CATEGORY_USED : [category]).map((c) => {
        const items = list.filter((e) => e.category === c);
        if (items.length === 0) return null;
        return (
          <section key={c} className="section">
            <div className="section-head">
              <h2>{CATEGORIES[c].label}</h2>
              <p>{CATEGORIES[c].description}</p>
            </div>
            <div className="grid">
              {items.map((e) => (
                <Card key={e.id} entry={e} view={view} onOpen={() => setOpenId(e.id)} />
              ))}
            </div>
          </section>
        );
      })}
      {list.length === 0 && <p className="empty">No hay elementos que coincidan con «{query}».</p>}

      <footer className="footer">
        <p>
          Clapy está hecho con <a href="https://www.remotion.dev">Remotion</a>. Remotion tiene su propia licencia: es
          gratis para personas y empresas chicas, y las empresas más grandes necesitan una licencia de empresa (ver{" "}
          <a href="https://www.remotion.dev/license">remotion.dev/license</a>). Las tipografías son SIL Open Font
          License y los sonidos están sintetizados por código.
        </p>
      </footer>

      {open && <Detail key={open.id} entry={open} view={view} onClose={() => setOpenId(null)} />}
    </div>
  );
}
