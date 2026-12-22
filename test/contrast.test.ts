import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(new URL("../src/tokens.css", import.meta.url), "utf8");
const token = (name: string) => {
  const hex = css.match(new RegExp(`--ds-${name}: (#[0-9a-f]{6})`))?.[1];
  if (!hex) throw new Error(`Missing token: ${name}`);
  return hex;
};
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// WCAG 2.1 AA: 4.5:1 for text, 3:1 for control borders and focus.
test.each([
  ["ink", "surface", 4.5],
  ["ink", "tint", 4.5],
  ["subtle", "surface", 4.5],
  ["subtle", "tint", 4.5],
  ["accent", "surface", 4.5],
  ["danger", "surface", 4.5],
  ["line", "surface", 3],
  ["focus", "surface", 3],
])("%s on %s reaches %s:1", (fg, bg, min) => {
  expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
});
