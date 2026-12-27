"use client";

// Prints the blank template shown on the page. Loads the same script as the program print pages (/print.js), which
// scales the sheet to one page; loading it here also works when the visitor arrives through a link inside the site.
import { useEffect } from "react";

type PrintWindow = Window & { liftsmithFitSheet?: () => number };

export function PrintableButton() {
  useEffect(() => {
    if ((window as PrintWindow).liftsmithFitSheet || document.querySelector('script[src="/print.js"]')) return;
    const script = document.createElement("script");
    script.src = "/print.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);
  return (
    <button
      type="button"
      data-print
      className="press btn-primary inline-flex min-h-12 items-center justify-center rounded-2xl px-6 font-semibold"
      onClick={() => {
        // Once /print.js has loaded it handles the click itself.
        if (!(window as PrintWindow).liftsmithFitSheet) window.print();
      }}
    >
      Print or save as PDF
    </button>
  );
}
