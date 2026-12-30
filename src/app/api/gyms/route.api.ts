// Find a gym near you (src/server/gymDirectory.ts, docs/decisions/gym-sharing.md). Server build only.
// GET ?lat=&lon=[&studios=1]: real gyms (gymPlaces.ts, official ones first) and listed setups near a position the
// app already rounded to about 1 km. Anyone, rate-limited. `gyms` stays as it was for older apps; `places` is new.
// POST {op}: visit (one anonymous visit for a gym's insights, signed out too), insights (the owner's view), publish, unpublish, mine, suggest (add a gym the map doesn't have), the claim ops (claimStart, claimVerify, claimPoster, owned, edit, release), gymClub and
// the poster ops (posters, posterStatus)
// need a signed-in account; added, report and placeReport (a problem with a real gym's page) work signed out too. Round 3 (gymExtras.ts): issue, issueFixed and
// issues (equipment problems) work signed out; news, newsDelete, extras (the owner's view), trainer, trainerLeave,
// trainerGyms and trainerDecide need an account. Classes (gymClasses.ts): classSave and classDelete need an account. Staff (gymStaff.ts): staff, staffInvite, staffCancel, staffPreview,
// staffJoin, staffRemove and staffLeave need an account.
import { hasDb, preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import { resendMail, sessionOf } from "@/server/accounts";
import { rateLimit } from "@/server/db";
import { keptChainPage } from "@/server/gymChains";
import { claimWithPosterCode, editGym, ownedGyms, releaseGym, startClaim, verifyClaim } from "@/server/gymClaims";
import { deleteClass, saveClass } from "@/server/gymClasses";
import { added, addressKey, LIMITS, mine, nearby, publish, report, unpublish } from "@/server/gymDirectory";
import {
  decideTrainer,
  deleteNews,
  fixIssue,
  issuesOf,
  joinAsTrainer,
  leaveAsTrainer,
  myTrainerGyms,
  ownerExtras,
  postNews,
  reportIssue,
} from "@/server/gymExtras";
import { countVisit, gymInsights } from "@/server/gymInsights";
import { areaMapPath } from "@/server/gymMedia";
import { mergedPath, mergedTarget, reportPlace } from "@/server/gymPlaceReports";
import { closestPlaces, isPlaceId, joinPlace, movedGym, nearbyPlaces, placeById, placeBySlug, suggestPlace } from "@/server/gymPlaces";
import { countScan, latestOrder, requestPosters } from "@/server/gymPosters";
import { closestReply, ipSpot, visitorClock } from "@/server/gymsNear";
import { cancelInvite, invitePreview, inviteStaff, joinStaff, removeStaff, staffOf } from "@/server/gymStaff";
import { clientIp } from "@/server/http";
import { gymClubStart } from "@/server/social";

export const OPTIONS = preflight;

export async function GET(req: Request) {
  if (!hasDb()) return reply(req, 503, { error: "The gym list isn't set up yet." });
  const u = new URL(req.url).searchParams;
  const allowed = rateLimit(`gyms:search:${clientIp(req)}`, LIMITS.searchesPerHour, 3_600_000);
  // ?place=<id>: one real gym, for its page in the app (GymPlace.tsx, the QR code's target).
  if (u.has("place")) {
    const [ok, found] = await Promise.all([allowed, placeById(u.get("place"))]);
    if (!ok) return reply(req, 429, { error: "slow" });
    // A gym staff merged into another (gymPlaceReports.ts) opens the gym it was merged into.
    const merged = found || !isPlaceId(u.get("place")) ? null : await mergedTarget(u.get("place")!);
    const place = found ?? (merged ? await placeById(merged) : null);
    return place ? reply(req, 200, { place }) : reply(req, 404, { error: "gone" });
  }
  // ?city=<slug>&gym=<slug>[&qr=1]: one real gym by its website address, for a /gyms/<city>/<gym>/ link that opened
  // the app (Android App Links, src/lib/appLinks.ts). A page that moved city or was merged opens the gym it went to,
  // and a link from the gym's poster QR code (?from=qr on the page) is counted as a scan, as the page would have.
  if (u.has("city") && u.has("gym")) {
    const [ok, found] = await Promise.all([allowed, placeBySlug(u.get("city"), u.get("gym"))]);
    if (!ok) return reply(req, 429, { error: "slow" });
    let place = found;
    if (!place) {
      const city = u.get("city")!;
      const gym = u.get("gym")!;
      const to = (await movedGym(city, gym)) ?? (await mergedPath(city, gym));
      const m = to ? /^\/gyms\/([^/]+)\/([^/]+)\/$/.exec(to) : null;
      place = m ? await placeBySlug(m[1], m[2]) : null;
    }
    if (place && u.get("qr") === "1") await countScan(place.id, addressKey(clientIp(req))).catch(() => {});
    return place ? reply(req, 200, { place }) : reply(req, 404, { error: "gone" });
  }
  // ?chain=<slug>: a gym chain and every branch, for its page in the app (GymChain.tsx; gymChains.ts).
  if (u.has("chain")) {
    const [ok, page] = await Promise.all([allowed, keptChainPage(u.get("chain") ?? "")]);
    if (!ok) return reply(req, 429, { error: "slow" });
    return page ? reply(req, 200, page) : reply(req, 404, { error: "gone" });
  }
  // ?closest=1[&lat=&lon=]: the ten gyms closest to the visitor for the website's /gyms/ map (gymsNear.ts). Without a
  // position from the browser it goes by the rough spot Vercel works out from the visitor's address. &tz= (the browser's
  // time zone) adds whether each gym is open now on the visitor's clock.
  if (u.has("closest")) {
    const asked = u.has("lat") && u.has("lon") ? { lat: Number(u.get("lat")), lon: Number(u.get("lon")), from: "device" as const } : null;
    const spot = asked ?? ipSpot(req.headers);
    const [ok, places] = await Promise.all([allowed, spot ? closestPlaces(spot.lat, spot.lon) : Promise.resolve([])]);
    if (!ok) return reply(req, 429, { error: "slow" });
    if (!places) return reply(req, 400, { error: "Bad request." });
    const res = reply(req, 200, closestReply(spot, places, visitorClock(u.get("tz"))));
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  const lat = Number(u.get("lat") ?? NaN);
  const lon = Number(u.get("lon") ?? NaN);
  // The limit, the listed setups and the real gyms in one go: each is a trip to the database, and one after another
  // they were most of the wait (2026-11-13, "Find a gym near me feels slow").
  const [ok, gyms, places] = await Promise.all([allowed, nearby(lat, lon), nearbyPlaces(lat, lon, { studios: u.get("studios") === "1" })]);
  if (!ok) return reply(req, 429, { error: "slow" });
  if (!gyms || !places) return reply(req, 400, { error: "Bad request." });
  // The same rounded spot asked again within two minutes (a second tap, the setup wizard then Gyms) comes from the
  // phone's own cache. Private, because the answer carries the CORS header for the asking app.
  const res = reply(req, 200, {
    gyms,
    places,
    map: areaMapPath(
      places.map((p) => p.id),
      { lat, lon },
    ),
  });
  res.headers.set("Cache-Control", "private, max-age=120");
  return res;
}

export async function POST(req: Request) {
  if (!hasDb()) return reply(req, 503, { error: "The gym list isn't set up yet." });
  const body = await readJson(req, 24_000);
  if (!body || typeof body !== "object") return reply(req, 400, { error: "Bad request." });
  const b = body as Record<string, unknown>;
  // Equipment problems: anyone who trains there can report one or say it works again (gymExtras.ts).
  if (b.op === "issue" || b.op === "issueFixed" || b.op === "issues") {
    const s = await sessionOf(req).catch(() => null);
    const who = s ? `acc:${s.accountId}` : addressKey(clientIp(req));
    if (b.op === "issues") {
      if (!(await rateLimit(`gyms:issues:${who}`, 120, 3_600_000))) return reply(req, 429, { error: "slow" });
      return isPlaceId(b.place) ? reply(req, 200, { issues: await issuesOf(b.place) }) : reply(req, 400, { error: "Bad request." });
    }
    if (b.op === "issueFixed") {
      if (!(await rateLimit(`gyms:fixed:${who}`, 30, 86_400_000))) return reply(req, 429, { error: "slow" });
      return (await fixIssue(who, b.place, b.id)) ? reply(req, 200, { ok: true }) : reply(req, 404, { error: "gone" });
    }
    const r = await reportIssue(who, b);
    if (r.ok) return reply(req, 200, r);
    return reply(req, r.error === "slow" ? 429 : r.error === "gone" ? 404 : 400, { error: r.error });
  }
  // One anonymous visit when a workout ends at a real gym, for its owner's insights (gymInsights.ts). Signed out, the
  // install counts instead of the account.
  if (b.op === "visit") {
    const s = await sessionOf(req).catch(() => null);
    const install = typeof b.install === "string" && /^[\w-]{8,64}$/.test(b.install) ? b.install : "";
    if (!s && !install) return reply(req, 400, { error: "Bad request." });
    if (!(await rateLimit(`gyms:visit:${clientIp(req)}`, 60, 86_400_000))) return reply(req, 429, { error: "slow" });
    const r = await countVisit(s ? `acc:${s.accountId}` : `install:${install}`, b.visit);
    return r.ok ? reply(req, 200, r) : reply(req, r.error === "slow" ? 429 : 400, { error: r.error });
  }
  // A problem with a real gym's page (wrong details, closed, listed twice, not a gym), for staff (gymPlaceReports.ts).
  if (b.op === "placeReport") {
    const s = await sessionOf(req).catch(() => null);
    const r = await reportPlace(s ? `acc:${s.accountId}` : addressKey(clientIp(req)), b.place, b.reason, b.note);
    if (r.ok) return reply(req, 200, { ok: true });
    return reply(req, r.error === "slow" ? 429 : r.error === "gone" ? 404 : 400, { error: r.error });
  }
  if (b.op === "added" || b.op === "report") {
    const s = await sessionOf(req).catch(() => null);
    const who = s ? `acc:${s.accountId}` : addressKey(clientIp(req));
    if (!(await rateLimit(`gyms:${b.op}:${who}`, 30, 3_600_000))) return reply(req, 429, { error: "slow" });
    if (b.op === "added") {
      if (b.id !== undefined) await added(who, b.id);
      if (b.place !== undefined) await joinPlace(who, b.place);
      return reply(req, 200, { ok: true });
    }
    return (await report(who, b.id, b.reason)) ? reply(req, 200, { ok: true }) : reply(req, 400, { error: "Bad request." });
  }
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  switch (b.op) {
    case "publish": {
      const r = await publish(s.accountId, b);
      if (r.ok) return reply(req, 200, { id: r.id });
      return reply(req, r.error === "slow" ? 429 : r.error === "full" ? 409 : 400, { error: r.error });
    }
    case "unpublish":
      await unpublish(s.accountId, b.localId);
      return reply(req, 200, { ok: true });
    case "mine":
      return reply(req, 200, { gyms: await mine(s.accountId) });
    // A gym the map doesn't have, checked by staff before it shows (gymPlaces.ts suggestPlace).
    case "suggest": {
      const r = await suggestPlace(s.accountId, b);
      if (r.ok) return reply(req, 200, r);
      return reply(req, r.error === "slow" ? 429 : r.error === "exists" ? 409 : 400, { error: r.error });
    }
    // Claiming a gym and keeping its details (src/server/gymClaims.ts, docs/decisions/gyms.md step 3).
    case "claimStart": {
      const r = await startClaim(s.accountId, b, resendMail());
      if (r.ok) return reply(req, 200, r);
      const status = r.error === "slow" ? 429 : r.error === "taken" || r.error === "full" ? 409 : r.error === "mail" ? 502 : 400;
      return reply(req, status, { error: r.error });
    }
    case "claimVerify":
    case "claimPoster": {
      const r =
        b.op === "claimVerify" ? await verifyClaim(s.accountId, b.claim, b.code) : await claimWithPosterCode(s.accountId, b.place, b.code);
      return r.ok ? reply(req, 200, r) : reply(req, r.error === "taken" ? 409 : 400, { error: r.error });
    }
    case "owned":
      return reply(req, 200, { gyms: await ownedGyms(s.accountId) });
    case "edit": {
      const r = await editGym(s.accountId, b);
      return r.ok ? reply(req, 200, { ok: true }) : reply(req, r.error === "owner" ? 403 : 400, { error: r.error });
    }
    case "release":
      return (await releaseGym(s.accountId, b.place)) ? reply(req, 200, { ok: true }) : reply(req, 403, { error: "owner" });
    // A free poster and table stand for the gym (src/server/gymPosters.ts, docs/decisions/gyms.md step 4).
    case "posters": {
      const r = await requestPosters(s.accountId, b);
      if (r.ok) return reply(req, 200, r);
      return reply(req, r.error === "slow" ? 429 : r.error === "owner" ? 403 : r.error === "open" ? 409 : 400, { error: r.error });
    }
    // The gym's own club and weekly leaderboard, started by its owner (social.ts gymClubStart).
    case "gymClub": {
      const r = await gymClubStart(s.accountId, b.place);
      return reply(req, r.code, r.body);
    }
    // The owner's announcements, problem reports and trainers (gymExtras.ts).
    case "extras": {
      const r = await ownerExtras(s.accountId, b.place);
      return r ? reply(req, 200, r) : reply(req, 403, { error: "owner" });
    }
    case "news": {
      const r = await postNews(s.accountId, b.place, b.text);
      if (r.ok) return reply(req, 200, r);
      return reply(req, r.error === "owner" ? 403 : r.error === "slow" ? 429 : 400, { error: r.error });
    }
    // The gym's weekly class schedule (gymClasses.ts): the owner or staff add, change and remove classes.
    case "classSave": {
      const r = await saveClass(s.accountId, b.place, b.cls);
      if (r.ok) return reply(req, 200, { cls: r.cls });
      const status = r.error === "owner" ? 403 : r.error === "slow" ? 429 : r.error === "gone" ? 404 : r.error === "full" ? 409 : 400;
      return reply(req, status, { error: r.error });
    }
    case "classDelete":
      return (await deleteClass(s.accountId, b.place, b.id)) ? reply(req, 200, { ok: true }) : reply(req, 404, { error: "gone" });
    // How lifters use the gym: lifters, busy hours, equipment, open problems (gymInsights.ts), for its owner and staff.
    case "insights": {
      const r = await gymInsights(s.accountId, b.place);
      return r ? reply(req, 200, { insights: r }) : reply(req, 403, { error: "owner" });
    }
    case "newsDelete":
      return (await deleteNews(s.accountId, b.place, b.id)) ? reply(req, 200, { ok: true }) : reply(req, 404, { error: "gone" });
    case "trainer": {
      const r = await joinAsTrainer(s.accountId, b);
      if (r.ok) return reply(req, 200, r);
      return reply(req, r.error === "gone" ? 404 : r.error === "coach" || r.error === "minor" ? 403 : r.error === "full" ? 409 : 400, {
        error: r.error,
      });
    }
    case "trainerLeave":
      await leaveAsTrainer(s.accountId, b.place);
      return reply(req, 200, { ok: true });
    case "trainerGyms":
      return reply(req, 200, { gyms: await myTrainerGyms(s.accountId) });
    case "trainerDecide":
      return (await decideTrainer(s.accountId, b.place, b.code, b.approve === true))
        ? reply(req, 200, { ok: true })
        : reply(req, 403, { error: "owner" });
    // Staff accounts (src/server/gymStaff.ts): the owner invites people to manage the gym with them.
    case "staff": {
      const r = await staffOf(s.accountId, b.place);
      return r ? reply(req, 200, r) : reply(req, 403, { error: "owner" });
    }
    case "staffInvite": {
      const r = await inviteStaff(s.accountId, b.place);
      if (r.ok) return reply(req, 200, r);
      return reply(req, r.error === "owner" ? 403 : r.error === "slow" ? 429 : 409, { error: r.error });
    }
    case "staffCancel":
      return (await cancelInvite(s.accountId, b.place, b.code)) ? reply(req, 200, { ok: true }) : reply(req, 404, { error: "gone" });
    case "staffPreview": {
      const r = await invitePreview(b.code);
      return r ? reply(req, 200, r) : reply(req, 404, { error: "gone" });
    }
    case "staffJoin": {
      const r = await joinStaff(s.accountId, b.code, b.name);
      if (r.ok) return reply(req, 200, r);
      const status = r.error === "gone" ? 404 : r.error === "slow" ? 429 : r.error === "owner" || r.error === "full" ? 409 : 400;
      return reply(req, status, { error: r.error });
    }
    case "staffRemove":
    case "staffLeave":
      return (await removeStaff(s.accountId, b.place, b.op === "staffRemove" ? (b.id ?? "") : undefined))
        ? reply(req, 200, { ok: true })
        : reply(req, 404, { error: "gone" });
    case "posterStatus":
      return reply(req, 200, { order: await latestOrder(s.accountId, b.place) });
    default:
      return reply(req, 400, { error: "Unknown op." });
  }
}
