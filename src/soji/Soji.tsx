import { useEffect, useRef, useState } from "react";
import { Bookmark, Briefcase, FileText, House, Layers, MapPin, Search, Send, Sparkles, X } from "lucide-react";
import avi from "../assets/avi.webp";
import { Button, ChangeCard, Checkbox, Chip, CostConfirm, EmptyState, GapCard, IconButton, List, MatchRing, Row, RowIcon, Section, Segmented, Stats, StepProgress, TextField, ToastArea, useToast } from "../ui";
import { JOBS, PREP_STEPS, type Job } from "./data";
import "./soji.css";

type View = "today" | "jobs" | "applications";
type Decision = "accept" | "decline";
type Prep = { stage: "confirm" | "running" | "review"; step: number; decisions: Record<string, Decision>; answer: "yes" | "no" | null; where: string };
const VIEWS = [["today", "Today", House], ["jobs", "Jobs", Search], ["applications", "Applications", Layers]] as const;
const WEEKLY = 10;

type Start = { initialView?: View; initialJob?: string; stepMs?: number };

export function Soji(props: Start) {
  return <ToastArea className="soji-wrap"><App {...props} /></ToastArea>;
}

function App({ initialView = "jobs", initialJob, stepMs = 750 }: Start) {
  const toast = useToast();
  const [view, setView] = useState<View>(initialView);
  const [openId, setOpenId] = useState<string | null>(initialJob ?? null);
  const touched = useRef(false);
  const [preps, setPreps] = useState<Record<string, Prep>>({});
  const [saved, setSaved] = useState<string[]>(["orchard"]);
  const [applied, setApplied] = useState<string[]>([]);
  const [used, setUsed] = useState(3);
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});
  const job = JOBS.find((j) => j.id === openId);

  const patch = (id: string, p: Partial<Prep>) => setPreps((all) => ({ ...all, [id]: { ...(all[id] ?? { stage: "confirm", step: 0, decisions: {}, answer: null, where: "" }), ...p } }));
  const cancelPrep = (id: string) => setPreps(({ [id]: _, ...rest }) => rest);

  // Stands in for the server states of the real queue.
  const running = Object.entries(preps).find(([, p]) => p.stage === "running");
  useEffect(() => {
    if (!running) return;
    const [id, p] = running;
    const t = setTimeout(() => patch(id, p.step + 1 < PREP_STEPS.length ? { step: p.step + 1 } : { stage: "review", step: PREP_STEPS.length }), stepMs);
    return () => clearTimeout(t);
  }, [running?.[0], running?.[1].step, stepMs]);

  const go = (v: View) => { setView(v); setOpenId(null); };
  const open = (id: string) => { touched.current = true; setView("jobs"); setOpenId(id); };
  const close = () => { const id = openId; setOpenId(null); if (id) requestAnimationFrame(() => rows.current[id]?.focus()); };
  const toggleSave = (j: Job) => {
    const before = saved;
    const has = saved.includes(j.id);
    setSaved(has ? saved.filter((x) => x !== j.id) : [...saved, j.id]);
    toast(has ? "Removed from saved" : "Role saved", () => setSaved(before));
  };
  const markApplied = (j: Job) => {
    setApplied((a) => [...a, j.id]);
    toast(`${j.company} moved to Applied`, () => setApplied((a) => a.filter((x) => x !== j.id)));
  };

  return (
    <div className="soji">
      <nav className="soji-nav" aria-label="SOJI App">
        <span className="soji-logo" aria-hidden>S</span>
        {VIEWS.map(([id, label, Icon]) => <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}><Icon size={18} aria-hidden /><span>{label}</span></button>)}
        <div className="soji-credits"><p className="caption">AI preparations this week</p><p className="label num">{WEEKLY - used} of {WEEKLY} left</p><span aria-hidden><i style={{ transform: `scaleX(${(WEEKLY - used) / WEEKLY})` }} /></span></div>
      </nav>
      <div className="soji-main" data-docked={job ? "" : undefined}>
        <div className="soji-page" key={view}>
          {view === "today" && <Today onOpen={open} onJobs={() => go("jobs")} saved={saved.length} applied={applied.length} />}
          {view === "jobs" && <Jobs openId={openId} saved={saved} applied={applied} onOpen={open} rows={rows} />}
          {view === "applications" && <Applications saved={saved.filter((s) => !applied.includes(s))} applied={applied} onOpen={open} onJobs={() => go("jobs")} />}
        </div>
        {job && <Detail key={job.id} job={job} takeFocus={touched.current} prep={preps[job.id]} left={WEEKLY - used} busy={Boolean(running) && running![0] !== job.id} saved={saved.includes(job.id)} applied={applied.includes(job.id)}
          onClose={close} onSave={() => toggleSave(job)} onApplied={() => markApplied(job)} onAsk={() => patch(job.id, { stage: "confirm" })} onCancel={() => cancelPrep(job.id)}
          onRun={() => { setUsed((u) => u + 1); patch(job.id, { stage: "running", step: 0 }); }} onPatch={(p) => patch(job.id, p)} />}
      </div>
    </div>
  );
}

function Today({ onOpen, onJobs, saved, applied }: { onOpen: (id: string) => void; onJobs: () => void; saved: number; applied: number }) {
  return (
    <div className="soji-narrow">
      <h2 className="soji-display">Good morning, Ana</h2>
      <p className="meta soji-sub">Three things to do today</p>
      <div className="soji-coach"><img src={avi} alt="" width="76" height="76" /><p className="body">Lumen Health is your closest match this week. I can prepare it with you.</p></div>
      <Stats items={[{ label: "Saved", value: saved }, { label: "Applied", value: applied }, { label: "Interviews", value: 1, note: "Thursday, 10:00" }]} />
      <Section title="To do" meta="Most urgent first">
        <List label="To do">
          <Row leading={<RowIcon tone="accent"><Sparkles /></RowIcon>} title="Prepare your application to Lumen Health" meta="Match 92 %" onClick={() => onOpen("lumen")} />
          <Row leading={<RowIcon tone="warn"><FileText /></RowIcon>} title="Answer one question about your CV" meta="Orchard asks for A/B testing" onClick={() => onOpen("orchard")} />
          <Row leading={<RowIcon><Search /></RowIcon>} title="See five new roles" meta="Added since yesterday" onClick={onJobs} />
        </List>
      </Section>
    </div>
  );
}

function Jobs({ openId, saved, applied, onOpen, rows }: { openId: string | null; saved: string[]; applied: string[]; onOpen: (id: string) => void; rows: React.RefObject<Record<string, HTMLButtonElement | null>> }) {
  const [tab, setTab] = useState<"all" | "saved">("all");
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState(false);
  const q = query.trim().toLowerCase();
  const list = JOBS.filter((j) => (tab === "all" || saved.includes(j.id)) && (!remote || j.remote) && `${j.title} ${j.company}`.toLowerCase().includes(q));
  return (
    <>
      <h2 className="title">Jobs</h2>
      <div className="soji-filters">
        <TextField label="Search roles" hideLabel icon={<Search size={16} aria-hidden />} placeholder="Title or company" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Segmented label="Which roles" value={tab} onChange={setTab} options={[{ value: "all", label: "For you" }, { value: "saved", label: "Saved" }]} />
        <Checkbox checked={remote} onChange={(e) => setRemote(e.target.checked)}>Remote only</Checkbox>
      </div>
      <p className="meta soji-count num" role="status">{list.length} {list.length === 1 ? "role" : "roles"}, best match first</p>
      {list.length ? (
        <List label="Roles">{list.map((j) => <Row key={j.id} buttonRef={(el) => { rows.current[j.id] = el; }} title={j.title} meta={`${j.company} · ${j.place} · ${j.posted}`} selected={openId === j.id} onClick={() => onOpen(j.id)} trailing={<>{applied.includes(j.id) && <Chip tone="ok">Applied</Chip>}<MatchRing score={j.score} /></>} />)}</List>
      ) : (
        <EmptyState icon={<Briefcase size={40} strokeWidth={1.4} />} title="No roles here" action={<Button onClick={() => { setQuery(""); setRemote(false); setTab("all"); }}>Clear filters</Button>}>{tab === "saved" && !q && !remote ? "Save a role to find it here later." : "No role matches these filters."}</EmptyState>
      )}
    </>
  );
}

function Applications({ saved, applied, onOpen, onJobs }: { saved: string[]; applied: string[]; onOpen: (id: string) => void; onJobs: () => void }) {
  const group = (ids: string[], tone: "neutral" | "accent", state: string) => ids.map((id) => { const j = JOBS.find((x) => x.id === id)!; return <Row key={id} title={j.title} meta={j.company} trailing={<Chip tone={tone}>{state}</Chip>} onClick={() => onOpen(id)} />; });
  return (
    <div className="soji-narrow">
      <h2 className="title soji-gap">Applications</h2>
      {saved.length + applied.length === 0
        ? <EmptyState icon={<Layers size={40} strokeWidth={1.4} />} title="No applications yet" action={<Button variant="primary" onClick={onJobs}>See roles</Button>}>Save a role or prepare an application and it shows up here.</EmptyState>
        : <List label="Applications">{group(applied, "accent", "Applied")}{group(saved, "neutral", "Saved")}</List>}
    </div>
  );
}

type DetailProps = { job: Job; takeFocus: boolean; prep?: Prep; left: number; busy: boolean; saved: boolean; applied: boolean; onClose: () => void; onSave: () => void; onApplied: () => void; onAsk: () => void; onCancel: () => void; onRun: () => void; onPatch: (p: Partial<Prep>) => void };

function Detail({ job, takeFocus, prep, left, busy, saved, applied, onClose, onSave, onApplied, onAsk, onCancel, onRun, onPatch }: DetailProps) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (takeFocus) title.current?.focus({ preventScroll: true }); }, []);
  const undecided = prep?.stage === "review" ? job.changes.filter((c) => !prep.decisions[c.id]).length : 0;
  const needsWhere = prep?.answer === "yes" && !prep.where.trim();
  const reason = undecided ? `${undecided} ${undecided === 1 ? "suggestion" : "suggestions"} left to review` : needsWhere ? "Say where you used it" : undefined;
  return (
    <aside className="soji-detail" aria-label={`${job.title}, ${job.company}`} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <header><div><h2 ref={title} tabIndex={-1} className="title">{job.title}</h2><p className="meta">{job.company} · {job.pay}</p></div><IconButton label="Close role" onClick={onClose}><X /></IconButton></header>
      <div className="soji-scroll">
        <div className="soji-tags"><Chip icon={<MapPin />}>{job.place}</Chip>{job.remote && <Chip>Remote</Chip>}{applied && <Chip tone="ok">Applied</Chip>}</div>
        {(!prep || prep.stage === "confirm") && (
          <Section title="Why it fits you"><div className="soji-fit"><MatchRing score={job.score} size="md" /><ul className="body">{job.why.map((w) => <li key={w}>{w}</li>)}</ul></div></Section>
        )}
        {prep?.stage === "confirm" && <CostConfirm title="Prepare this application" cost={`Uses 1 preparation. ${left} left this week.`} action="Prepare" onConfirm={onRun} onCancel={onCancel}>Compares the role with your CV and suggests changes. You decide on each one.</CostConfirm>}
        {prep?.stage === "running" && <Section title="Preparing"><StepProgress steps={PREP_STEPS} current={prep.step} /></Section>}
        {prep?.stage === "review" && (
          <>
            <Section title="Suggested changes" meta={undecided ? `${undecided} to review` : "All reviewed"}><div className="soji-stack">{job.changes.map((c) => <ChangeCard key={c.id} change={c} decision={prep.decisions[c.id] ?? null} onDecide={(d) => onPatch({ decisions: { ...prep.decisions, [c.id]: d } })} />)}</div></Section>
            {job.gap && <Section title="Missing from your CV"><GapCard question={job.gap} answer={prep.answer} onAnswer={(answer) => onPatch({ answer })} where={prep.where} onWhere={(where) => onPatch({ where })} /></Section>}
          </>
        )}
      </div>
      <footer>
        {applied ? <Button block disabledReason="You marked this one as applied">Applied</Button>
          : prep?.stage === "review" ? <Button block variant="primary" icon={<Send />} disabledReason={reason} onClick={onApplied}>Mark as applied</Button>
          : <Button block variant="primary" icon={<Sparkles />} loading={prep?.stage === "running"} disabledReason={prep?.stage === "confirm" ? "Confirm the cost above" : busy ? "Another role is being prepared" : left ? undefined : "No preparations left this week"} onClick={onAsk}>Prepare application</Button>}
        <Button onClick={onSave} aria-pressed={saved} icon={<Bookmark fill={saved ? "currentColor" : "none"} />} className="soji-save">{saved ? "Saved" : "Save"}</Button>
      </footer>
    </aside>
  );
}
