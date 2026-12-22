import { useEffect, useId, useRef, type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { Button, Check } from "./Button";
import { Segmented, TextField } from "./Controls";
import { Chip } from "./Status";

/** Says what will happen and what it costs before anything runs. Takes focus when it opens. */
export function CostConfirm({ title, children, cost, action, onConfirm, onCancel }: { title: string; children: ReactNode; cost: string; action: string; onConfirm: () => void; onCancel: () => void }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div ref={ref} tabIndex={-1} role="group" aria-labelledby={id} className="cost">
      <p id={id} className="label"><Sparkles size={16} aria-hidden /> {title}</p>
      <p className="body">{children}</p>
      <p className="meta num">{cost}</p>
      <div className="actions"><Button size="sm" onClick={onCancel}>Cancel</Button><Button size="sm" variant="primary" onClick={onConfirm}>{action}</Button></div>
    </div>
  );
}

/** `current` is the index of the running step. Equal to the number of steps when everything is done. */
export function StepProgress({ steps, current }: { steps: string[]; current: number }) {
  return (
    <>
      <ol className="steps">
        {steps.map((s, i) => {
          const state = i < current ? "done" : i === current ? "active" : "todo";
          return <li key={s} data-state={state} aria-current={state === "active" ? "step" : undefined}><span aria-hidden>{state === "done" ? <Check /> : state === "active" ? <i className="spinner" /> : <i className="dot" />}</span>{s}<span className="sr-only">, {state === "todo" ? "waiting" : state}</span></li>;
        })}
      </ol>
      <p className="sr-only" role="status">{steps[current] ?? "Ready to review"}</p>
    </>
  );
}

export type Change = { id: string; title: string; before: string; after: string; why: string };
/** One suggestion. Nothing reaches the CV until someone accepts it. */
export function ChangeCard({ change, decision, onDecide }: { change: Change; decision: "accept" | "decline" | null; onDecide: (d: "accept" | "decline") => void }) {
  return (
    <article className="change" data-decision={decision ?? undefined}>
      <header><h4 className="label">{change.title}</h4>{decision && <Chip tone={decision === "accept" ? "ok" : "neutral"}>{decision === "accept" ? "Accepted" : "Kept as it was"}</Chip>}</header>
      <div className="change-body"><div><p className="caption">Before</p><p className="body">{change.before}</p></div><div className="change-after"><p className="caption">After</p><p className="body">{change.after}</p></div></div>
      <p className="meta">{change.why}</p>
      <Segmented label={`Decision for ${change.title}`} value={decision} onChange={onDecide} options={[{ value: "accept", label: "Accept" }, { value: "decline", label: "Keep mine" }]} />
    </article>
  );
}

/** Something the role asks for and the CV does not show. The answer has to come from the person. */
export function GapCard({ question, answer, onAnswer, where, onWhere }: { question: string; answer: "yes" | "no" | null; onAnswer: (a: "yes" | "no") => void; where: string; onWhere: (t: string) => void }) {
  return (
    <div className="gap-card">
      <p className="label">{question}</p>
      <Segmented label={question} value={answer} onChange={onAnswer} options={[{ value: "yes", label: "Yes, I have" }, { value: "no", label: "No" }]} />
      {answer === "yes" && <TextField label="Where did you use it?" value={where} onChange={(e) => onWhere(e.target.value)} placeholder="One short sentence" hint="Only this sentence is used. Nothing is made up." />}
      {answer === "no" && <p className="meta">It stays out of your CV and shows as a gap.</p>}
    </div>
  );
}
