"use client";

import { useCallback, useSyncExternalStore } from "react";

import { notifyToolUrl, replaceToolUrl, subscribeToolUrl, type ToolQuerySpec } from "@/lib/toolQuery";

function read<T>(spec: ToolQuerySpec<T>): T {
  return spec.parse(new URLSearchParams(window.location.search));
}

/** Keeps calculator inputs in the page URL (`replaceState`) and restores them on back/forward. */
export function useToolQuery<T>(spec: ToolQuerySpec<T>): readonly [T, (patch: Partial<T>) => void] {
  const state = useSyncExternalStore(
    subscribeToolUrl,
    () => read(spec),
    () => spec.defaults,
  );
  const set = useCallback(
    (patch: Partial<T>) => {
      const next = { ...read(spec), ...patch };
      replaceToolUrl(spec, next);
      notifyToolUrl();
    },
    [spec],
  );
  return [state, set] as const;
}
