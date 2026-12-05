// The AI assistant connection (docs/decisions/ai-assistant.md): who may connect, the OAuth flow, the token rules, and
// the MCP endpoint's checks. The database is a real one (libsql in memory); Pro is the one thing stubbed.
import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pro = vi.hoisted(() => ({ on: new Set<string>() }));
vi.mock("./access", async (orig) => ({
  ...(await orig<typeof import("./access")>()),
  accessFor: async (accountId: string) => ({ pro: pro.on.has(accountId), via: pro.on.has(accountId) ? "web" : null, sub: null }),
}));

const { deleteAccount, sessionOf } = await import("./accounts");
const { authorize, decide, disconnect, linkOf, linksOf, pkceOk, revoke, token, MAX_LINKS, ACCESS_MS } = await import("./assistantAuth");
const { checkClientDoc, clientUrl, privateAddress, redirectMatches } = await import("./assistantClient");
const { shareable } = await import("./assistantData");
const { handleMcp, PER_HOUR } = await import("./assistantMcp");
const { planFor, cleanPlan } = await import("./assistantPlan");
const { TOOLS } = await import("./assistantTools");
const { query, resetDb, run } = await import("./db");

const NOW = Date.UTC(2026, 11, 4, 15);
const ORIGIN = "https://liftsmith.test";
const CLIENT = "https://assistant.example.com/oauth/metadata.json";
const REDIRECT = "https://assistant.example.com/api/callback";
const DOC = { client_id: CLIENT, client_name: "Helper", redirect_uris: [REDIRECT], token_endpoint_auth_method: "none" };
const VERIFIER = "v".repeat(43) + "erifier-for-tests";
const CHALLENGE = createHash("sha256").update(VERIFIER).digest("base64url");
const fetchDoc = async () => DOC;

async function account(id: string, opts: { pro?: boolean; birthYear?: number } = {}) {
  await run("INSERT INTO accounts (id, email, created_at, last_seen) VALUES (?, ?, ?, ?)", [id, `${id}@example.com`, NOW, NOW]);
  if (opts.pro !== false) pro.on.add(id);
  await run("INSERT INTO sync_records (account_id, key, body, updated_at) VALUES (?, 'profile', ?, ?)", [
    id,
    JSON.stringify({ unit: "kg", birthYear: opts.birthYear ?? 1990, name: "Secret Name" }),
    NOW,
  ]);
}

let seq = 0;
async function event(accountId: string, e: Record<string, unknown>) {
  const ev = { id: `e${++seq}`, at: NOW - 86_400_000, ...e };
  await run("INSERT INTO sync_events (account_id, id, at, body, session) VALUES (?, ?, ?, ?, 'device')", [
    accountId,
    ev.id,
    ev.at,
    JSON.stringify(ev),
  ]);
}

async function workout(accountId: string, at = NOW - 86_400_000) {
  const sessionId = `s${++seq}`;
  await event(accountId, { type: "sessionStart", at, sessionId, gymId: "g1", minutes: 45 });
  for (let i = 0; i < 3; i++)
    await event(accountId, { type: "set", at: at + (i + 1) * 60_000, sessionId, exerciseId: "bench", weight: 80, reps: 8, rir: 2 });
  await event(accountId, { type: "sessionEnd", at: at + 300_000, sessionId, seconds: 300 });
}

/** Authorize, consent and trade the code: the tokens an assistant ends up with. */
async function connect(accountId: string, opt: { body?: boolean; recovery?: boolean; injuries?: boolean } = {}, client = CLIENT) {
  const p = new URLSearchParams({
    client_id: client,
    redirect_uri: REDIRECT,
    response_type: "code",
    state: "st",
    code_challenge: CHALLENGE,
    code_challenge_method: "S256",
    resource: `${ORIGIN}/api/mcp/`,
  });
  const a = await authorize(p, ORIGIN, { fetchDoc: async () => ({ ...DOC, client_id: client }), now: NOW });
  if (a.kind !== "redirect") throw new Error(a.message);
  const id = a.url.split("/assistant-consent/")[1]!;
  const d = await decide(accountId, id, { allow: true, ...opt, tz: "America/Toronto" }, ORIGIN, NOW);
  if (!("redirect" in d)) throw new Error(d.error);
  const code = new URL(d.redirect).searchParams.get("code")!;
  const t = await token(
    {
      grant_type: "authorization_code",
      code,
      client_id: client,
      redirect_uri: REDIRECT,
      code_verifier: VERIFIER,
      resource: `${ORIGIN}/api/mcp/`,
    },
    ORIGIN,
    NOW,
  );
  if (t.status !== 200) throw new Error(JSON.stringify(t.body));
  return { ...t.body, code };
}

let rpcId = 0;
function mcp(body: unknown, bearer?: string, origin = ORIGIN) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (bearer) headers.authorization = `Bearer ${bearer}`;
  return handleMcp(new Request(`${origin}/api/mcp/`, { method: "POST", headers, body: JSON.stringify(body) }), origin, NOW);
}
const call = async (bearer: string, name: string, args: Record<string, unknown> = {}) => {
  const r = await mcp({ jsonrpc: "2.0", id: ++rpcId, method: "tools/call", params: { name, arguments: args } }, bearer);
  return (await r.json()) as { result?: { content: { text: string }[]; isError: boolean }; error?: { message: string } };
};

beforeEach(async () => {
  await resetDb();
  pro.on.clear();
});

describe("who an assistant says it is", () => {
  it("refuses private, loopback, link-local and reserved addresses", () => {
    for (const ip of [
      "10.0.0.1",
      "127.0.0.1",
      "169.254.169.254",
      "172.16.5.5",
      "192.168.1.1",
      "100.64.0.1",
      "0.0.0.0",
      "::1",
      "fe80::1",
      "fc00::1",
      "::ffff:10.0.0.1",
      "2002:a00:1::",
    ])
      expect(privateAddress(ip), ip).toBe(true);
    for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111"]) expect(privateAddress(ip), ip).toBe(false);
  });

  it("takes only an https address on a named host with a path as the client_id", () => {
    expect(clientUrl(CLIENT)).not.toBeNull();
    for (const bad of [
      "http://assistant.example.com/meta.json",
      "https://assistant.example.com/",
      "https://10.0.0.1/meta.json",
      "https://localhost/meta.json",
      "https://assistant.example.com:8443/meta.json",
      "https://user:pw@assistant.example.com/meta.json",
      "https://assistant.example.com/meta.json#x",
      "https://ASSISTANT.example.com/meta.json",
    ])
      expect(clientUrl(bad), bad).toBeNull();
  });

  it("needs the document to name itself and list where to go back to", () => {
    expect(typeof checkClientDoc({ ...DOC, client_id: "https://other.example.com/m.json" }, CLIENT)).toBe("string");
    expect(typeof checkClientDoc({ ...DOC, redirect_uris: ["javascript:alert(1)"] }, CLIENT)).toBe("string");
    expect(typeof checkClientDoc({ ...DOC, token_endpoint_auth_method: "private_key_jwt" }, CLIENT)).toBe("string");
    expect(checkClientDoc({ ...DOC, client_name: "Help‮er" }, CLIENT)).toMatchObject({ name: "Helper" });
  });

  it("matches redirects exactly, except any port back to the lifter's own computer", () => {
    expect(redirectMatches({ redirectUris: [REDIRECT] }, REDIRECT)).toBe(true);
    expect(redirectMatches({ redirectUris: [REDIRECT] }, `${REDIRECT}/x`)).toBe(false);
    expect(redirectMatches({ redirectUris: ["http://127.0.0.1/cb"] }, "http://127.0.0.1:5173/cb")).toBe(true);
    expect(redirectMatches({ redirectUris: ["http://127.0.0.1/cb"] }, "http://127.0.0.1:5173/other")).toBe(false);
  });

  it("never sends the browser to a redirect the document doesn't list", async () => {
    const p = new URLSearchParams({ client_id: CLIENT, redirect_uri: "https://evil.example.net/cb", response_type: "code" });
    expect(await authorize(p, ORIGIN, { fetchDoc, now: NOW })).toMatchObject({ kind: "page" });
  });

  it("requires PKCE S256", async () => {
    const p = new URLSearchParams({
      client_id: CLIENT,
      redirect_uri: REDIRECT,
      response_type: "code",
      code_challenge: CHALLENGE,
      code_challenge_method: "plain",
    });
    const r = await authorize(p, ORIGIN, { fetchDoc, now: NOW });
    expect(r.kind === "redirect" && new URL(r.url).searchParams.get("error")).toBe("invalid_request");
    expect(pkceOk(VERIFIER, CHALLENGE)).toBe(true);
    expect(pkceOk(`${VERIFIER}x`, CHALLENGE)).toBe(false);
  });
});

describe("connecting", () => {
  it("connects with training only unless the lifter turns more on", async () => {
    await account("a");
    const t = await connect("a");
    expect(t.scope).toBe("training");
    expect((await linksOf("a"))[0]).toMatchObject({ name: "Helper", host: "assistant.example.com", scopes: ["training"] });
  });

  it("refuses a lifter without Pro, a minor, and a sixth assistant", async () => {
    await account("free", { pro: false });
    await expect(connect("free")).rejects.toThrow("pro");
    await account("teen", { birthYear: 2011 });
    await expect(connect("teen")).rejects.toThrow("minor");
    await account("busy");
    for (let i = 0; i < MAX_LINKS; i++) await connect("busy", {}, `https://a${i}.example.com/m.json`);
    await expect(connect("busy", {}, "https://a9.example.com/m.json")).rejects.toThrow("full");
  });

  it("uses a code once; a second use withdraws what it gave", async () => {
    await account("a");
    const t = await connect("a");
    const again = await token(
      { grant_type: "authorization_code", code: t.code, client_id: CLIENT, redirect_uri: REDIRECT, code_verifier: VERIFIER },
      ORIGIN,
      NOW,
    );
    expect(again.status).toBe(400);
    expect(await (await mcp({ jsonrpc: "2.0", id: 1, method: "ping" }, t.access_token)).status).toBe(401);
  });

  it("rotates refresh tokens, and a reused one ends the link", async () => {
    await account("a");
    const t = await connect("a");
    const next = await token({ grant_type: "refresh_token", refresh_token: t.refresh_token, client_id: CLIENT }, ORIGIN, NOW + 1000);
    expect(next.status).toBe(200);
    const stolen = await token({ grant_type: "refresh_token", refresh_token: t.refresh_token, client_id: CLIENT }, ORIGIN, NOW + 2000);
    expect(stolen.status).toBe(400);
    expect(await linksOf("a")).toEqual([]);
    if (next.status === 200) expect((await mcp({ jsonrpc: "2.0", id: 1, method: "ping" }, next.body.access_token)).status).toBe(401);
  });

  it("refuses a refresh token from another client", async () => {
    await account("a");
    const t = await connect("a");
    expect(
      (await token({ grant_type: "refresh_token", refresh_token: t.refresh_token, client_id: "https://x.example.com/m.json" }, ORIGIN, NOW))
        .status,
    ).toBe(400);
  });

  it("revoking a refresh token ends the link", async () => {
    await account("a");
    const t = await connect("a");
    await revoke({ token: t.refresh_token, client_id: CLIENT });
    expect(await linksOf("a")).toEqual([]);
  });
});

describe("the two kinds of token never cross", () => {
  it("an assistant token is never an app session", async () => {
    await account("a");
    const t = await connect("a");
    const req = new Request(`${ORIGIN}/api/sync/`, { headers: { authorization: `Bearer ${t.access_token}` } });
    expect(await sessionOf(req, NOW)).toBeNull();
  });

  it("an app session is never an assistant token", async () => {
    await account("a");
    await run("INSERT INTO account_sessions (token_hash, account_id, created_at, expires_at, last_seen) VALUES (?, 'a', ?, ?, ?)", [
      createHash("sha256").update("session-token").digest("hex"),
      NOW,
      NOW + 86_400_000,
      NOW,
    ]);
    const req = new Request(`${ORIGIN}/api/mcp/`, { headers: { authorization: "Bearer session-token" } });
    expect(await linkOf(req, ORIGIN, NOW)).toBeNull();
  });

  it("a token is only good for the server it was issued for, and for an hour", async () => {
    await account("a");
    const t = await connect("a");
    const req = () => new Request(`${ORIGIN}/api/mcp/`, { headers: { authorization: `Bearer ${t.access_token}` } });
    expect(await linkOf(req(), ORIGIN, NOW)).not.toBeNull();
    expect(await linkOf(req(), "https://other.test", NOW)).toBeNull();
    expect(await linkOf(req(), ORIGIN, NOW + ACCESS_MS + 1)).toBeNull();
  });
});

describe("the MCP endpoint", () => {
  it("answers 401 naming where to sign in", async () => {
    const r = await mcp({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
    expect(r.status).toBe(401);
    expect(r.headers.get("www-authenticate")).toContain(`resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/api/mcp/"`);
  });

  it("lists only the tools the lifter allowed, every one read-only", async () => {
    await account("a");
    const t = await connect("a");
    const r = (await (await mcp({ jsonrpc: "2.0", id: 1, method: "tools/list" }, t.access_token)).json()) as {
      result: { tools: { name: string; annotations: { readOnlyHint: boolean; destructiveHint: boolean } }[] };
    };
    const names = r.result.tools.map((x) => x.name);
    expect(names).toContain("list_workouts");
    expect(names).not.toContain("get_injuries");
    expect(names).not.toContain("get_body_composition");
    expect(names).not.toContain("get_recovery");
    expect(r.result.tools.every((x) => x.annotations.readOnlyHint && !x.annotations.destructiveHint)).toBe(true);
    expect((await call(t.access_token, "get_injuries")).error).toBeDefined();
  });

  it("refuses a lifter who lost Pro, and keeps the link", async () => {
    await account("a");
    await workout("a");
    const t = await connect("a");
    pro.on.delete("a");
    const r = await call(t.access_token, "get_overview");
    expect(r.result?.isError).toBe(true);
    expect(r.result?.content[0]?.text).toContain("needs Pro");
    expect(await linksOf("a")).toHaveLength(1);
  });

  it("refuses a disconnected assistant", async () => {
    await account("a");
    const t = await connect("a");
    const [link] = await linksOf("a");
    await disconnect("a", link!.id);
    expect((await mcp({ jsonrpc: "2.0", id: 1, method: "ping" }, t.access_token)).status).toBe(401);
  });

  it("refuses a lifter who turns out to be under 18", async () => {
    await account("a");
    const t = await connect("a");
    await run("UPDATE sync_records SET body = ? WHERE account_id = 'a'", [JSON.stringify({ birthYear: 2012 })]);
    expect((await mcp({ jsonrpc: "2.0", id: 1, method: "ping" }, t.access_token)).status).toBe(403);
  });

  it("reads only its own lifter's training", async () => {
    await account("a");
    await account("b");
    await workout("a");
    for (let i = 0; i < 3; i++) await workout("b", NOW - (i + 2) * 86_400_000);
    const t = await connect("a");
    const r = await call(t.access_token, "list_workouts", { details: false });
    expect(r.result?.isError).toBe(false);
    const out = JSON.parse(r.result!.content[0]!.text) as { workouts: unknown[] };
    expect(out.workouts).toHaveLength(1);
    expect(r.result!.content[0]!.text).not.toContain("Secret Name");
  });

  it("stops at the hourly limit", async () => {
    await account("a");
    const t = await connect("a");
    for (let i = 0; i < PER_HOUR; i++) expect((await call(t.access_token, "get_weekly_sets")).result?.isError).toBe(false);
    const over = await call(t.access_token, "get_weekly_sets");
    expect(over.result?.isError).toBe(true);
    expect(over.result?.content[0]?.text).toContain("Too many requests");
  });

  it("no tool writes to the lifter's training", async () => {
    await account("a");
    await workout("a");
    await event("a", { type: "bodyweight", kg: 80, bodyFat: 18 });
    await event("a", { type: "injury", area: "shoulder", severity: 2 });
    const t = await connect("a", { body: true, recovery: true, injuries: true });
    const before = await query("SELECT * FROM sync_events ORDER BY seq");
    const records = await query("SELECT * FROM sync_records ORDER BY account_id, key");
    for (const tool of TOOLS) {
      const r = await call(t.access_token, tool.name, tool.name === "get_exercise_history" ? { exercise: "bench" } : {});
      expect(r.error, tool.name).toBeUndefined();
    }
    expect(await query("SELECT * FROM sync_events ORDER BY seq")).toEqual(before);
    expect(await query("SELECT * FROM sync_records ORDER BY account_id, key")).toEqual(records);
  });

  it("is gone with the account", async () => {
    await account("a");
    const t = await connect("a");
    await deleteAccount("a", async () => undefined);
    expect(await query("SELECT * FROM assistant_links")).toEqual([]);
    expect(await query("SELECT * FROM assistant_tokens")).toEqual([]);
    expect((await mcp({ jsonrpc: "2.0", id: 1, method: "ping" }, t.access_token)).status).toBe(401);
  });
});

describe("what an assistant may see", () => {
  const ev = (type: string, extra: Record<string, unknown> = {}) => ({ type, id: "x", at: NOW, ...extra });

  it("never shares food, photos, the cycle, pregnancy or anything not on the list", () => {
    for (const type of ["food", "photo", "cycle", "period", "pregnancy", "message", "unknownThing"])
      expect(shareable(ev(type), ["training", "body", "recovery", "injuries"]), type).toBeNull();
    expect(shareable(ev("health", { metric: "food" }), ["training", "recovery"])).toBeNull();
  });

  it("keeps body fat, recovery and injuries behind their opt-ins", () => {
    expect(shareable(ev("bodyweight", { kg: 80, bodyFat: 18 }), ["training"])).not.toHaveProperty("bodyFat");
    expect(shareable(ev("bodyweight", { kg: 80, bodyFat: 18 }), ["training", "body"])).toHaveProperty("bodyFat", 18);
    expect(shareable(ev("measure"), ["training"])).toBeNull();
    expect(shareable(ev("health", { metric: "hrv" }), ["training"])).toBeNull();
    expect(shareable(ev("health", { metric: "hrv" }), ["training", "recovery"])).not.toBeNull();
    expect(shareable(ev("injury"), ["training"])).toBeNull();
    expect(shareable(ev("set", { injuryPct: 0.8 }), ["training"])).not.toHaveProperty("injuryPct");
  });

  it("drops the reasons that name an injury, and the readiness reason, without their opt-ins", () => {
    const plan = cleanPlan({
      source: "adaptive",
      unit: "kg",
      call: "recover",
      callWhy: "Low readiness: short sleep",
      sharedNote: "Lighter for your shoulder",
      items: [
        { exercise: "Bench press", sets: 3, reps: 8, weight: 60, restSec: 120, why: "Lighter for your shoulder", injury: true },
        { exercise: "Squat", sets: 3, reps: 5, weight: 100, restSec: 180, why: "Legs are fresh" },
      ],
    })!;
    const cut = planFor(plan, ["training"]);
    expect(cut.callWhy).toBeUndefined();
    expect(cut.sharedNote).toBeUndefined();
    expect(cut.items[0]).not.toHaveProperty("why");
    expect(cut.items[0]).not.toHaveProperty("injury");
    expect(cut.items[1]?.why).toBe("Legs are fresh");
    const all = planFor(plan, ["training", "recovery", "injuries"]);
    expect(all.callWhy).toBeDefined();
    expect(all.items[0]?.why).toBe("Lighter for your shoulder");
  });
});
