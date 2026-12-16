"use client";

// The Traffic tab's Bing section, under Google's: clicks, times shown, click rate and position against the period
// before, by day, the searches near the top that rarely get clicked, and the top searches and pages. Bing's index
// also feeds DuckDuckGo, Yahoo and ChatGPT search, so this is most of the searches that aren't Google. Read on the
// server (src/server/bing.ts); the page only gets numbers.
import type { BingReport } from "@/lib/bing";
import { nearMisses, pathOf } from "@/lib/searchConsole";

import { Card, Table } from "./charts";
import { COLUMNS, DailyChart, rowsTable, SearchSection, SearchTiles, shortDate } from "./SearchParts";

function Report({ r }: { r: BingReport }) {
  const t = r.totals;
  const p = r.previous;
  const misses = nearMisses(r.queries);
  const partly = r.firstDay && r.firstDay > r.start;
  return (
    <>
      <SearchTiles engine="Bing" now={t} before={p} hasPosition={!!t.position} hadPosition={!!p.position} />
      <Card
        title="Bing search by day"
        subtitle={`${shortDate(r.start)} to ${shortDate(r.end)}. ${r.site}${partly ? `. Bing has numbers from ${shortDate(r.firstDay ?? r.start)} on.` : ""}`}
      >
        <DailyChart engine="Bing" daily={r.daily} />
      </Card>
      <Card
        title="Worth a better title on Bing"
        subtitle="Searches where we show on page one or two (position 4 to 20) but under 3% click. Bing reports searches by week, so this covers the weeks that end in the period."
      >
        <Table
          columns={["Search", ...COLUMNS]}
          rows={rowsTable(misses, (k) => k)}
          empty="Nothing here: no search is shown often enough near the top without clicks."
        />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Top searches on Bing" subtitle="What people typed, most clicks first.">
          <Table columns={["Search", ...COLUMNS]} rows={rowsTable(r.queries.slice(0, 10), (k) => k)} empty="No searches yet." />
        </Card>
        <Card title="Top pages from Bing" subtitle="Pages people reached from Bing, most clicks first.">
          <Table columns={["Page", ...COLUMNS]} rows={rowsTable(r.pages, pathOf)} empty="No pages yet." />
        </Card>
      </div>
    </>
  );
}

/** Bing Webmaster Tools for the panel's period. Bing keeps about six months, so a year shows what there is. */
export function BingSearch({ days }: { days: number }) {
  return (
    <SearchSection<BingReport>
      days={days}
      api="/api/admin/bing/"
      id="bing-h"
      title="Bing Search"
      source="Bing Webmaster Tools"
      className="pt-4"
      about="From Bing Webmaster Tools. Bing also powers DuckDuckGo, Yahoo and ChatGPT search. New and changed pages are sent to Bing each day through IndexNow."
      report={(r) => <Report r={r} />}
    />
  );
}
