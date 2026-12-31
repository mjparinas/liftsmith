// The floating rest timer (docs/decisions/desktop-layout.md "Keyboard, search and the floating timer"): on the desktop
// web app, Float the timer on the rest card opens a small always-on-top window (Document Picture-in-Picture, Chrome and
// Edge) with the countdown, the next set, Skip rest and +30 s, so a lifter working in another window still sees rest run
// out. Browsers without it never show the button. The window closes when rest ends or the workout does.

interface PipApi {
  requestWindow(options?: { width?: number; height?: number }): Promise<Window>;
  window: Window | null;
}

/** The window's size in CSS pixels: room for the countdown, one line and two buttons. */
export const FLOAT_SIZE = { width: 280, height: 240 } as const;

const api = (w: object): PipApi | undefined => (w as { documentPictureInPicture?: PipApi }).documentPictureInPicture;

/** Whether this browser can float a window over the others. */
export function floatSupported(w: object | undefined = typeof window === "undefined" ? undefined : window): boolean {
  return !!w && "documentPictureInPicture" in w;
}

/**
 * The page's look in another document: every stylesheet (its rules where they can be read, else a link to it) and the
 * attributes on <html> that pick the theme, text size, colour-blind colours, contrast, Lean mode and the accent.
 */
export function copyLook(from: Document, to: Document): void {
  for (const sheet of Array.from(from.styleSheets)) {
    try {
      const style = to.createElement("style");
      style.textContent = Array.from(sheet.cssRules, (r) => r.cssText).join("\n");
      to.head.append(style);
    } catch {
      if (!sheet.href) continue;
      const link = to.createElement("link");
      link.rel = "stylesheet";
      link.href = sheet.href;
      to.head.append(link);
    }
  }
  for (const a of Array.from(from.documentElement.attributes)) to.documentElement.setAttribute(a.name, a.value);
}

/** Opens the floating window, which a browser allows only from a click, with the page's look. Null when unsupported. */
export async function openFloat(title: string): Promise<Window | null> {
  const pip = typeof window === "undefined" ? undefined : api(window);
  if (!pip) return null;
  const win = await pip.requestWindow({ ...FLOAT_SIZE });
  copyLook(document, win.document);
  win.document.title = title;
  return win;
}
