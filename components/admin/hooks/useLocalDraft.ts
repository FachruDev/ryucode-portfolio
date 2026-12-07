"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export const DRAFT_PREFIX = "ryucode:draft:";

export type LocalDraft = { values: Record<string, string>; savedAt: number };

function read(key: string): LocalDraft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_PREFIX + key);
    return raw ? (JSON.parse(raw) as LocalDraft) : null;
  } catch {
    return null;
  }
}

function write(key: string, draft: LocalDraft | null) {
  try {
    if (draft) window.localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(draft));
    else window.localStorage.removeItem(DRAFT_PREFIX + key);
  } catch {
    // Private mode or full storage: autosave is a convenience, the form still works.
  }
}

/** Removes every local draft, e.g. on sign-out, so nothing is left behind on a shared computer. */
export function clearLocalDrafts() {
  try {
    for (const key of Object.keys(window.localStorage)) if (key.startsWith(DRAFT_PREFIX)) window.localStorage.removeItem(key);
  } catch {
    // Nothing to clear.
  }
}

/**
 * Keeps a copy of chosen text fields in this browser while the writer types (every 1.5 s at most),
 * so a closed tab, a crash or an expired session does not lose the text. `initial` holds the saved
 * values: a stored draft that matches them is dropped. Call `forget()` after a successful save.
 */
export function useLocalDraft(
  key: string,
  form: RefObject<HTMLFormElement | null>,
  fields: string[],
  initial: Record<string, string>,
  enabled = true,
) {
  const [recovered, setRecovered] = useState<LocalDraft | null>(null);
  const timer = useRef(0);
  const fieldList = fields.join(",");
  const initialJson = JSON.stringify(initial);

  // On open: offer a stored draft only when it differs from what the server already has.
  useEffect(() => {
    if (!enabled) return;
    const stored = read(key);
    const saved = JSON.parse(initialJson) as Record<string, string>;
    if (!stored) return;
    const differs = Object.entries(stored.values).some(([name, value]) => (saved[name] ?? "") !== value);
    // Reading browser storage is only possible after mount, so the offer appears one render later.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from localStorage on open
    if (differs) setRecovered(stored);
    else write(key, null);
  }, [key, initialJson, enabled]);

  useEffect(() => {
    const el = form.current;
    if (!el || !enabled) return;
    const names = fieldList.split(",");
    function save() {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (!form.current) return;
        const data = new FormData(form.current);
        const values = Object.fromEntries(names.map((name) => [name, String(data.get(name) ?? "")]));
        write(key, { values, savedAt: Date.now() });
      }, 1500);
    }
    // The rich editor reports through a hidden input, so its typing and toolbar clicks are caught
    // with keyup and click as well.
    const events = ["input", "keyup", "click"] as const;
    for (const type of events) el.addEventListener(type, save);
    return () => {
      for (const type of events) el.removeEventListener(type, save);
      window.clearTimeout(timer.current);
    };
  }, [key, form, fieldList, enabled]);

  /** Drops the stored copy (after a successful save). Safe to call from an effect. */
  const forget = useCallback(() => {
    window.clearTimeout(timer.current);
    write(key, null);
  }, [key]);

  const dismiss = useCallback(() => setRecovered(null), []);

  return { recovered, forget, dismiss };
}
