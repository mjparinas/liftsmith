// Who an AI assistant says it is (docs/decisions/ai-assistant.md "Clients"). We take no registrations: an assistant's
// client_id is the HTTPS address of a small JSON document it publishes (an OAuth Client ID Metadata Document, the way
// MCP's authorization recommends), and we read that document when a lifter starts connecting it. The fetch is the one
// place a stranger's input makes our server reach out, so it's held tight: HTTPS on port 443 to a named host only,
// every address the name resolves to must be public (checked again at connect time, so a DNS answer can't be swapped
// between the check and the request), no redirects, 5 seconds and 16 KB at most.
import { lookup, type LookupAddress } from "node:dns";
import { request } from "node:https";
import { isIP } from "node:net";

export const DOC_MAX_BYTES = 16_000;
export const DOC_TIMEOUT_MS = 5_000;
const ID_MAX = 512;

/** What we use from an assistant's metadata document. */
export interface ClientDoc {
  clientId: string;
  /** Shown on the consent screen, cleaned of control characters and cut to 80. */
  name: string;
  redirectUris: string[];
}

/** Whether an IP address is somewhere our server must never be sent: private, loopback, link-local or reserved. */
export function privateAddress(ip: string): boolean {
  const v = isIP(ip);
  if (v === 4) {
    const p = ip.split(".").map(Number);
    const [a = 0, b = 0, c = 0] = p;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113) ||
      a >= 224
    );
  }
  if (v === 6) {
    const s = ip.toLowerCase();
    // An IPv4 address written as IPv6 (::ffff:10.0.0.1) is judged as the IPv4 address.
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(s);
    if (mapped) return privateAddress(mapped[1]!);
    // Only global unicast (2000::/3) is public, less documentation, 6to4 and Teredo (which can wrap a private address).
    const first = parseInt(s.split(":")[0] || "0", 16);
    if ((first & 0xe000) !== 0x2000) return true;
    return s.startsWith("2001:db8:") || s.startsWith("2002:") || /^2001:0?:/.test(s) || s.startsWith("2001::");
  }
  return true;
}

/** The client_id as an address we may fetch, or null: HTTPS, a named public-looking host, port 443, a path, no extras. */
export function clientUrl(raw: unknown): URL | null {
  if (typeof raw !== "string" || !raw || raw.length > ID_MAX) return null;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.hash || (u.port && u.port !== "443")) return null;
  // The document is a file at a path, never a site's root (the CIMD draft requires a path).
  if (u.pathname === "/" || u.pathname === "") return null;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) || !host.includes(".") || host.endsWith(".local") || host.endsWith(".internal") || host === "localhost") return null;
  // The id is compared exactly everywhere, so it must already be in its normal form.
  if (u.href !== raw) return null;
  return u;
}

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** A redirect address an assistant may list: HTTPS anywhere, or plain HTTP back to the lifter's own computer (desktop apps). */
export function redirectOk(raw: unknown): raw is string {
  if (typeof raw !== "string" || !raw || raw.length > ID_MAX) return false;
  try {
    const u = new URL(raw);
    if (u.hash || u.username || u.password) return false;
    return u.protocol === "https:" || (u.protocol === "http:" && LOOPBACK.has(u.hostname));
  } catch {
    return false;
  }
}

/**
 * Whether the redirect a request names is one the document lists: exactly, except that a loopback address may use
 * any port (a desktop app listens on whatever port is free, RFC 8252 7.3).
 */
export function redirectMatches(doc: Pick<ClientDoc, "redirectUris">, uri: unknown): uri is string {
  if (!redirectOk(uri)) return false;
  if (doc.redirectUris.includes(uri)) return true;
  const u = new URL(uri);
  if (u.protocol !== "http:") return false;
  return doc.redirectUris.some((r) => {
    const v = new URL(r);
    return v.protocol === "http:" && v.hostname === u.hostname && v.pathname === u.pathname && v.search === u.search;
  });
}

const cleanName = (v: unknown, fallback: string) => {
  const s = typeof v === "string" ? v.replace(/[\p{Cc}\p{Cf}]/gu, "").trim() : "";
  return (s || fallback).slice(0, 80);
};

/**
 * Whether the client can connect as a public client (no client authentication, PKCE only), the one method our token
 * endpoint offers. A client that lists the methods it can use (`token_endpoint_auth_methods_supported`, as ChatGPT
 * does: ["none", "private_key_jwt"]) picks from what both sides support, so "none" on that list is enough, whatever
 * its older single `token_endpoint_auth_method` prefers. Without the list, the single field must be "none" or absent.
 * A client that can only sign its requests (private_key_jwt alone) isn't something we check, so it can't connect.
 */
export function canBePublic(d: Record<string, unknown>): boolean {
  const many = d.token_endpoint_auth_methods_supported;
  if (Array.isArray(many)) return many.includes("none");
  return d.token_endpoint_auth_method === undefined || d.token_endpoint_auth_method === "none";
}

/** Reads a fetched document: it must name itself by the same address and list where to send the lifter back. */
export function checkClientDoc(raw: unknown, clientId: string): ClientDoc | string {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return "The assistant's metadata isn't a JSON object.";
  const d = raw as Record<string, unknown>;
  if (d.client_id !== clientId) return "The assistant's metadata names a different client_id.";
  const uris = d.redirect_uris;
  if (!Array.isArray(uris) || !uris.length || uris.length > 20 || !uris.every(redirectOk))
    return "The assistant's metadata needs redirect_uris (HTTPS, or HTTP to localhost).";
  if (!canBePublic(d)) return 'Only public clients (token_endpoint_auth_method "none") can connect.';
  if (Array.isArray(d.grant_types) && !d.grant_types.includes("authorization_code"))
    return "The assistant's metadata doesn't allow the authorization_code grant.";
  if (Array.isArray(d.response_types) && !d.response_types.includes("code"))
    return "The assistant's metadata doesn't allow response type code.";
  return { clientId, name: cleanName(d.client_name, new URL(clientId).hostname), redirectUris: uris as string[] };
}

/** dns.lookup that refuses names resolving to any address we must never reach. Used by the request itself. */
function safeLookup(
  hostname: string,
  options: { all?: boolean; family?: number },
  cb: (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void,
) {
  lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return cb(err, "");
    if (!addresses.length || addresses.some((a) => privateAddress(a.address))) {
      const e: NodeJS.ErrnoException = new Error("blocked address");
      e.code = "EBLOCKED";
      return cb(e, "");
    }
    if (options.all) return cb(null, addresses);
    const a = addresses[0]!;
    cb(null, a.address, a.family);
  });
}

/** Fetches and parses the document at a checked client_id address. Rejects on anything but a small JSON 200. */
export function fetchClientDoc(url: URL): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        method: "GET",
        lookup: safeLookup as never,
        timeout: DOC_TIMEOUT_MS,
        headers: { Accept: "application/json", "User-Agent": "Liftsmith-MCP/1" },
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`status ${res.statusCode}`));
        }
        let size = 0;
        const parts: Buffer[] = [];
        res.on("data", (c: Buffer) => {
          size += c.length;
          if (size > DOC_MAX_BYTES) {
            req.destroy(new Error("too large"));
            return;
          }
          parts.push(c);
        });
        res.on("end", () => {
          try {
            resolve(JSON.parse(Buffer.concat(parts).toString("utf8")) as unknown);
          } catch {
            reject(new Error("not JSON"));
          }
        });
        res.on("error", reject);
      },
    );
    // The socket's timeout only counts quiet time, so a slow trickle is cut off by the clock as well.
    const clock = setTimeout(() => req.destroy(new Error("timeout")), DOC_TIMEOUT_MS);
    req.on("close", () => clearTimeout(clock));
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}
