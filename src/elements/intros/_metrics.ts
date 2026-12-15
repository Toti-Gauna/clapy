/**
 * Advance widths of the Clapy fonts (in thousandths of an em), read from the woff2 files in
 * public/fonts. They let elements fit and lay out text without measuring the DOM, so the layout
 * is the same on every frame even before the browser has finished loading the fonts.
 * Kerning is ignored (real text is a hair narrower, so fits stay on the safe side).
 */
const CHARSET = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÁÉÍÓÚÜÑáéíóúüñ¿¡·•—–‘’“”…«»°ºª€";

/** Two base-36 digits per character of CHARSET: half the width in thousandths of an em. */
const WIDTHS = {
  display500: "3k476gbpayhecn3i51517c8m3x513w64cn6wbabfbkb0bpa4c5bp4c4e8m8m8m9geccwc1cucoauaidacu4ib0buaggrd9dab2dbbjbgb5c3cnilbkchb05o645o8m6p4tb7b4acb8a17ub2aj43439x43gfanatb4b47da082ahabfk9had9c6445648mcwau4idac3c3d9b7a143atahahan9e42425dgf923s3v7375aw9e9e658b8pc0",
  display700: "3g4i71bxbahzd23u5f5f7g8m4756466ecv78bmbobzb8bxahcebx4k4l8m8m8m9tejdbcaczcvb1aqded14ub7c3amh6didfbbdfbtbqbdc7d0iwc3cub8616e618m6p57bhbbalbia787bbau4f4fac4fgsazb0bcbc7pae8eatapfua0at9n6k4d6k8mdbb14udfc7c7dibha74fb0atataz9r4d4b5hgq9643457s7ubva6a66j8h8zc4",
  display800: "3d4p7fc2biiddd425p5p7j8m4e594d6kd07gbtbtc8bdc2apclc24q4q8m8m8ma1eodlcgd3d0b6avdhd651bcc9aqhgdodhbhdic0bxbjcad8j4cgd2be6a6k6a8m6p5hbobgarbpab8fbhb14n4nam4nh1b7b5bgbg7xao8mb0ayg1acb39u6v4h6v8mdlb651dhcacadoboab4nb5b0b0b79z4l4g5kgw99494b888acjapap6s8k95c7",
  condensed: "39375z7l6fep782z42426a4y3a4c375n6v4m6v6v6v6v6v6v6v6v3d3f4h4c4h6uc06r6o6l6v5q5k6r6y366h6k5jad6x6r6k6v6n6f5i6l6j9w6q675p4f5n4f6l534f6q6z6u6x6s3w70713e3o6u3gaj6y6x6z6x4u6m496y6f9o6e6f5d4q304q6v6r5q366r6l6l6x6q6s3a6x6y6y6y6v36394w7u4c3a386g6g9u81815f5j5g7b",
  ui400: "3x406h8t8xdn8y4653536z97406e40508s5o8h8l8z898m7v8m8m404797979774df9l93a5a18d87adac3r7y9c7vckahan8wan8y8x8zac9ldp9h9g8r5350536k6c4i7t8i7y8i84558j883d3d7n3dc6888c8i8i587c4k887tbd7l7t7o5x4n5x979l8d3ranacacah7t843d8c8888887440407udw6y3n3n6464c084846c6p6b9a",
  ui600: "3i4h7a8y91dy984j57577i9d4g6h4g5a965w8o8u998i8w808w8w4g4l9d9d9d7kdwa496a9a18f86afad3v829s7vctakap8zar929196a8a4e6a09x92575a576p6j4w7z8o848o885f8p8i3n3n7x3nci8i8h8o8o5j7n4x8i86bo7x867v6c506c9da48f3vapa8a8ak7z883n8h8i8i8i7k4h4g70dw6y4343726zda8t8t6d6s6e9g",
  ui800: "324z859496eb9i4x5b5b849j4x6k4x5k9m658v959k8t978698974x509j9j9j82eeap99aca28h85agaf3z87a97vd4anar92av97969fa4apeqalag9g5b5k5b6v6q5b868v8a8v8d5p8w8u3y3y893ycw8u8m8v8v5u7z5b8u8kc0898l836r5e6r9jap8h3zara4a4an868d3y8m8u8u8u824z4x63dw6y4m4m837xep9m9m6f6v6i9m",
  mono400: "8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c",
  mono700: "8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c",
} as const;

/** Vertical metrics in thousandths of an em: cap height, x-height, ascender and descender. */
export const VMETRICS = {
  display500: { cap: 750, x: 569, asc: 995, desc: 245 },
  display700: { cap: 750, x: 571, asc: 995, desc: 245 },
  display800: { cap: 750, x: 573, asc: 995, desc: 245 },
  condensed: { cap: 859, x: 732, asc: 1176, desc: 329 },
  ui400: { cap: 728, x: 546, asc: 969, desc: 241 },
  ui600: { cap: 728, x: 546, asc: 969, desc: 241 },
  ui800: { cap: 728, x: 546, asc: 969, desc: 241 },
  mono400: { cap: 730, x: 550, asc: 1020, desc: 300 },
  mono700: { cap: 730, x: 550, asc: 1020, desc: 300 },
} as const;

export type FontKey = keyof typeof WIDTHS;

const TABLE = new Map<FontKey, Map<string, number>>();

function table(key: FontKey): Map<string, number> {
  let t = TABLE.get(key);
  if (!t) {
    t = new Map();
    const s = WIDTHS[key];
    const chars = [...CHARSET];
    chars.forEach((c, i) => t!.set(c, (parseInt(s.slice(i * 2, i * 2 + 2), 36) * 2) / 1000));
    TABLE.set(key, t);
  }
  return t;
}

/** Width in em of one character (unknown characters count as an "n"). */
export function charWidth(key: FontKey, ch: string): number {
  const t = table(key);
  return t.get(ch) ?? t.get(ch.normalize("NFD")[0]) ?? t.get("n")!;
}

/**
 * Width in px of `text` set in `key` at `fontSize` px, with CSS letter-spacing in em
 * (applied after every character, like the browser does).
 */
export function textWidth(text: string, key: FontKey, fontSize: number, letterSpacing = 0): number {
  let w = 0;
  let n = 0;
  for (const ch of text) {
    w += charWidth(key, ch);
    n++;
  }
  return (w + n * letterSpacing) * fontSize;
}

/** Largest font size (px, up to `max`) at which `text` fits in `width` px. */
export function fitSize(text: string, key: FontKey, width: number, max: number, letterSpacing = 0): number {
  const at1 = textWidth(text, key, 1, letterSpacing);
  if (at1 <= 0) return max;
  return Math.min(max, width / at1);
}
