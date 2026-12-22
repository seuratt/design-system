import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contrast } from "../src/color";

const css = readFileSync(new URL("../src/tokens.css", import.meta.url), "utf8");
const block = (selector: string) => {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`Missing block: ${selector}`);
  return Object.fromEntries([...css.slice(start, css.indexOf("}", start)).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
};
const themes = ["soji", "triimz", "torqo"].flatMap((s) => {
  const light = block(`[data-system="${s}"]`);
  return [[`${s} light`, light], [`${s} dark`, { ...light, ...block(`[data-system="${s}"][data-theme="dark"]`) }]] as [string, Record<string, string>][];
});

// WCAG 2.1 AA: 4.5:1 for text, 3:1 for control borders, focus and graphics.
const text: [string, string][] = [
  ...["bg", "surface", "surface-2", "raised", "frame"].flatMap((b) => ["fg", "fg-2", "fg-3"].map((f) => [f, b] as [string, string])),
  ["accent-text", "surface"], ["accent-text", "bg"], ["accent-text", "accent-soft"], ["fg-2", "accent-soft"], ["fg", "surface-3"],
  ["on-action", "action"], ["on-action", "action-hover"], ["on-action", "action-press"], ["on-danger", "danger-action"],
  ["ok", "ok-soft"], ["ok", "surface"], ["warn", "warn-soft"], ["danger", "danger-soft"], ["danger", "surface"], ["on-toast", "toast"], ["toast-action", "toast"],
];
const graphics: [string, string][] = [["border-control", "surface"], ["border-control", "bg"], ["accent", "surface"], ["accent", "bg"]];

describe.each(themes)("%s", (name, t) => {
  const staff = name.startsWith("triimz") ? Array.from({ length: 8 }, (_, i) => i + 1) : [];
  const info: [string, string][] = t.info ? [["info", "info-soft"]] : [];
  test.each([...text, ...info, ...staff.flatMap((n) => [["fg", `staff-${n}-soft`], ["fg-2", `staff-${n}-soft`]] as [string, string][])])("text %s on %s", (f, b) => expect(contrast(t[f], t[b])).toBeGreaterThanOrEqual(4.5));
  test.each([...graphics, ...staff.map((n) => [`staff-${n}`, "surface"] as [string, string])])("graphic %s on %s", (f, b) => expect(contrast(t[f], t[b])).toBeGreaterThanOrEqual(3));
});
