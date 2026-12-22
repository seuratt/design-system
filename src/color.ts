/** WCAG 2.1 contrast for #rrggbb pairs. */
const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Mixes two colours: 0 keeps `a`, 1 gives `b`. */
export const mix = (a: string, b: string, amount: number) =>
  "#" +
  [1, 3, 5]
    .map((i) => {
      const [x, y] = [a, b].map((c) => parseInt(c.slice(i, i + 2), 16));
      return Math.round(x + (y - x) * amount).toString(16).padStart(2, "0");
    })
    .join("");
