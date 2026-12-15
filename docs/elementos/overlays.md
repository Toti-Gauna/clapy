<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Overlays

Lo que va encima del video: lower thirds, avisos, tarjetas, señaladores y barras.

[← Catálogo](README.md) · 1 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Etiqueta](#ov-tag) | `ov-tag` | 3 s | pop |

---

<a id="ov-tag"></a>

### Etiqueta

`ov-tag` · 3 s · paleta de muestra `amarillo-negro` · sonido: pop

![Etiqueta en 16:9, 9:16 y 1:1](../previews/ov-tag.jpg)

Una píldora corta (EN VIVO, NUEVO, DEMO) que entra desde el costado y se va sola. Es el elemento de referencia de cómo se arma un elemento de Clapy.

![Secuencia de Etiqueta](../previews/ov-tag.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"En vivo"` | Texto de la etiqueta (corto, se muestra en mayúsculas). |
| `position` | `"top-left"` | Esquina: top-left, top-right, bottom-left o bottom-right. Siempre dentro del área segura. |
| `hold` | `60` | Cuadros que queda quieta antes de irse. |
| `sound` | `true` | Si suena un «pop» al entrar. |

**Código:** [`src/elements/overlays/Tag.tsx`](../../src/elements/overlays/Tag.tsx) · exporta `Tag`, `tagEntry`

```bash
npx remotion render src/index.ts ov-tag out/ov-tag.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"text":"En vivo"}}'
```

> **Pedíselo a Claude:** Sumá **Etiqueta** (`ov-tag`) de Clapy en el segundo 5, con `text` = "En vivo". Formato vertical 1080 y paleta `amarillo-negro`.

---
