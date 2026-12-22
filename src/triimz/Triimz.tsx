import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CalendarDays, Check, Palette, UserX, X } from "lucide-react";
import { Avatar, Button, Chip, IconButton, Segmented, SelectField, TextField, ToastArea, useToast, type Tone } from "../ui";
import { clock, DAY, isFree, SERVICES, shopTheme, STAFF, type Booking, type Status } from "./logic";
import "./triimz.css";

const START: Booking[] = [
  { id: 1, staff: "rui", client: "Tiago Reis", service: "Skin fade", start: 555, minutes: 45, price: 20, status: "completed" },
  { id: 2, staff: "rui", client: "Marco Pinto", service: "Cut and beard", start: 630, minutes: 60, price: 27, status: "confirmed" },
  { id: 3, staff: "rui", client: "André Lopes", service: "Classic cut", start: 870, minutes: 30, price: 16, status: "pending" },
  { id: 4, staff: "ines", client: "Sofia Neves", service: "Classic cut", start: 570, minutes: 30, price: 16, status: "no_show" },
  { id: 5, staff: "ines", client: "Hugo Faria", service: "Skin fade", start: 690, minutes: 45, price: 20, status: "confirmed" },
  { id: 6, staff: "ines", client: "Bruno Sá", service: "Beard trim", start: 840, minutes: 30, price: 12, status: "confirmed" },
  { id: 7, staff: "leo", client: "Caio Melo", service: "Cut and beard", start: 720, minutes: 60, price: 27, status: "confirmed" },
  { id: 8, staff: "leo", client: "Nuno Vaz", service: "Beard trim", start: 900, minutes: 30, price: 12, status: "pending" },
];
const STATUS: Record<Status, { label: string; tone: Tone }> = { pending: { label: "To confirm", tone: "warn" }, confirmed: { label: "Confirmed", tone: "accent" }, completed: { label: "Done", tone: "ok" }, no_show: { label: "Missed", tone: "danger" } };
const hours = Array.from({ length: (DAY.to - DAY.from) / 60 + 1 }, (_, i) => DAY.from + i * 60);
const slots = Array.from({ length: (DAY.to - DAY.from) / 30 }, (_, i) => DAY.from + i * 30);
const at = (from: number, minutes: number): CSSProperties => ({ top: `calc(${(from - DAY.from) / 60} * var(--hour))`, height: `calc(${minutes / 60} * var(--hour))` });

export function Triimz({ initialView = "agenda", theme = "light" }: { initialView?: "agenda" | "brand"; theme?: "light" | "dark" }) {
  const [view, setView] = useState(initialView);
  return (
    <ToastArea className="tz-wrap">
      <div className="tz">
        <nav className="tz-rail" aria-label="Triimz">
          <button type="button" aria-current={view === "agenda" ? "page" : undefined} onClick={() => setView("agenda")}><CalendarDays size={19} aria-hidden />Agenda</button>
          <button type="button" aria-current={view === "brand" ? "page" : undefined} onClick={() => setView("brand")}><Palette size={19} aria-hidden />Brand</button>
        </nav>
        {view === "agenda" ? <Agenda /> : <Brand theme={theme} />}
      </div>
    </ToastArea>
  );
}

type Selected = { kind: "booking"; id: number } | { kind: "new"; staff: string; start: number } | null;

function Agenda() {
  const toast = useToast();
  const [bookings, setBookings] = useState(START);
  const [selected, setSelected] = useState<Selected>(null);
  const [only, setOnly] = useState("rui");
  const opener = useRef<HTMLElement | null>(null);
  const booking = selected?.kind === "booking" ? bookings.find((b) => b.id === selected.id) : undefined;
  const expected = bookings.filter((b) => b.status !== "no_show").reduce((sum, b) => sum + b.price, 0);

  const pick = (s: Selected, el: HTMLElement) => { opener.current = el; setSelected(s); };
  const close = () => { setSelected(null); requestAnimationFrame(() => opener.current?.isConnected && opener.current.focus()); };
  const setStatus = (b: Booking, status: Status) => {
    setBookings((all) => all.map((x) => (x.id === b.id ? { ...x, status } : x)));
    toast(`${b.client}: ${STATUS[status].label.toLowerCase()}`, () => setBookings((all) => all.map((x) => (x.id === b.id ? { ...x, status: b.status } : x))));
  };
  const add = (b: Omit<Booking, "id" | "status">) => {
    const id = Math.max(...bookings.map((x) => x.id)) + 1;
    setBookings((all) => [...all, { ...b, id, status: "confirmed" }]);
    close();
    toast(`${b.client} booked at ${clock(b.start)}`, () => setBookings((all) => all.filter((x) => x.id !== id)));
  };

  return (
    <div className="tz-main" data-open={selected ? "" : undefined}>
      <div className="tz-page">
        <header className="tz-head"><div><h2 className="title">Friday, 18 December</h2><p className="meta num">{bookings.filter((b) => b.status !== "no_show").length} bookings, €{expected} expected</p></div></header>
        <div className="tz-only"><Segmented block label="Barber" value={only} onChange={setOnly} options={STAFF.map((s) => ({ value: s.id, label: s.name.split(" ")[0] }))} /></div>
        <div className="tz-agenda">
          <div className="tz-hours" aria-hidden>{hours.map((h) => <span key={h} className="num" style={at(h, 0)}>{clock(h)}</span>)}</div>
          {STAFF.map((s) => (
            <section key={s.id} className="tz-col" data-only={only === s.id ? "" : undefined} aria-label={`${s.name}, ${clock(s.from)} to ${clock(s.to)}`} style={{ "--c": `var(--staff-${s.color})`, "--cs": `var(--staff-${s.color}-soft)` } as CSSProperties}>
              <h3><i aria-hidden />{s.name}</h3>
              <div className="tz-day">
                {hours.slice(1, -1).map((h) => <span key={h} className="tz-line" style={at(h, 0)} />)}
                {s.from > DAY.from && <span className="tz-closed" style={at(DAY.from, s.from - DAY.from)}>Off</span>}
                {s.to < DAY.to && <span className="tz-closed" style={at(s.to, DAY.to - s.to)}>Off</span>}
                {slots.filter((t) => isFree(bookings, s.id, t, 30)).map((t) => <button key={t} type="button" className="tz-free num" style={at(t, 30)} data-picked={selected?.kind === "new" && selected.staff === s.id && selected.start === t || undefined} aria-label={`Book ${s.name} at ${clock(t)}`} onClick={(e) => pick({ kind: "new", staff: s.id, start: t }, e.currentTarget)}>{clock(t)}</button>)}
                {bookings.filter((b) => b.staff === s.id).map((b) => (
                  <button key={b.id} type="button" className={`tz-ev st-${b.status}`} style={at(b.start, b.minutes)} aria-pressed={booking?.id === b.id} onClick={(e) => pick({ kind: "booking", id: b.id }, e.currentTarget)}>
                    <b>{b.client}</b><span className="num">{clock(b.start)} {b.service}</span><span className="sr-only">, {STATUS[b.status].label}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      {booking && <BookingPanel key={booking.id} booking={booking} onClose={close} onStatus={(s) => setStatus(booking, s)} />}
      {selected?.kind === "new" && <NewBooking key={`${selected.staff}${selected.start}`} staff={selected.staff} start={selected.start} bookings={bookings} onClose={close} onAdd={add} />}
    </div>
  );
}

function Inspector({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <aside className="tz-inspector" aria-label={title} onKeyDown={(e) => e.key === "Escape" && onClose()}><header><h3 ref={ref} tabIndex={-1} className="heading">{title}</h3><IconButton label="Close" onClick={onClose}><X /></IconButton></header><div>{children}</div><footer>{footer}</footer></aside>;
}

function BookingPanel({ booking: b, onClose, onStatus }: { booking: Booking; onClose: () => void; onStatus: (s: Status) => void }) {
  const staff = STAFF.find((s) => s.id === b.staff)!;
  const closed = b.status === "completed" || b.status === "no_show";
  return (
    <Inspector title={b.client} onClose={onClose} footer={closed ? <Button block onClick={() => onStatus("confirmed")}>Reopen booking</Button> : <><Button icon={<UserX />} onClick={() => onStatus("no_show")}>Missed</Button><Button variant="primary" icon={<Check />} onClick={() => onStatus(b.status === "pending" ? "confirmed" : "completed")}>{b.status === "pending" ? "Confirm" : "Done"}</Button></>}>
      <Chip tone={STATUS[b.status].tone}>{STATUS[b.status].label}</Chip>
      <dl className="tz-facts"><div><dt>Service</dt><dd>{b.service}</dd></div><div><dt>Time</dt><dd className="num">{clock(b.start)} to {clock(b.start + b.minutes)}</dd></div><div><dt>Price</dt><dd className="num">€{b.price}</dd></div><div><dt>Barber</dt><dd className="tz-staff"><Avatar name={staff.name} color={staff.color} />{staff.name}</dd></div></dl>
      {b.status === "no_show" && <p className="meta">Its time is free again, so someone else can be booked.</p>}
    </Inspector>
  );
}

function NewBooking({ staff, start, bookings, onClose, onAdd }: { staff: string; start: number; bookings: Booking[]; onClose: () => void; onAdd: (b: Omit<Booking, "id" | "status">) => void }) {
  const [client, setClient] = useState("");
  const [service, setService] = useState(SERVICES[0].name);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLDivElement>(null);
  const s = SERVICES.find((x) => x.name === service)!;
  const fits = isFree(bookings, staff, start, s.minutes);
  const save = () => { if (!client.trim()) { setTried(true); input.current?.querySelector("input")?.focus(); return; } onAdd({ staff, start, client: client.trim(), service, minutes: s.minutes, price: s.price }); };
  return (
    <Inspector title={`New booking, ${clock(start)}`} onClose={onClose} footer={<Button block variant="primary" disabledReason={fits ? undefined : `${s.minutes} minutes don’t fit before the next booking or the end of the shift`} onClick={save}>Book for €{s.price}</Button>}>
      <div ref={input}><TextField label="Client" value={client} onChange={(e) => setClient(e.target.value)} autoComplete="off" error={tried && !client.trim() ? "Add the client’s name" : undefined} /></div>
      <SelectField label="Service" value={service} onChange={(e) => setService(e.target.value)}>{SERVICES.map((x) => <option key={x.name} value={x.name}>{x.name}, {x.minutes} min, €{x.price}</option>)}</SelectField>
      <p className="meta">With {STAFF.find((x) => x.id === staff)!.name}, until {clock(start + s.minutes)}.</p>
    </Inspector>
  );
}

const SWATCHES = [["Ink", "#18181b"], ["Forest", "#1f6b45"], ["Brick", "#a63d2a"], ["Sun", "#f2c230"], ["Ice", "#cfe6ee"], ["Plum", "#5b2a63"]];

function Brand({ theme }: { theme: "light" | "dark" }) {
  const [brand, setBrand] = useState("#f2c230");
  const [slot, setSlot] = useState("11:30");
  const [booked, setBooked] = useState(false);
  const t = shopTheme(brand, theme === "dark" ? "#212121" : "#ffffff");
  return (
    <div className="tz-page tz-brand">
      <div>
        <h2 className="title">Shop colour</h2>
        <p className="body">Each shop picks its own colour for the client app. The theme keeps the text readable, whatever they choose.</p>
        <div className="tz-swatches" role="group" aria-label="Suggested colours">{SWATCHES.map(([name, hex]) => <button key={hex} type="button" aria-pressed={brand === hex} onClick={() => setBrand(hex)}><i style={{ background: hex }} />{name}</button>)}</div>
        <label className="tz-custom label"><input type="color" value={brand} onChange={(e) => setBrand(e.target.value)} />Another colour</label>
        <p className="meta" role="status">{t.adjusted ? "This colour is hard to read as text here, so links use a stronger shade." : "This colour is readable as it is."}{t.edge !== "transparent" && " Buttons get an outline so they stand out from the page."}</p>
      </div>
      <div className="tz-phone" style={{ "--brand": t.brand, "--on-brand": t.onBrand, "--brand-text": t.text, "--brand-edge": t.edge } as CSSProperties}>
        <p className="heading">Oficina 12</p><p className="meta">Skin fade with Rui, 45 min</p>
        <p className="label">Friday, 18 December</p>
        <div className="tz-slots" role="radiogroup" aria-label="Time">{["10:15", "11:30", "12:15", "13:00", "15:30", "16:15"].map((x) => <label key={x} className="num"><input type="radio" name="slot" checked={slot === x} onChange={() => { setSlot(x); setBooked(false); }} /><span>{x}</span></label>)}</div>
        <button type="button" className="tz-book" onClick={() => setBooked(true)}>Book {slot} for €20</button>
        <p className="tz-link" role="status">{booked ? `Booked for ${slot}. See you there.` : "Free to change until 2 hours before"}</p>
      </div>
    </div>
  );
}
