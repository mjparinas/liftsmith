// What the Bluetooth features (heart rate, the smart scale, gym machines) share.
import { isNative } from "./juice";

/** Bluetooth works here: native Bluetooth in the apps, Web Bluetooth in the browser (Chrome). */
export function bleSupported(): boolean {
  return isNative() || (typeof navigator !== "undefined" && "bluetooth" in navigator);
}

/** `p`, or a "timed out" error once `ms` has passed without an answer. */
export function within<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("timed out")), ms);
    p.then(
      (v) => {
        clearTimeout(id);
        resolve(v);
      },
      (e) => {
        clearTimeout(id);
        reject(e);
      },
    );
  });
}
