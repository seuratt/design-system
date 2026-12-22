import { useId, type ReactNode, type Ref } from "react";
import { ChevronRight } from "lucide-react";

export function Section({ title, meta, action, children }: { title: string; meta?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <header><h3 className="heading">{title}</h3>{meta && <span className="meta">{meta}</span>}{action}</header>
      {children}
    </section>
  );
}

/** The two frames of the system. Never one inside the other. */
export const List = ({ children, label }: { children: ReactNode; label?: string }) => <ul className="list" aria-label={label}>{children}</ul>;
export const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`panel ${className}`}>{children}</div>;

type RowProps = { title: string; meta?: ReactNode; leading?: ReactNode; trailing?: ReactNode; actions?: ReactNode; onClick?: () => void; selected?: boolean; buttonRef?: Ref<HTMLButtonElement> };

/** The title is the real button, stretched over the row. Its name is the text people see, and other controls sit above it. */
export function Row({ title, meta, leading, trailing, actions, onClick, selected, buttonRef }: RowProps) {
  const id = useId();
  return (
    <li className="row" data-clickable={onClick ? "" : undefined} data-selected={selected || undefined}>
      {leading}
      <div className="row-main">
        {onClick
          ? <button ref={buttonRef} type="button" className="row-title row-hit" aria-describedby={meta ? id : undefined} aria-current={selected || undefined} onClick={onClick}>{title}</button>
          : <span className="row-title">{title}</span>}
        {meta && <span id={id} className="row-meta">{meta}</span>}
      </div>
      {trailing && <span className="row-end">{trailing}</span>}
      {actions && <span className="row-actions">{actions}</span>}
      {onClick && <ChevronRight className="row-chevron" size={18} aria-hidden />}
    </li>
  );
}

export const RowIcon = ({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "ok" | "warn" }) => <span className={`row-icon tone-${tone}`} aria-hidden>{children}</span>;

export function Stats({ items }: { items: { label: string; value: ReactNode; note?: string }[] }) {
  return <dl className="stats">{items.map((s) => <div key={s.label}><dt>{s.label}</dt><dd className="num">{s.value}</dd>{s.note && <dd className="stat-note">{s.note}</dd>}</div>)}</dl>;
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty"><span aria-hidden>{icon}</span><p className="heading">{title}</p><p className="meta">{children}</p>{action}</div>;
}

export const Skeleton = ({ rows = 3 }: { rows?: number }) => (
  <div className="list" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div className="row" key={i}><span className="skel skel-icon" /><div className="row-main"><span className="skel" style={{ width: `${62 - i * 9}%` }} /><span className="skel skel-sm" /></div></div>)}</div>
);
