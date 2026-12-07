"use client";

import { useEffect, useRef, type RefObject } from "react";
import { formSnapshot } from "./form-snapshot";

const MESSAGE = "Ada perubahan yang belum disimpan. Tinggalkan halaman ini dan buang perubahannya?";

/**
 * Asks before the writer loses unsaved work: closing or reloading the tab, and following any link
 * inside the site (CMS menu, "Kembali ke daftar"). Dirty means the form's values differ from the
 * last saved ones; pass a value that changes after each successful save as `savedAt`.
 */
export function useUnsavedGuard(form: RefObject<HTMLFormElement | null>, savedAt: unknown) {
  const baseline = useRef<string | null>(null);

  // The baseline is taken after the first paint, once client-only fields (the editor) have filled in,
  // and again after every successful save.
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (form.current) baseline.current = formSnapshot(form.current);
    }, 0);
    return () => window.clearTimeout(id);
  }, [form, savedAt]);

  useEffect(() => {
    const dirty = () => Boolean(form.current) && baseline.current !== null && formSnapshot(form.current!) !== baseline.current;

    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!dirty()) return;
      event.preventDefault();
      event.returnValue = "";
    }

    // Capture phase, before Next's <Link> handler: a cancelled click never starts the navigation.
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      if (dirty() && !window.confirm(MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [form]);
}
