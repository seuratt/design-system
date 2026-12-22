import { useState, type ReactNode } from "react";
import { Bookmark, CarFront, Inbox, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { Avatar, Button, ChangeCard, Checkbox, Chip, EmptyState, GapCard, IconButton, List, MatchRing, Row, RowIcon, Segmented, Skeleton, StepProgress, Switch, TextField, ToastArea, useFeedback, useToast } from "../ui";
import { PREP_STEPS } from "../soji/data";
import type { System } from "./App";

const Specimen = ({ title, note, children, wide }: { title: string; note: string; children: ReactNode; wide?: boolean }) => <div className="spec" data-wide={wide || undefined}><h3>{title}</h3><p>{note}</p><div className="spec-body">{children}</div></div>;

export function Gallery({ system }: { system: System }) {
  return (
    <section className="site-section"><h2>Components</h2>
      <div className="specs">
        <Buttons /><Fields /><Choices /><Rows system={system} /><Statuses system={system} /><Undo />
        {system === "soji" && <><Steps /><Review /><Gap /></>}
        <Specimen title="Loading" note="Keeps the shape of the list that is coming."><Skeleton /></Specimen>
        <Specimen title="Empty" note="Says what goes here and offers the next step."><div className="list"><EmptyState icon={<Inbox size={36} strokeWidth={1.4} />} title="Nothing here yet" action={<Button variant="primary" icon={<Plus />}>Add the first one</Button>}>New items show up here as soon as they arrive.</EmptyState></div></Specimen>
      </div>
    </section>
  );
}

function Buttons() {
  const [ok, setOk] = useFeedback();
  const [bad, setBad] = useFeedback();
  const [loading, setLoading] = useState(false);
  const save = () => { setLoading(true); setTimeout(() => { setLoading(false); setOk("success"); }, 900); };
  return (
    <Specimen wide title="Button" note="Press Save to see it load and finish. A blocked button can still be focused and says why.">
      <div className="spec-row"><Button variant="primary" loading={loading} feedback={ok} onClick={save}>Save</Button><Button onClick={() => setBad("error")} feedback={bad}>Fail once</Button><Button variant="ghost">Not now</Button><Button variant="danger" icon={<Trash2 />}>Delete</Button><IconButton label="Save for later"><Bookmark /></IconButton></div>
      <div className="spec-row"><Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button><Button variant="primary" disabledReason="Two suggestions left to review">Send</Button></div>
    </Specimen>
  );
}
function Fields() {
  const [email, setEmail] = useState("ana@example");
  const [touched, setTouched] = useState(true);
  const bad = touched && !/^\S+@\S+\.\S+$/.test(email);
  return <Specimen title="Field" note="The error replaces the hint and clears once it is fixed."><TextField label="Search" icon={<Search size={16} aria-hidden />} placeholder="Name or company" /><TextField label="Email" type="email" value={email} onBlur={() => setTouched(true)} onChange={(e) => setEmail(e.target.value)} hint="Only used for your account" error={bad ? "Add the end of the address, like .com" : undefined} /></Specimen>;
}
function Choices() {
  const [seg, setSeg] = useState("week"); const [on, setOn] = useState(true); const [c, setC] = useState(true);
  return <Specimen title="Choices" note="Native radios and checkboxes, so the arrow keys and screen readers work as expected."><Segmented label="Period" value={seg} onChange={setSeg} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} /><Switch label="Weekly summary" hint="Every Monday morning" checked={on} onChange={setOn} /><Checkbox checked={c} onChange={(e) => setC(e.target.checked)}>Include finished items</Checkbox></Specimen>;
}
function Rows({ system }: { system: System }) {
  const [sel, setSel] = useState(0);
  const items = { soji: [["Product Designer", "Lumen Health · Portugal"], ["UX Researcher", "Fathom Tools · Europe"], ["A very long role title that runs out of space on a narrow screen", "Orchard · Spain"]], triimz: [["Marco Pinto", "Cut and beard, 10:30"], ["Sofia Neves", "Classic cut, 09:30"], ["Hugo Faria", "Skin fade, 11:30"]], torqo: [["Audi A3, 2019", "84,000 km"], ["BMW X1, 2018", "112,000 km"], ["Opel Corsa, 2021", "38,000 km"]] }[system];
  return <Specimen title="Row" note="The whole row is the target and the title is the button."><List label="Example rows">{items.map(([t, m], i) => <Row key={t} title={t} meta={m} selected={sel === i} onClick={() => setSel(i)} leading={system === "triimz" ? <Avatar name={t} color={i * 2 + 1} /> : <RowIcon tone={i ? "neutral" : "accent"}>{system === "soji" ? <Sparkles /> : <CarFront />}</RowIcon>} trailing={system === "soji" ? <MatchRing score={[92, 78, 61][i]} /> : undefined} />)}</List></Specimen>;
}
function Statuses({ system }: { system: System }) {
  return <Specimen title="Status" note="Colour repeats what the words already say."><div className="spec-row"><Chip>Draft</Chip><Chip tone="accent">New</Chip><Chip tone="ok">Confirmed</Chip><Chip tone="warn">To confirm</Chip><Chip tone="danger">Missed</Chip></div>{system === "soji" && <div className="spec-row">{[92, 78, 61, null].map((s) => <MatchRing key={s} score={s} size="md" />)}</div>}{system === "triimz" && <div className="spec-row">{["Rui C", "Ana P", "Inês M", "Leo D", "Gil R", "Eva S", "Ivo T", "Zé N"].map((n, i) => <Avatar key={n} name={n} color={i + 1} />)}</div>}</Specimen>;
}
const Undo = () => <Specimen title="Undo" note="The message waits while you point at it or focus it."><ToastArea className="spec-toast"><UndoInner /></ToastArea></Specimen>;
function UndoInner() {
  const toast = useToast();
  const [items, setItems] = useState(["Invoice 204", "Invoice 205"]);
  return <List label="Invoices">{items.map((i) => <Row key={i} title={i} actions={<IconButton label={`Delete ${i}`} onClick={() => { const before = items; setItems(items.filter((x) => x !== i)); toast(`${i} deleted`, () => setItems(before)); }}><Trash2 /></IconButton>} />)}{!items.length && <li className="row meta">All gone. Undo brings the last one back.</li>}</List>;
}
function Steps() {
  const [n, setN] = useState(2);
  return <Specimen title="Step progress" note="Follows the state of the work. It never guesses a percentage."><StepProgress steps={PREP_STEPS} current={n} /><Button size="sm" onClick={() => setN((n + 1) % (PREP_STEPS.length + 1))}>{n === PREP_STEPS.length ? "Start again" : "Next state"}</Button></Specimen>;
}
function Review() {
  const [d, setD] = useState<"accept" | "decline" | null>(null);
  return <Specimen wide title="AI suggestion" note="Before, after and the reason. Nothing changes until someone accepts."><ChangeCard decision={d} onDecide={setD} change={{ id: "x", title: "Harbor, 2020 to 2022", before: "Worked on the design system.", after: "Maintained the component library used by four product teams.", why: "The team count comes from your profile." }} /></Specimen>;
}
function Gap() {
  const [a, setA] = useState<"yes" | "no" | null>("yes"); const [w, setW] = useState("");
  return <Specimen title="CV gap" note="Asks the person when the CV doesn’t show something."><GapCard question="The role asks for SQL. Have you used it?" answer={a} onAnswer={setA} where={w} onWhere={setW} /></Specimen>;
}
