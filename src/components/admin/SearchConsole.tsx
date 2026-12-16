"use client";

// The Traffic tab's Google Search section (ported from Gradelings' Traffic tab): clicks, times shown, click rate and
// position against the period before, by day, the top searches and pages, searches close to page one that rarely
// get clicked (the ones worth a better title), and the sitemaps. Read on the server; the page only gets numbers.
import { nearMisses, pathOf, type SearchReport } from "@/lib/searchConsole";

import { BarList, Card, fmtInt, Table } from "./charts";
import { COLUMNS, DailyChart, rowsTable, SearchSection, SearchTiles, shortDate } from "./SearchParts";
import { ago } from "./time";

function Report({ r }: { r: SearchReport }) {
  const t = r.totals;
  const p = r.previous;
  const misses = nearMisses(r.queries);
  return (
    <>
      <SearchTiles engine="Google" now={t} before={p} hasPosition={!!t.impressions} hadPosition={!!p.impressions} />
      <Card title="Google search by day" subtitle={`${shortDate(r.start)} to ${shortDate(r.end)}. ${r.site}`}>
        <DailyChart engine="Google" daily={r.daily} />
      </Card>
      <Card
        title="Worth a better title"
        subtitle="Searches where we show on page one or two (position 4 to 20) but under 3% click. A clearer title and description, or a page that answers the search more directly, turns these into clicks."
      >
        <Table
          columns={["Search", ...COLUMNS]}
          rows={rowsTable(misses, (k) => k)}
          empty="Nothing here: no search is shown often enough near the top without clicks."
        />
      </Card>
      <Card title="Top searches" subtitle="What people typed, most clicks first.">
        <Table columns={["Search", ...COLUMNS]} rows={rowsTable(r.queries.slice(0, 10), (k) => k)} empty="No searches with clicks yet." />
      </Card>
      <Card title="Top pages from Google" subtitle="Pages people reached from Google, most clicks first.">
        <Table columns={["Page", ...COLUMNS]} rows={rowsTable(r.pages, pathOf)} empty="No pages with clicks yet." />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Countries" subtitle="Clicks from Google.">
          <BarList rows={r.countries.map((c) => ({ key: c.key.toUpperCase(), n: c.clicks }))} empty="No clicks yet." />
        </Card>
        <Card title="Devices" subtitle="Clicks from Google.">
          <BarList
            rows={r.devices.map((c) => ({ key: c.key.charAt(0) + c.key.slice(1).toLowerCase(), n: c.clicks }))}
            empty="No clicks yet."
          />
        </Card>
      </div>
      <Card title="Sitemaps" subtitle="When Google last read each one.">
        {r.sitemaps.length === 0 ? (
          <p className="text-sm text-muted">
            No sitemap submitted yet. Submit https://www.getliftsmith.com/sitemap.xml in Search Console so Google finds every exercise and
            guide page.
          </p>
        ) : (
          <ul className="text-sm">
            {r.sitemaps.map((m) => (
              <li key={m.path} className="break-all border-t border-line py-2 first:border-0">
                <span className="font-semibold">{pathOf(m.path)}</span>: {fmtInt(m.submitted)} pages listed, read{" "}
                {m.lastDownloaded ? ago(m.lastDownloaded) : "not yet"}
                {m.errors > 0 && <span className="font-semibold text-bad"> · {fmtInt(m.errors)} errors</span>}
                {m.warnings > 0 && <span className="text-warn"> · {fmtInt(m.warnings)} warnings</span>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

/** Google Search Console for the panel's period. Search Console keeps 16 months, so every period works. */
export function SearchConsole({ days }: { days: number }) {
  return (
    <SearchSection<SearchReport>
      days={days}
      api="/api/admin/search/"
      id="search-h"
      title="Google Search"
      source="Search Console"
      about="From Google Search Console. Google's numbers settle a few days late, so the period ends three days ago."
      report={(r) => <Report r={r} />}
    />
  );
}
