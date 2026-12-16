import { Player } from "@remotion/player";
import { useEffect, useState } from "react";
import { Showcase } from "../../src/showcase/Showcase";
import type { View } from "./App";
import {
  blobUrl,
  CATEGORIES,
  claudePrompt,
  MAX_AUDIO_TAGS,
  PALETTE_IDS,
  PALETTES,
  PRESET_IDS,
  PRESETS,
  renderCommand,
  seconds,
  sourceOf,
  transparentCommand,
  type AnyEntry,
  type PaletteId,
  type PresetId,
} from "./data";

function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="code">
      <div className="code-head">
        <span>{label}</span>
        <button
          onClick={() => {
            void navigator.clipboard.writeText(text).then(() => {
              setDone(true);
              setTimeout(() => setDone(false), 1400);
            });
          }}
        >
          {done ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}

function PropField({
  name,
  value,
  doc,
  onChange,
}: {
  name: string;
  value: unknown;
  doc?: string;
  onChange: (v: unknown) => void;
}) {
  // Local text for JSON props, so typing is not interrupted while the JSON is incomplete.
  const [draft, setDraft] = useState(() => JSON.stringify(value, null, 1));
  const [error, setError] = useState(false);

  let input;
  if (typeof value === "boolean") {
    input = (
      <label className="toggle">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{value ? "Sí" : "No"}</span>
      </label>
    );
  } else if (typeof value === "number") {
    input = (
      <input
        type="number"
        value={value}
        step={Number.isInteger(value) ? 1 : 0.05}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isNaN(n)) onChange(n);
        }}
      />
    );
  } else if (typeof value === "string") {
    input = <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />;
  } else {
    input = (
      <textarea
        className={error ? "bad" : ""}
        value={draft}
        rows={Math.min(8, draft.split("\n").length)}
        onChange={(e) => {
          setDraft(e.target.value);
          try {
            onChange(JSON.parse(e.target.value));
            setError(false);
          } catch {
            setError(true);
          }
        }}
      />
    );
  }
  return (
    <div className="field">
      <div className="field-name">
        <code>{name}</code>
      </div>
      {input}
      {doc && <div className="field-doc">{doc}</div>}
    </div>
  );
}

export function Detail({ entry, view, onClose }: { entry: AnyEntry; view: View; onClose: () => void }) {
  const [preset, setPreset] = useState<PresetId>(view.preset);
  const [palette, setPalette] = useState<PaletteId>(view.palette ?? entry.palette ?? "amarillo-negro");
  const [invert, setInvert] = useState(view.invert);
  const [props, setProps] = useState<Record<string, unknown>>({ ...entry.defaultProps });
  const [transparent, setTransparent] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const p = PRESETS[preset];
  const source = sourceOf(entry.id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const settings = { preset, palette, invert, props };

  return (
    <div className="modal" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={entry.title}>
        <button className="close" onClick={onClose} aria-label="Cerrar">
          ×
        </button>
        <div className="sheet-grid">
          <div className="stage-col">
            <div className={`stage${transparent ? " checker" : ""}`}>
              <Player
                key={`${entry.id}-${preset}`}
                component={Showcase}
                inputProps={{ entryId: entry.id, preset, palette, invert, transparent, props }}
                durationInFrames={entry.durationInFrames}
                compositionWidth={p.width}
                compositionHeight={p.height}
                fps={30}
                autoPlay
                loop
                controls
                initiallyMuted
                numberOfSharedAudioTags={MAX_AUDIO_TAGS}
              acknowledgeRemotionLicense
                style={{ width: "100%", height: "100%" }}
              />
            </div>
            <div className="stage-controls">
              <label className="select">
                <span className="label">Formato</span>
                <select value={preset} onChange={(e) => setPreset(e.target.value as PresetId)}>
                  {PRESET_IDS.map((id) => (
                    <option key={id} value={id}>
                      {PRESETS[id].label} · {PRESETS[id].width}×{PRESETS[id].height} · {PRESETS[id].ratio}
                    </option>
                  ))}
                </select>
              </label>
              <div className="swatches">
                {PALETTE_IDS.map((id) => {
                  const pal = PALETTES[id];
                  const colors = pal.kind === "duo" ? [pal.paper, pal.ink] : [pal.paper, ...pal.accents.slice(0, 3)];
                  return (
                    <button
                      key={id}
                      className={`swatch${palette === id ? " on" : ""}`}
                      onClick={() => setPalette(id)}
                      title={pal.label}
                      aria-label={pal.label}
                    >
                      {colors.map((c, i) => (
                        <span key={i} style={{ background: c }} />
                      ))}
                    </button>
                  );
                })}
              </div>
              <div className="toggles">
                <button className={`chip small${invert ? " on" : ""}`} onClick={() => setInvert(!invert)}>
                  Invertir
                </button>
                <button className={`chip small${transparent ? " on" : ""}`} onClick={() => setTransparent(!transparent)}>
                  Sin fondo
                </button>
                <button
                  className="chip small"
                  onClick={() => {
                    setProps({ ...entry.defaultProps });
                    setResetKey((k) => k + 1);
                  }}
                >
                  Restablecer
                </button>
              </div>
              <p className="hint">El sonido arranca silenciado: activalo con el ícono de volumen del reproductor.</p>
            </div>
          </div>

          <div className="info-col">
            <div className="kicker">
              {CATEGORIES[entry.category].label} · {seconds(entry.durationInFrames)}
              {entry.sounds?.length ? ` · sonido: ${entry.sounds.join(", ")}` : ""}
            </div>
            <h2>{entry.title}</h2>
            <code className="id">{entry.id}</code>
            <p className="desc">{entry.description}</p>

            {Object.keys(entry.defaultProps).length > 0 && (
              <div className="props">
                <h3>Props</h3>
                {Object.entries(props).map(([k, v]) => (
                  <PropField
                    key={`${k}-${resetKey}`}
                    name={k}
                    value={v}
                    doc={entry.propsDoc?.[k]}
                    onChange={(next) => setProps((cur) => ({ ...cur, [k]: next }))}
                  />
                ))}
              </div>
            )}

            {entry.tips?.length ? (
              <div className="tips">
                <h3>Consejos</h3>
                <ul>
                  {entry.tips.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <h3>Usalo</h3>
            <Copy label="Pedíselo a Claude" text={claudePrompt(entry, settings)} />
            <Copy label="Renderizar (MP4)" text={renderCommand(entry, settings)} />
            <Copy label="Sin fondo, para otro editor (ProRes 4444)" text={transparentCommand(entry, settings)} />
            {source && (
              <a className="source" href={blobUrl(source)}>
                Ver el código: {source}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
