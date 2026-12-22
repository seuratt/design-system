import { useEffect, useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  loading?: boolean;
  /** Blocks the button, keeps it focusable and says why. */
  disabledReason?: string;
  /** Draws a check or shakes once. Say the outcome in words as well. */
  feedback?: "success" | "error" | null;
  block?: boolean;
};

export function Button({ variant = "secondary", size = "md", icon, loading, disabledReason, feedback, block, children, onClick, className = "", ...rest }: Props) {
  const id = useId();
  const blocked = loading || Boolean(disabledReason);
  const button = (
    <button
      type="button"
      {...rest}
      className={`btn btn-${variant} btn-${size} ${block ? "btn-block" : ""} ${className}`}
      aria-disabled={blocked || undefined}
      aria-busy={loading || undefined}
      aria-describedby={disabledReason ? id : rest["aria-describedby"]}
      data-loading={loading || undefined}
      data-feedback={feedback || undefined}
      onClick={(e) => (blocked ? e.preventDefault() : onClick?.(e))}
    >
      <span className="btn-label">{icon}{children}</span>
      {loading && <span className="spinner btn-over" aria-hidden />}
      {feedback === "success" && <Check className="btn-over" />}
    </button>
  );
  if (!disabledReason) return button;
  return <span className={`btn-with-reason ${block ? "btn-block" : ""}`}>{button}<span id={id} className="caption">{disabledReason}</span></span>;
}

export function IconButton({ label, children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" {...rest} className={`btn btn-ghost btn-icon ${className}`} aria-label={label} title={label}>{children}</button>;
}

export const Check = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={`check ${className}`} aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

/** Feedback that clears itself. */
export function useFeedback() {
  const [feedback, set] = useState<"success" | "error" | null>(null);
  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => set(null), 900);
    return () => clearTimeout(t);
  }, [feedback]);
  return [feedback, set] as const;
}
