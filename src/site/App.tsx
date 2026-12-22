import { useEffect, useLayoutEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Soji } from "../soji/Soji";
import { Triimz } from "../triimz/Triimz";
import { Torqo } from "../torqo/Torqo";
import { IconButton, Segmented } from "../ui";
import { Foundations } from "./Foundations";
import { Gallery } from "./Gallery";

export type System = "soji" | "triimz" | "torqo";
export type Theme = "light" | "dark";
const SYSTEMS = {
  soji: { name: "SOJI", theme: "dark", title: "SOJI App", text: "A job search app where AI suggests and the person decides. Try preparing an application: it says the cost first, shows each step and asks about every change.", rules: [["One main action per screen", "Indigo marks it, along with the active item and links."], ["Undo before confirm", "Saving and moving happen at once. Only losses you can’t undo ask first."], ["Two frames, never nested", "Lists hold rows and panels hold reading. There are no cards inside cards."], ["AI never invents", "When the CV doesn’t show something, the interface asks."]] },
  triimz: { name: "Triimz", theme: "light", title: "Triimz", text: "Bookings for barbershops. Open a booking, mark it as missed and its time is free again. Then switch to Brand and try a colour that’s hard to read.", rules: [["Neutral actions", "Buttons are black or white, so the barbers’ colours can carry the agenda."], ["A barber’s colour is never text", "It fills, outlines and marks. Names stay in the main text colour."], ["Status has a shape", "To confirm is striped and outlined, missed is crossed out. Colour comes second."], ["Shops choose, contrast decides", "Any brand colour works because the theme corrects the text."]] },
  torqo: { name: "Torqo", theme: "light", title: "Torqo back office", text: "Where a car stand decides what to buy and who to answer. Move the sliders to see the most it can pay for a car, then look at leads and stock.", rules: [["Grey carries the interface", "Colour only appears when something has a status."], ["The answer comes first", "The verdict is a sentence. The sums are right below it."], ["Every number can be traced", "The breakdown adds up to the figure above."], ["Dragging is optional", "Each lead also has a menu, so the board works with a keyboard."]] },
} as const;
const fromHash = (): System => { const h = location.hash.slice(2); return h in SYSTEMS ? (h as System) : "soji"; };

export function App() {
  const [system, setSystem] = useState<System>(fromHash);
  const [picked, setPicked] = useState<Theme | null>(null);
  const s = SYSTEMS[system];
  const theme: Theme = picked ?? s.theme;

  useLayoutEffect(() => { document.documentElement.dataset.system = system; document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; }, [system, theme]);
  useEffect(() => { const on = () => setSystem(fromHash()); addEventListener("hashchange", on); return () => removeEventListener("hashchange", on); }, []);

  return (
    <>
      <header className="site-bar">
        <a href="https://pedroserra.tech/en/" className="label">Pedro Serra</a>
        <Segmented label="Design system" value={system} onChange={(v) => { location.hash = `/${v}`; }} options={(Object.keys(SYSTEMS) as System[]).map((k) => ({ value: k, label: SYSTEMS[k].name }))} />
        <IconButton label={theme === "dark" ? "Use light theme" : "Use dark theme"} onClick={() => setPicked(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun /> : <Moon />}</IconButton>
      </header>
      <main key={system}>
        <div className="site-intro"><h1>{s.title}</h1><p>{s.text}</p></div>
        <div className="screen" role="region" aria-label={`${s.title} example`}>{system === "soji" ? <Soji initialJob={matchMedia("(min-width: 900px)").matches ? "lumen" : undefined} /> : system === "triimz" ? <Triimz theme={theme} /> : <Torqo />}</div>
        <p className="meta site-note">Made-up people, companies and prices.</p>
        <section className="site-section"><h2>Rules</h2><dl className="site-rules">{s.rules.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></section>
        <Gallery system={system} />
        <Foundations system={system} theme={theme} />
      </main>
      <footer className="site-foot meta">
        <p>The products are private. I rewrote these versions from scratch to follow the same look and rules, with a few colours adjusted for contrast. In the products each system is its own library. Here they share one set of components.</p>
        <p><a href="./storybook/">Storybook</a><a href="https://github.com/seuratt/design-system">Code</a><a href="https://pedroserra.tech/en/">Portfolio</a></p>
      </footer>
    </>
  );
}
