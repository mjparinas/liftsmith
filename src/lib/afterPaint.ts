/**
 * Resolves once the browser has painted the current frame: the next animation frame, then a task after it.
 *
 * Heavy work started from a screen's mount effect (building a 3D figure) runs before that screen's first paint when
 * its code is already loaded, so the old screen stays frozen on screen until the work ends. Waiting for this first lets
 * the new screen show at once and the figure come in a moment later (speed.md "The Body tab's figure").
 */
export function afterPaint(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame !== "function") {
      setTimeout(resolve, 0);
      return;
    }
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}
