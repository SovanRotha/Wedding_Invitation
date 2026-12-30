"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { admin, ApiError, messageOf } from "./api";
import { useToast } from "./feedback";

/** Loads something from the API, and loads it again when the path changes. */
export function useResource<T>(path: string) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: true });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const turn = ++latest.current;
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await admin.get<T>(path);
      if (turn === latest.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (turn === latest.current) setState((s) => ({ ...s, error: messageOf(error), loading: false }));
    }
  }, [path]);

  useEffect(() => {
    void reload();
    return () => {
      latest.current++;
    };
  }, [reload]);

  const setData = useCallback((change: (data: T) => T) => setState((s) => (s.data ? { ...s, data: change(s.data) } : s)), []);
  return { ...state, reload, setData };
}

/** Field values, server validation messages, and a warning before unsaved work is lost. */
export function useForm<T extends object>(initial: T) {
  const toast = useToast();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = useCallback((change: Partial<T>) => {
    setValues((v) => ({ ...v, ...change }));
    setDirty(true);
  }, []);

  /** The first message for a field or anything beneath it. */
  const error = useCallback(
    (field: string) => Object.entries(errors).find(([key]) => key === field || key.startsWith(`${field}.`))?.[1][0],
    [errors],
  );

  const submit = useCallback(
    async (save: () => Promise<unknown>, success?: string): Promise<boolean> => {
      setSaving(true);
      setErrors({});
      try {
        await save();
        setDirty(false);
        if (success) toast(success);
        return true;
      } catch (e) {
        if (e instanceof ApiError) setErrors(e.errors);
        toast(e instanceof ApiError && Object.keys(e.errors).length ? `Not saved. ${Object.values(e.errors)[0][0]}` : messageOf(e), "error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [toast],
  );

  return { values, set, error, saving, dirty, submit };
}

/** Follows a value once it has been still for a moment. For search boxes. */
export function useDebounced<T>(value: T, ms = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}
