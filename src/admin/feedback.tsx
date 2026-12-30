"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Dialog } from "./ui";

type Tone = "success" | "error";
interface Question {
  title: string;
  body?: ReactNode;
  action: string;
}

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});
const ConfirmContext = createContext<(question: Question) => Promise<boolean>>(async () => false);

export const useToast = () => useContext(ToastContext);
/** Asks before something that cannot be undone. Resolves to the answer. */
export const useConfirm = () => useContext(ConfirmContext);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string; tone: Tone } | null>(null);
  const [question, setQuestion] = useState<(Question & { answer: (yes: boolean) => void }) | null>(null);
  const popover = useRef<HTMLDivElement>(null);

  const show = useCallback((message: string, tone: Tone = "success") => setToast({ id: Date.now(), message, tone }), []);
  const ask = useCallback((q: Question) => new Promise<boolean>((resolve) => setQuestion({ ...q, answer: resolve })), []);
  const answer = (yes: boolean) => {
    question?.answer(yes);
    setQuestion(null);
  };

  // A popover joins the top layer, above any open dialog.
  useEffect(() => {
    if (!toast) return;
    const el = popover.current;
    el?.showPopover();
    const timer = setTimeout(() => setToast(null), toast.tone === "error" ? 7000 : 3500);
    return () => {
      clearTimeout(timer);
      if (el?.isConnected) el.hidePopover();
    };
  }, [toast]);

  const Icon = toast?.tone === "error" ? CircleAlert : CircleCheck;
  return (
    <ToastContext.Provider value={show}>
      <ConfirmContext.Provider value={ask}>
        {children}
        <Dialog open={question !== null} onClose={() => answer(false)} title={question?.title ?? ""} size="sm">
          <div className="text-ink/85">{question?.body}</div>
          <div className="mt-7 flex justify-end gap-3">
            <Button variant="line" onClick={() => answer(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => answer(true)}>
              {question?.action}
            </Button>
          </div>
        </Dialog>
        <div ref={popover} popover="manual" role={toast?.tone === "error" ? "alert" : "status"} className="fixed inset-auto bottom-6 left-1/2 m-0 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 bg-ink px-5 py-3 text-base text-ivory shadow-paper">
          {toast && (
            <span className="flex items-center gap-3">
              <Icon className={`size-5 shrink-0 ${toast.tone === "error" ? "text-[#f0a899]" : "text-gold"}`} strokeWidth={1.5} aria-hidden="true" />
              {toast.message}
            </span>
          )}
        </div>
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
}
