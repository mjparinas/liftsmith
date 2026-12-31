// GET /gyms/, /gyms/<city>/ and /gyms/<city>/<gym>/ (rewritten here with ?city=&gym=): the website's gym pages, plain
// HTML with no scripts (except /gyms/'s map, gymsNear.ts) and their own strict CSP (src/server/gymPage.ts). Anything not found gets a noindex page. A visit
// with ?from=qr came from the gym's poster or stand and is counted (gymPosters.ts). /gyms/<city>/<gym>/report/ is the
// Report a problem form (GET shows it, POST sends it; gymReportPage.ts). Server build only.
import { gymFilterOf } from "@/lib/gymFilters";
import { addressKey } from "@/server/gymDirectory";
import { cityFilteredGyms, cityFilteredLinks } from "@/server/gymFiltered";
import { filteredCityHtml, filteredLinksHtml } from "@/server/gymFilteredPage";
import { cityHtml, goneHtml, GYM_GONE_HEADERS, GYM_PAGE_HEADERS, gymHtml, indexHtml, pageLang } from "@/server/gymPage";
import { mergedPath, reportPlace } from "@/server/gymPlaceReports";
import { cityPlaces, keptCities, movedCity, movedGym, placeBySlug } from "@/server/gymPlaces";
import { countScan } from "@/server/gymPosters";
import { publicPosterHtml } from "@/server/gymPrint";
import { GYM_REPORT_HEADERS, reportPageHtml, type ReportPageState } from "@/server/gymReportPage";
import { GYMS_INDEX_CSP } from "@/server/gymsNear";
import { clientIp } from "@/server/http";
import { cityTrainers } from "@/server/trainerDirectory";

/** /gyms/: an hour at the edge, then the old copy while a fresh one is drawn. */
const GYMS_INDEX_CACHE = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const lang = pageLang(req);
  const u = new URL(req.url).searchParams;
  const city = u.get("city");
  const gym = u.get("gym");
  const gone = () => new Response(goneHtml(lang), { status: 404, headers: GYM_GONE_HEADERS });
  // A page that moved when its city was fixed (gymPlaces.ts moveToCity): a permanent redirect, keeping ?from=qr.
  const moved = (to: string, poster = false) => {
    const qr = u.get("from") === "qr" ? "?from=qr" : "";
    return new Response(null, {
      status: 301,
      headers: { Location: `${to}${poster ? "poster/" : ""}${qr}`, "Cache-Control": "public, max-age=3600" },
    });
  };
  try {
    if (city && gym) {
      const p = await placeBySlug(city, gym);
      if (!p) {
        // A page that moved city (gym_moves), or a duplicate staff merged into another gym (gymPlaceReports.ts).
        const to = (await movedGym(city, gym)) ?? (await mergedPath(city, gym));
        if (to) return moved(to, u.get("poster") === "1");
        // /gyms/<city>/24-hour/ and /gyms/<city>/wheelchair-accessible/: a gym that already has the address keeps it.
        const filter = gymFilterOf(gym);
        if (filter && u.get("poster") !== "1" && u.get("report") !== "1") {
          const lists = await cityFilteredGyms(city);
          const current = lists.find((l) => l.filter === filter);
          if (!current) {
            // The whole city may have moved to another address.
            const movedTo = await movedCity(city);
            if (movedTo) {
              const target = (await cityFilteredGyms(movedTo.split("/")[2])).find((l) => l.filter === filter);
              if (target) return moved(target.path);
            }
            return gone();
          }
          if (current.path !== `/gyms/${city}/${gym}/`) return moved(current.path);
          return new Response(filteredCityHtml(city, current, lists, lang), { headers: GYM_PAGE_HEADERS });
        }
        return gone();
      }
      // /gyms/<city>/<gym>/report/: Report a problem with this page (gymReportPage.ts).
      if (u.get("report") === "1") return new Response(reportPageHtml(p, lang), { headers: GYM_REPORT_HEADERS });
      // /gyms/<city>/<gym>/poster/: the free poster and stand cards any gym prints itself (gymPrint.ts).
      if (u.get("poster") === "1") return new Response(publicPosterHtml({ ...p, placeName: p.name }, lang), { headers: GYM_GONE_HEADERS });
      // From the QR code on the gym's poster or stand (?from=qr): counted once per address a day, so never cached.
      const qr = u.get("from") === "qr";
      if (qr) await countScan(p.id, addressKey(clientIp(req))).catch(() => {});
      return new Response(gymHtml(p, await cityPlaces(city), lang), {
        headers: qr ? { ...GYM_PAGE_HEADERS, "Cache-Control": "private, no-store" } : GYM_PAGE_HEADERS,
      });
    }
    if (city) {
      const list = await cityPlaces(city);
      if (!list.length) {
        const to = await movedCity(city);
        return to ? moved(to) : gone();
      }
      const [trainers, filters] = await Promise.all([
        cityTrainers(city)
          .then((d) => d.people.length)
          .catch(() => 0),
        cityFilteredLinks(city, list).catch(() => []),
      ]);
      return new Response(cityHtml(city, list, lang, trainers, filteredLinksHtml(filters, lang)), { headers: GYM_PAGE_HEADERS });
    }
    // /gyms/ runs one script of our own (the map of the closest gyms), so it gets its own policy (gymsNear.ts). The city
    // list reads every gym row, so the server keeps it (keptCities) and the edge keeps the page an hour.
    return new Response(indexHtml(await keptCities(), lang), {
      headers: { ...GYM_PAGE_HEADERS, "Cache-Control": GYMS_INDEX_CACHE, "Content-Security-Policy": GYMS_INDEX_CSP },
    });
  } catch {
    return gone();
  }
}

// POST /gyms/<city>/<gym>/report/: the report form, sent without scripts. Answers with the same page, saying it was sent
// or what to fix. A filled-in hidden field (bots fill every box) is thanked and dropped.
export async function POST(req: Request) {
  const lang = pageLang(req);
  const u = new URL(req.url).searchParams;
  const city = u.get("city");
  const gym = u.get("gym");
  if (u.get("report") !== "1" || !city || !gym) return new Response(goneHtml(lang), { status: 404, headers: GYM_GONE_HEADERS });
  const p = await placeBySlug(city, gym).catch(() => null);
  if (!p) return new Response(goneHtml(lang), { status: 404, headers: GYM_GONE_HEADERS });
  const page = (state: ReportPageState, status = 200) =>
    new Response(reportPageHtml(p, lang, state), { status, headers: GYM_REPORT_HEADERS });
  const form = await req.formData().catch(() => null);
  if (!form) return page("failed", 400);
  if (String(form.get("site") ?? "")) return page("sent");
  const r = await reportPlace(addressKey(clientIp(req)), p.id, form.get("reason"), form.get("note")).catch(() => null);
  if (!r) return page("failed", 500);
  if (r.ok) return page("sent");
  return r.error === "reason" ? page("pick", 400) : r.error === "slow" ? page("slow", 429) : page("failed", 404);
}
