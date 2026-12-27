// Shared bits for the browser scripts: a static server for out/, first-run onboarding, and checks.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

/** Chromium flags for pages that draw the 3D figure. SwiftShader gives headless Chromium WebGL anywhere; GPU=1 draws on
 * a Mac's own graphics chip instead, the same picture about ten times faster, for a full redraw of every still. */
export const GL_ARGS =
  process.env.GPU === "1"
    ? ["--use-gl=angle", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"]
    : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

/**
 * The day a screenshot run pretends it is: now, or SHOT_DAY=2026-11-18 for an ordinary week when today would put a
 * holiday card on every screen (the New Year challenge, the twelve days of lifting).
 */
export const shotDay = () => (process.env.SHOT_DAY ? new Date(`${process.env.SHOT_DAY}T12:00:00`) : new Date());

/** Serves the static export. Returns { url, close }. */
export function serve(dir = path.resolve("out")) {
  const srv = http.createServer((req, res) => {
    let p = path.join(dir, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
    if (!fs.existsSync(p)) {
      res.writeHead(404, { "content-type": "text/html" });
      return fs.createReadStream(path.join(dir, "404.html")).pipe(res);
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((r) => srv.listen(0, () => r({ url: `http://localhost:${srv.address().port}`, close: () => srv.close() })));
}

/** The base URL from argv[2], or a local server for out/. */
export async function base() {
  if (process.argv[2] && !process.argv[2].startsWith("--")) return { url: process.argv[2].replace(/\/$/, ""), close() {} };
  return serve();
}

/** Sign-in providers' scripts. Tests never reach them: they only allow our real origin, and a run must not
 * depend on someone else's servers. The stub leaves the buttons undrawn, which the app already handles. */
export const SIGN_IN_HOSTS = /^https:\/\/(accounts\.google\.com|appleid\.cdn-apple\.com)\//;

export function stubSignIn(ctx) {
  return ctx.route(SIGN_IN_HOSTS, (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
}

/**
 * Keep billing off for browser runs against the static export. Hitting production Stripe mid-run flips
 * `billing.live`, applyAccess moves a free lifter onto the fixed program, Today's readiness card goes away,
 * and the desktop side column no longer lines up with the plan (devices e2e, ±2 px).
 */
export function stubBilling(ctx) {
  return ctx.route("**/api/billing/**", (r) =>
    r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ live: false }) }),
  );
}

/** Fails the run on any console error or page crash. */
export function watchErrors(page, errors) {
  page.on("pageerror", (e) => errors.push(`pageerror: ${e}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
}

/** Runs the setup wizard; with `all` (the default) it then shows everything, see `showEverything`. */
export async function onboard(page, gym = /Commercial gym/, { all = true } = {}) {
  // Exact /^Continue$/ so "Continue with Apple/email" on the save step never matches (Playwright substring).
  await page.getByRole("button", { name: "Get started" }).click();
  await page.getByRole("button", { name: /^Continue$/ }).click();
  await page.getByRole("button", { name: gym }).click();
  const kg = page.getByRole("button", { name: /^Kilograms$/ });
  if ((await kg.count()) && (await kg.getAttribute("aria-pressed")) !== "true") await kg.click();
  await page.getByRole("button", { name: /^Continue$/ }).click();
  // Days → save (signed-in setup skips save and shows Start training on days).
  const daysContinue = page.getByRole("button", { name: /^Continue$/ });
  if (await daysContinue.count()) await daysContinue.click();
  await page.getByRole("button", { name: "Start training" }).click();
  await page.getByText("Today's workout").waitFor();
  if (all) await showEverything(page);
}

/**
 * Turns on Settings › Look and feel › Show everything, so a run sees the features a new lifter unlocks as they train
 * (docs/decisions/unlocks.md): the Awards and Friends tabs, quests, seasons, crates, the monthly challenge and Labs.
 */
export async function showEverything(page) {
  await page.evaluate(() => (location.hash = "#/settings/look"));
  await page.getByRole("switch", { name: /^Show everything/ }).click();
  await page.evaluate(() => (location.hash = "#/today"));
  await page.getByText("Today's workout").waitFor();
}

export function check(cond, msg, failures) {
  if (!cond) failures.push(msg);
  return cond;
}

export function finish(name, failures) {
  if (failures.length) {
    console.error(`✗ ${name}: ${failures.length} problem(s)\n  - ${failures.join("\n  - ")}`);
    process.exit(1);
  }
  console.log(`✓ ${name}`);
}
