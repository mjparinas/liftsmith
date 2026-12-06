"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

import { replaceToolUrl, subscribeToolUrl, type ToolQuerySpec } from "@/lib/toolQuery";

/**
 * Keeps calculator inputs in the page URL (`replaceState`) and restores them on back/forward.
 * Snapshots are cached by the search string so `useSyncExternalStore` sees a stable reference
 * (a fresh object every read would loop: React error #185).
 */
export function useToolQuery<T>(spec: ToolQuerySpec<T>): readonly [T, (patch: Partial<T>) => void] {
  const cache = useRef<{ search: string; value: T }>({ search: "\0", value: spec.defaults });
  const getSnapshot = () => {
    const search = window.location.search;
    if (cache.current.search === search) return cache.current.value;
    const value = spec.parse(new URLSearchParams(search));
    cache.current = { search, value };
    return value;
  };
  const state = useSyncExternalStore(subscribeToolUrl, getSnapshot, () => spec.defaults);
  const set = useCallback(
    (patch: Partial<T>) => {
      const cur =
        window.location.search === cache.current.search ? cache.current.value : spec.parse(new URLSearchParams(window.location.search));
      replaceToolUrl(spec, { ...cur, ...patch });
    },
    [spec],
  );
  return [state, set] as const;
}
