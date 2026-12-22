import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";

/** Native radios, so arrow keys and announcements come from the browser. */
export function Segmented<T extends string>({ label, value, onChange, options, block }: { label: string; value: T | null; onChange: (v: T) => void; options: { value: T; label: string }[]; block?: boolean }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={`seg ${block ? "seg-block" : ""}`}>
      {options.map((o) => (
        <label key={o.value}><input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} /><span>{o.label}</span></label>
      ))}
    </div>
  );
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="switch-row">
      <span><label htmlFor={id} className="label">{label}</label>{hint && <span id={`${id}h`} className="meta">{hint}</span>}</span>
      <button id={id} type="button" role="switch" className="switch" aria-checked={checked} aria-describedby={hint ? `${id}h` : undefined} onClick={() => onChange(!checked)}><i /></button>
    </div>
  );
}

export function Checkbox({ children, ...rest }: InputHTMLAttributes<HTMLInputElement> & { children: ReactNode }) {
  return <label className="checkbox"><input type="checkbox" {...rest} /><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg><span>{children}</span></label>;
}

export function TextField({ label, hint, error, suffix, hideLabel, icon, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; suffix?: string; hideLabel?: boolean; icon?: ReactNode }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "label"}>{label}</label>
      <span className="input-wrap" data-icon={icon ? "" : undefined}>{icon}<input id={id} {...rest} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}d` : undefined} />{suffix && <span className="suffix">{suffix}</span>}</span>
      {(error || hint) && <span id={`${id}d`} className={error ? "field-error" : "caption"} role={error ? "alert" : undefined}>{error || hint}</span>}
    </div>
  );
}

export function SelectField({ label, hideLabel, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; hideLabel?: boolean }) {
  const id = useId();
  return <div className="field"><label htmlFor={id} className={hideLabel ? "sr-only" : "label"}>{label}</label><span className="select-wrap"><select id={id} {...rest}>{children}</select><ChevronDown size={16} aria-hidden /></span></div>;
}
