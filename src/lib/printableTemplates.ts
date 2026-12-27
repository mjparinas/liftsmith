// Blank printable templates drawn with the shared print sheet's styles, brand mark and QR code (printSheet.ts).
// The program sheets themselves are unchanged.
import { printablePath, type Printable, type PrintableBlock } from "@/content/printables";

import { BRAND } from "./brand";
import { brandMark, esc, PRINT_CSS, qrSvg } from "./printSheet";
import { SITE_URL } from "./site";

function blockHtml(b: PrintableBlock): string {
  if (b.kind === "lines") {
    return `<section class="pt-lines"><h3>${esc(b.title)}</h3>${'<div class="pt-line"></div>'.repeat(b.lines)}</section>`;
  }
  if (b.kind === "days") {
    const days = Array.from(
      { length: b.days },
      (_, i) => `<li><div class="pt-day"><strong>Day ${i + 1}</strong><span class="pt-box"></span></div></li>`,
    ).join("");
    return `<ol class="pt-days">${days}</ol>`;
  }
  const cols = b.columns.length;
  const head = b.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join("");
  const widths = b.widths.map((w) => `<col style="width:${w}%">`).join("");
  let body = "";
  if (b.dateRow) body += `<tr><th scope="row">${esc(b.dateRow)}</th>${"<td></td>".repeat(cols - 1)}</tr>`;
  if (b.group) {
    const { labels, each } = b.group;
    for (const label of labels) {
      for (let i = 0; i < each; i++) {
        body += `<tr${i === 0 ? ' class="pt-first"' : ""}>${i === 0 ? `<th scope="rowgroup" rowspan="${each}">${esc(label)}</th>` : ""}${"<td></td>".repeat(cols - 1)}</tr>`;
      }
    }
  } else {
    for (const row of b.rows) {
      body += row ? `<tr><th scope="row">${esc(row)}</th>${"<td></td>".repeat(cols - 1)}</tr>` : `<tr>${"<td></td>".repeat(cols)}</tr>`;
    }
  }
  return `<div class="ps-day pt-table${b.tall ? " pt-tall" : ""}" role="region" aria-label="${esc(b.caption)}" tabindex="0"><table><caption class="pt-sr">${esc(b.caption)}</caption><colgroup>${widths}</colgroup><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** The template as one sheet of paper: the preview on the page and exactly what prints. */
export function printableHtml(p: Printable): string {
  const url = `${SITE_URL}${printablePath(p.slug)}`;
  const shown = url.replace(/^https?:\/\//, "");
  const fields = p.fields.map((f) => `<div><dt>${esc(f)}</dt></div>`).join("");
  return `<article class="ps-sheet pt-sheet print-sheet pt-${esc(p.slug)}" lang="en" aria-label="${esc(p.name)} template">
<header class="ps-head"><div class="ps-brand">${brandMark("ps-mark", "pt-lg")}<span>${esc(BRAND.name)}</span></div><p class="ps-kicker">Printable template</p></header>
<h2 class="pt-title">${esc(p.name)}</h2><p class="ps-summary">${esc(p.sheetNote)}</p>
<dl class="ps-facts pt-facts">${fields}</dl>
<div class="ps-days pt-body">${p.blocks.map(blockHtml).join("")}</div>
<footer class="ps-foot">${qrSvg(`${url}?from=print`, "ps-qr", `QR code linking to the ${p.name} template on ${BRAND.name}`)}<div><p class="ps-scan">More free printable templates</p><p class="ps-url">${esc(shown)}</p></div></footer>
</article>`;
}

export const PRINTABLE_CSS = `${PRINT_CSS}
.pt-desk{background:#dfe4eb;border-radius:1rem;padding:1rem;overflow:hidden}
.pt-sheet{max-width:100%;color-scheme:light;box-shadow:0 10px 30px -12px rgb(11 18 32/.35)}
.pt-sheet .pt-title{margin:4mm 0 0;font-size:20pt;line-height:1.1;font-weight:800;letter-spacing:-.02em;color:var(--ink)}
.pt-facts{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(40mm,1fr));gap:3mm 6mm!important}
.pt-facts div{border-bottom:1px solid var(--dim);padding-bottom:3mm}
.pt-facts dt{font-size:8.5pt!important}
.pt-body{flex:1 1 auto}
.pt-sheet .pt-table table{table-layout:fixed}
.pt-sheet .pt-table thead th{white-space:normal;height:7mm;padding-top:1mm;padding-bottom:1mm}
.pt-sheet .pt-table th,.pt-sheet .pt-table td{height:8.5mm;padding-top:.6mm;padding-bottom:.6mm;overflow-wrap:break-word}
.pt-sheet .pt-tall th,.pt-sheet .pt-tall td{height:10.5mm}
.pt-sheet .pt-first>*{border-top-color:var(--dim)}
.pt-weekly-workout-log .pt-table th,.pt-weekly-workout-log .pt-table td{height:7.4mm}
.pt-personal-trainer-client-check-in .pt-table th,.pt-personal-trainer-client-check-in .pt-table td{height:10mm}
.pt-lines h3{margin:0;font-size:10pt;color:var(--blue);font-weight:700}
.pt-line{height:7mm;border-bottom:1px solid var(--line)}
.pt-days{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.5mm}
.pt-days li{border:1px solid var(--line);border-radius:1mm;min-height:28mm;padding:1.5mm;break-inside:avoid}
.pt-day{display:flex;justify-content:space-between;align-items:center;gap:1mm;font-size:8.5pt}
.pt-box{display:inline-block;width:3.2mm;height:3.2mm;border:1px solid var(--dim);border-radius:.5mm}
.pt-sheet .ps-foot{margin-top:4mm}
.pt-sheet .ps-qr{width:21mm;height:21mm}
.pt-sheet .ps-scan{font-size:10.5pt}
.pt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:760px){
.pt-desk{padding:.5rem}
.pt-sheet{width:100%;min-height:0;padding:16px}
.pt-sheet .pt-title{font-size:1.5rem}
.pt-sheet .pt-table{overflow-x:auto}
.pt-sheet .pt-table table{min-width:42rem;font-size:.875rem}
.pt-sheet .pt-table thead th{font-size:.75rem}
.pt-sheet .pt-table th,.pt-sheet .pt-table td{height:2.75rem}
.pt-facts{display:flex!important;flex-wrap:wrap}
.pt-facts div{flex:1 1 40%}
.pt-days{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pt-days li{min-height:4.5rem;padding:6px}
.pt-day{font-size:.75rem}
.pt-box{width:.75rem;height:.75rem}
}
.pt-table:focus-visible{outline:3px solid #1d4fc4;outline-offset:2px}
@media print{
@page{margin:12mm}
:root:has(.pt-sheet){color-scheme:light!important}
body:has(.pt-sheet) .pt-sheet{width:auto;max-width:none;min-height:248mm;margin:0!important;padding:0!important;border:0!important;zoom:var(--ps-zoom,1)}
body:has(.pt-sheet) .pt-sheet .pt-title{font-size:20pt}
body:has(.pt-sheet) .pt-sheet .pt-table{overflow:visible}
body:has(.pt-sheet) .pt-sheet .pt-table table{min-width:0;font-size:inherit}
body:has(.pt-sheet) .pt-sheet .pt-table thead th{font-size:7.5pt}
body:has(.pt-sheet) .pt-sheet .pt-table th,body:has(.pt-sheet) .pt-sheet .pt-table td{height:8.5mm;border-color:#8a94a3!important}
body:has(.pt-sheet) .pt-sheet .pt-tall th,body:has(.pt-sheet) .pt-sheet .pt-tall td{height:10.5mm}
body:has(.pt-sheet) .pt-weekly-workout-log .pt-table th,body:has(.pt-sheet) .pt-weekly-workout-log .pt-table td{height:7.4mm}
body:has(.pt-sheet) .pt-personal-trainer-client-check-in .pt-table th,body:has(.pt-sheet) .pt-personal-trainer-client-check-in .pt-table td{height:10mm}
body:has(.pt-sheet) .pt-sheet .pt-facts{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(40mm,1fr))}
body:has(.pt-sheet) .pt-sheet .pt-days{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:1.5mm}
body:has(.pt-sheet) .pt-sheet .pt-days li{min-height:28mm;padding:1.5mm;border-color:#8a94a3!important}
body:has(.pt-sheet) .pt-sheet .pt-day{font-size:8.5pt}
body:has(.pt-sheet) .pt-sheet .pt-box{width:3.2mm;height:3.2mm}
}
/* Measure the sheet as it prints, also on a phone (public/print.js). */
.ps-measure .pt-sheet .pt-title{font-size:20pt}
.ps-measure .pt-sheet .pt-table{overflow:visible}
.ps-measure .pt-sheet .pt-table table{min-width:0;font-size:inherit}
.ps-measure .pt-sheet .pt-table thead th{font-size:7.5pt}
.ps-measure .pt-sheet .pt-table th,.ps-measure .pt-sheet .pt-table td{height:8.5mm}
.ps-measure .pt-sheet .pt-tall th,.ps-measure .pt-sheet .pt-tall td{height:10.5mm}
.ps-measure .pt-weekly-workout-log .pt-table th,.ps-measure .pt-weekly-workout-log .pt-table td{height:7.4mm}
.ps-measure .pt-personal-trainer-client-check-in .pt-table th,.ps-measure .pt-personal-trainer-client-check-in .pt-table td{height:10mm}
.ps-measure .pt-sheet .pt-facts{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(40mm,1fr))}
.ps-measure .pt-sheet .pt-days{grid-template-columns:repeat(5,minmax(0,1fr));gap:1.5mm}
.ps-measure .pt-sheet .pt-days li{min-height:28mm;padding:1.5mm}
.ps-measure .pt-sheet .pt-day{font-size:8.5pt}
.ps-measure .pt-sheet .pt-box{width:3.2mm;height:3.2mm}
`;
