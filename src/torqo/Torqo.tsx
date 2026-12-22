import { useState, type CSSProperties } from "react";
import { ArrowDown, ArrowUp, Calculator, CarFront, MessagesSquare, Search } from "lucide-react";
import { Avatar, Chip, EmptyState, Button, Panel, SelectField, Stats, TextField, ToastArea, useToast, type Tone } from "../ui";
import { analyse, euro, MARKET, quantile, type Deal } from "./logic";
import "./torqo.css";

type View = "analysis" | "leads" | "stock";
const VIEWS = [["analysis", "Purchase analysis", Calculator], ["leads", "Leads", MessagesSquare], ["stock", "Stock", CarFront]] as const;

export function Torqo({ initialView = "analysis" }: { initialView?: View }) {
  const [view, setView] = useState<View>(initialView);
  return (
    <ToastArea className="tq-wrap">
      <div className="tq">
        <nav className="tq-side" aria-label="Torqo">
          <p className="tq-brand"><span aria-hidden><CarFront size={16} /></span><b>Torqo</b></p>
          {VIEWS.map(([id, label, Icon]) => <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => setView(id)}><Icon size={16} aria-hidden />{label}</button>)}
          <p className="tq-user"><Avatar name="Ana Costa" /><span><b>Ana Costa</b><small>Admin</small></span></p>
        </nav>
        <div className="tq-page">{view === "analysis" ? <Analysis /> : view === "leads" ? <Leads /> : <Stock />}</div>
      </div>
    </ToastArea>
  );
}

const VERDICT: Record<string, { tone: Tone; label: string }> = { buy: { tone: "ok", label: "Worth buying" }, negotiate: { tone: "warn", label: "Negotiate" }, pass: { tone: "danger", label: "Doesn’t pay" } };
const FIELDS: { key: keyof Deal; label: string; min: number; max: number; step: number; unit: "€" | "%" }[] = [
  { key: "asking", label: "Asking price", min: 5000, max: 13000, step: 100, unit: "€" },
  { key: "repairs", label: "Repairs", min: 0, max: 4000, step: 50, unit: "€" },
  { key: "discount", label: "Usual discount at sale", min: 0, max: 15, step: 1, unit: "%" },
  { key: "margin", label: "Profit you want", min: 0, max: 4000, step: 50, unit: "€" },
];

function Analysis() {
  const [deal, setDeal] = useState<Deal>({ asking: 8000, repairs: 1000, discount: 5, margin: 1200 });
  const r = analyse(deal);
  const verdict = VERDICT[r.verdict];
  const gap = deal.asking - r.max;
  const lo = 4000, hi = 14500;
  const x = (n: number) => `${Math.min(100, Math.max(0, ((n - lo) / (hi - lo)) * 100))}%`;
  return (
    <>
      <header className="tq-head"><div><h2 className="title">Mazda MX-5, 2001</h2><p className="meta">{MARKET.length} similar cars on sale</p></div></header>
      <Panel className="tq-verdict"><Chip tone={verdict.tone}>{verdict.label}</Chip><p role="status">{gap <= 0 ? <>They ask {euro(deal.asking)}. You can pay up to <b>{euro(r.max)}</b> and still make your profit.</> : <>They ask {euro(deal.asking)} and the most that pays is <b>{euro(r.max)}</b>. You need {euro(gap)} off.</>}</p></Panel>
      <Stats items={[{ label: "Market median", value: euro(r.median) }, { label: "Most you can pay", value: euro(r.max) }, { label: "Profit at asking price", value: euro(r.profit) }]} />
      <div className="tq-cols">
        <Panel>
          <h3 className="heading">Your numbers</h3>
          <div className="tq-sliders">{FIELDS.map((f) => { const v = deal[f.key]; const text = f.unit === "€" ? euro(v) : `${v}%`; return <label key={f.key}><span className="label">{f.label}<output className="num">{text}</output></span><input type="range" min={f.min} max={f.max} step={f.step} value={v} aria-valuetext={text} style={{ "--p": `${((v - f.min) / (f.max - f.min)) * 100}%` } as CSSProperties} onChange={(e) => setDeal({ ...deal, [f.key]: Number(e.target.value) })} /></label>; })}</div>
        </Panel>
        <Panel>
          <h3 className="heading">How we get to {euro(r.max)}</h3>
          <dl className="tq-sum num">
            <div><dt>Market median</dt><dd>{euro(r.median)}</dd></div><div><dt>Usual discount</dt><dd>{euro(r.sale - r.median)}</dd></div>
            <div><dt>Repairs</dt><dd>{euro(-deal.repairs)}</dd></div><div><dt>Your profit</dt><dd>{euro(-deal.margin)}</dd></div><div><dt>VAT on the difference</dt><dd>{euro(-r.vat)}</dd></div>
            <div><dt>Most you can pay</dt><dd>{euro(r.max)}</dd></div>
          </dl>
        </Panel>
      </div>
      <Panel>
        <h3 className="heading">Where the price sits</h3>
        <div className="tq-range" aria-hidden><span className="tq-band" style={{ left: x(quantile(MARKET, .25)), right: `calc(100% - ${x(quantile(MARKET, .75))})` }} />{MARKET.map((m, i) => <i key={i} style={{ left: x(m) }} />)}<b className="is-max" style={{ left: x(r.max) }} /><b className="is-ask" style={{ left: x(deal.asking) }} /></div>
        <ul className="tq-legend meta num"><li className="k-max">Most you can pay {euro(r.max)}</li><li className="k-ask">Asking {euro(deal.asking)}</li><li className="k-band">Middle half of the market {euro(quantile(MARKET, .25))} to {euro(quantile(MARKET, .75))}</li></ul>
      </Panel>
    </>
  );
}

const STAGES = ["New", "Contacted", "Test drive", "Negotiation", "Sold"] as const;
type Stage = (typeof STAGES)[number];
type Lead = { id: number; name: string; car: string; stage: Stage; note: string; urgent?: boolean };
const LEADS: Lead[] = [
  { id: 1, name: "Marta Leal", car: "Audi A3, 2019", stage: "New", note: "Waiting 2 h", urgent: true }, { id: 2, name: "Joel Pires", car: "Toyota Yaris, 2020", stage: "New", note: "Asked about finance" },
  { id: 3, name: "Rita Amaro", car: "BMW X1, 2018", stage: "Contacted", note: "Call back on Monday" }, { id: 4, name: "Paulo Serpa", car: "Opel Corsa, 2021", stage: "Test drive", note: "Saturday, 11:00" },
  { id: 5, name: "Inês Vale", car: "VW Golf, 2019", stage: "Negotiation", note: "Offered €15,200" }, { id: 6, name: "Tomé Luz", car: "Audi Q3, 2017", stage: "Sold", note: "Delivery on Tuesday" },
];

function Leads() {
  const toast = useToast();
  const [leads, setLeads] = useState(LEADS);
  const [over, setOver] = useState<Stage | null>(null);
  const move = (id: number, stage: Stage) => {
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.stage === stage) return;
    const put = (s: Stage) => setLeads((all) => all.map((l) => (l.id === id ? { ...l, stage: s } : l)));
    put(stage);
    toast(`${lead.name} moved to ${stage}`, () => put(lead.stage));
  };
  return (
    <>
      <header className="tq-head"><div><h2 className="title">Leads</h2><p className="meta">Drag a card, or change its stage from the menu</p></div></header>
      <div className="tq-board" tabIndex={0} role="group" aria-label="Leads by stage">
        {STAGES.map((stage) => { const items = leads.filter((l) => l.stage === stage); return (
          <section key={stage} aria-label={`${stage}, ${items.length}`} data-over={over === stage || undefined} onDragOver={(e) => { e.preventDefault(); setOver(stage); }} onDragLeave={() => setOver(null)} onDrop={(e) => { setOver(null); move(Number(e.dataTransfer.getData("text/plain")), stage); }}>
            <h3 className="label">{stage}<span className="num">{items.length}</span></h3>
            {items.map((l) => <article key={l.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(l.id))}><p className="label">{l.name}</p><p className="meta">{l.car}</p>{l.urgent ? <Chip tone="danger">{l.note}</Chip> : <p className="caption">{l.note}</p>}<SelectField label={`Stage of ${l.name}`} hideLabel value={l.stage} onChange={(e) => move(l.id, e.target.value as Stage)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</SelectField></article>)}
            {!items.length && <p className="caption tq-none">No leads here</p>}
          </section>); })}
      </div>
    </>
  );
}

const CARS = [
  { name: "Audi A3", year: 2019, km: 84000, price: 17900, days: 12, state: "In stock" }, { name: "BMW X1", year: 2018, km: 112000, price: 19400, days: 63, state: "In stock" }, { name: "Opel Corsa", year: 2021, km: 38000, price: 12900, days: 28, state: "Reserved" },
  { name: "Toyota Yaris", year: 2020, km: 51000, price: 14600, days: 7, state: "In stock" }, { name: "VW Golf", year: 2019, km: 97000, price: 15800, days: 41, state: "Reserved" }, { name: "Audi Q3", year: 2017, km: 128000, price: 18200, days: 90, state: "Sold" },
];
const STATE_TONE: Record<string, Tone> = { "In stock": "ok", Reserved: "warn", Sold: "info" };
const COLS = [["name", "Car"], ["year", "Year"], ["km", "Mileage"], ["price", "Price"], ["days", "Days"]] as const;
type Key = (typeof COLS)[number][0];

function Stock() {
  const [query, setQuery] = useState("");
  const [state, setState] = useState("All");
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "days", dir: -1 });
  const cars = CARS.filter((c) => (state === "All" || c.state === state) && c.name.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : 1) * sort.dir);
  return (
    <>
      <header className="tq-head"><div><h2 className="title">Stock</h2><p className="meta num" role="status">{cars.length} {cars.length === 1 ? "car" : "cars"}</p></div></header>
      <div className="tq-filters"><TextField label="Search cars" hideLabel icon={<Search size={16} aria-hidden />} placeholder="Make or model" value={query} onChange={(e) => setQuery(e.target.value)} /><SelectField label="Status" hideLabel value={state} onChange={(e) => setState(e.target.value)}><option value="All">All statuses</option>{Object.keys(STATE_TONE).map((s) => <option key={s}>{s}</option>)}</SelectField></div>
      {cars.length ? (
        <div className="list" tabIndex={0} role="group" aria-label="Cars"><table className="tq-table num"><thead><tr>{COLS.map(([key, label]) => <th key={key} className={`c-${key}`} aria-sort={sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}><button type="button" onClick={() => setSort({ key, dir: sort.key === key ? (sort.dir === 1 ? -1 : 1) : 1 })}>{label}{sort.key === key && (sort.dir === 1 ? <ArrowUp size={13} aria-hidden /> : <ArrowDown size={13} aria-hidden />)}</button></th>)}<th>Status</th></tr></thead>
          <tbody>{cars.map((c) => <tr key={c.name}><td className="label">{c.name}</td><td className="c-year">{c.year}</td><td className="c-km">{c.km.toLocaleString("en-GB")} km</td><td className="c-price">{euro(c.price)}</td><td className="c-days">{c.days}</td><td><Chip tone={STATE_TONE[c.state]}>{c.state}</Chip></td></tr>)}</tbody></table></div>
      ) : <EmptyState icon={<CarFront size={40} strokeWidth={1.4} />} title="No cars found" action={<Button onClick={() => { setQuery(""); setState("All"); }}>Clear filters</Button>}>Try another make, or all statuses.</EmptyState>}
    </>
  );
}
