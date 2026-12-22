import type { ReactNode } from "react";

export type Tone = "neutral" | "accent" | "ok" | "warn" | "danger" | "info";
/** Colour repeats what the words already say. */
export const Chip = ({ tone = "neutral", icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) => <span className={`chip tone-${tone}`}>{icon}{children}</span>;

export const matchBand = (n: number) => (n >= 85 ? "top" : n >= 70 ? "high" : "mid");

/** How well a role fits. Without a score it shows the empty track and says how to get one. */
export function MatchRing({ score, size = "sm" }: { score: number | null; size?: "sm" | "md" }) {
  const label = score === null ? "No match yet. Add a CV." : `Match ${score} %`;
  return (
    <span className={`ring ring-${size} ring-${score === null ? "none" : matchBand(score)}`} title={label}>
      <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15.5" /><circle className="ring-bar" cx="18" cy="18" r="15.5" pathLength={100} strokeDasharray={`${score ?? 0} 100`} /></svg>
      <b className="num" aria-hidden>{score ?? "?"}{size === "md" && score !== null && " %"}</b><span className="sr-only">{label}</span>
    </span>
  );
}

export const Avatar = ({ name, color }: { name: string; color?: number }) => (
  <span className="avatar" aria-hidden style={color ? { background: `var(--staff-${color}-soft)`, boxShadow: `inset 0 0 0 1.5px var(--staff-${color})` } : undefined}>{name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
);
