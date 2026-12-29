import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

/** Label, control and error message, wired together by id. */
export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-display text-xl">
        {label}
      </label>
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

export const errorId = (id: string) => `${id}-error`;

export const invalid = (id: string, error?: string) =>
  error ? { "aria-invalid": true as const, "aria-describedby": errorId(id) } : {};

export function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={errorId(id)} className="mt-2 text-base leading-snug text-[#8a3224]">
      {error}
    </p>
  ) : null;
}
