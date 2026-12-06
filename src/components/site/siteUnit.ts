"use client";

// The home page's kg / lb switch, shared by the hero lifter and the "Try it" set card so both flip together.
// The server draws kilograms; after the first paint a US English browser (or an earlier pick, kept on this device)
// switches to pounds.
import { useSyncExternalStore } from "react";

export type SiteUnit = "kg" | "lb";

const KEY = "liftsmith.site.unit";
const subs = new Set<() => void>();
let current: SiteUnit | null = null;

function initial(): SiteUnit {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "kg" || saved === "lb") return saved;
  } catch {}
  return typeof navigator !== "undefined" && navigator.language === "en-US" ? "lb" : "kg";
}

export function getSiteUnit(): SiteUnit {
  if (typeof window === "undefined") return "kg";
  return (current ??= initial());
}

export function setSiteUnit(u: SiteUnit): void {
  current = u;
  try {
    localStorage.setItem(KEY, u);
  } catch {}
  for (const f of subs) f();
}

function subscribe(f: () => void) {
  subs.add(f);
  return () => subs.delete(f);
}

export function useSiteUnit(): SiteUnit {
  return useSyncExternalStore(subscribe, getSiteUnit, () => "kg");
}
