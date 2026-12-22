import { useLayoutEffect, useRef, useState } from "react";
import { contrast } from "../color";
import { Button } from "../ui";
import type { System, Theme } from "./App";

const PAIRS = [["fg", "bg", "Text on page"], ["fg-2", "surface", "Secondary text"], ["fg-3", "surface-2", "Captions"], ["accent-text", "surface", "Links"], ["on-action", "action", "Main button"], ["ok", "ok-soft", "Success"], ["warn", "warn-soft", "Warning"], ["danger", "danger-soft", "Error"], ["border-control", "surface", "Field border"], ["accent", "bg", "Focus ring"]] as const;
const NON_TEXT = ["border-control", "accent"];
const TYPE = [["title", "Page title", "22 / 28"], ["heading", "Section heading", "16 / 22"], ["label", "Buttons and row titles", "14 / 20"], ["body", "Reading text for descriptions and answers", "14 / 21"], ["meta", "Second line of a row", "13 / 18"], ["caption", "Smallest text allowed", "12 / 16"]];

export function Foundations({ system, theme }: { system: System; theme: Theme }) {
  const ref = useRef<HTMLElement>(null);
  const [colours, setColours] = useState<Record<string, string>>({});
  const [run, setRun] = useState(0);
  useLayoutEffect(() => { const css = getComputedStyle(document.documentElement); setColours(Object.fromEntries(PAIRS.flatMap(([a, b]) => [a, b]).map((n) => [n, css.getPropertyValue(`--${n}`).trim()]))); }, [system, theme]);
  return (
    <section className="site-section" ref={ref}><h2>Foundations</h2>
      <h3>Colour</h3><p className="site-lead">Contrast is measured on this page from the live tokens. Text needs 4.5 and controls need 3.</p>
      <div className="site-table"><table className="num"><thead><tr><th>Use</th><th>Colours</th><th>Sample</th><th>Contrast</th></tr></thead><tbody>
        {PAIRS.map(([a, b, use]) => { const ok = colours[a] && colours[b]; return <tr key={use}><td>{use}</td><td className="site-codes"><code>--{a}</code> <code>--{b}</code></td><td>{NON_TEXT.includes(a) ? <span className="swatch" style={{ background: `var(--${b})`, boxShadow: `inset 0 0 0 2px var(--${a})` }} /> : <span className="swatch" style={{ background: `var(--${b})`, color: `var(--${a})` }}>Aa</span>}</td><td>{ok ? contrast(colours[a], colours[b]).toFixed(1) : ""}</td></tr>; })}
      </tbody></table></div>
      <h3>Type</h3><ul className="site-type">{TYPE.map(([c, t, size]) => <li key={c}><span className={c}>{t}</span><span className="meta num">{size}</span></li>)}</ul>
      <h3>Motion</h3><p className="site-lead">Short, and it always follows something the person did. With reduced motion on, things appear in place.</p>
      <ul className="site-motion" key={run}>{[["quick", "Hover and press"], ["base", "Selection"], ["slow", "Panels and messages"]].map(([n, use]) => <li key={n}><span className="label">{use}</span><code>--{n}</code><i><b style={{ animationDuration: `calc(var(--${n}) * 3)` }} /></i></li>)}</ul>
      <Button size="sm" onClick={() => setRun(run + 1)}>Play at a third of the speed</Button>
    </section>
  );
}
