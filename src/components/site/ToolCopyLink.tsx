"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { shareableToolUrl } from "@/lib/toolQuery";

export function ToolCopyLink({ copy, copied }: { copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  const hide = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (hide.current) clearTimeout(hide.current);
    },
    [],
  );
  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareableToolUrl());
      setDone(true);
      if (hide.current) clearTimeout(hide.current);
      hide.current = setTimeout(() => setDone(false), 2500);
    } catch {
      setDone(false);
    }
  }, []);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => void onCopy()}
        className="press min-h-11 rounded-full border border-line bg-surface px-5 text-sm font-medium"
      >
        {done ? copied : copy}
      </button>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {done ? copied : ""}
      </span>
    </div>
  );
}
