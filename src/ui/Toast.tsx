import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type Toast = { id: number; text: string; undo?: () => void };
const Ctx = createContext<(text: string, undo?: () => void) => void>(() => {});
export const useToast = () => useContext(Ctx);

/** Actions happen at once and can be undone, so people are not asked to confirm. Hover or focus holds the message. */
export function ToastArea({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [held, setHeld] = useState(false);
  const show = useCallback((text: string, undo?: () => void) => { setHeld(false); setToast({ id: Date.now(), text, undo }); }, []);
  useEffect(() => {
    if (!toast || held) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast, held]);
  return (
    <Ctx.Provider value={show}>
      <div className={`toast-area ${className}`}>
        {children}
        <div className="toast-slot" role="status">
          {toast && (
            <div key={toast.id} className="toast" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
              {toast.text}
              {toast.undo && <button type="button" onClick={() => { toast.undo!(); setToast(null); }}>Undo</button>}
            </div>
          )}
        </div>
      </div>
    </Ctx.Provider>
  );
}
