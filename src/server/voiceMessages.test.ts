import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { joinCoach, makeInvite, messages } from "./coach";
import { resetDb } from "./db";
import { setVideoStore, type VideoStore } from "./formVideos";
import { saveToken, setPushSender, type PushMessage } from "./push";
import {
  cancelVoice,
  dropPairVoices,
  finishVoice,
  openVoice,
  presignVoice,
  startVoice,
  VOICE_LIMITS,
  VOICE_PUSH,
  voiceSendState,
} from "./voiceMessages";

const NOW = 1_800_000_000_000;

function memoryStore(oidc = false) {
  const files = new Map<string, number>();
  const removed: string[] = [];
  const tokens: { path: string; bytes: number; types: string[] }[] = [];
  const s: VideoStore = {
    uploadToken: async (path, bytes, types) => {
      if (oidc) return null;
      tokens.push({ path, bytes, types });
      return `token-for-${path}`;
    },
    presignUpload: async (path, bytes) => ({ delegationToken: `d-${path}`, signature: "sig", params: { size: String(bytes) } }),
    size: async (path) => files.get(path) ?? null,
    watchUrl: async (path, until) => `https://blob.test/${path}?until=${until}`,
    remove: async (paths) => {
      for (const p of paths) {
        files.delete(p);
        removed.push(p);
      }
    },
  };
  return { s, files, removed, tokens };
}

let mem = memoryStore();
const sent: PushMessage[] = [];
beforeEach(async () => {
  await resetDb();
  mem = memoryStore();
  setVideoStore(mem.s);
  sent.length = 0;
  setPushSender(async (m) => {
    sent.push(m);
    return "ok";
  });
  await makeInvite("coach", NOW, "CCCCDDDD");
  await joinCoach("client", "CCCCDDDD", NOW);
  await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
  await saveToken("coach", "tok-coach-0123456789abcdef", "ios", "en", NOW);
});
afterEach(() => setVideoStore(null));

const CLIP = { id: "coach", bytes: 40_000, secs: 4.5, type: "audio/webm" };

async function send(from: string, to: string, msgId: string, at = NOW, over: Partial<typeof CLIP> = {}) {
  const s = await startVoice(from, { ...CLIP, id: to, ...over }, at, msgId);
  if ("error" in s) throw new Error(s.error);
  mem.files.set(s.path, over.bytes ?? CLIP.bytes);
  const m = await finishVoice(from, msgId, at);
  if ("error" in m) throw new Error(m.error);
  return m;
}

describe("voice messages", () => {
  it("hands a token and stays hidden until finish, then both sides see it and the other is pushed", async () => {
    const s = await startVoice("client", CLIP, NOW, "v1");
    expect(s).toEqual({ id: "v1", path: "voice-messages/v1.webm", token: "token-for-voice-messages/v1.webm" });
    expect(mem.tokens[0]!.types).toContain("audio/webm");
    const mid = await messages("coach", "client", undefined, NOW);
    expect("messages" in mid && mid.messages).toEqual([]);
    expect(await finishVoice("client", "v1", NOW)).toEqual({ error: "missing" });
    mem.files.set("voice-messages/v1.webm", CLIP.bytes);
    const m = await finishVoice("client", "v1", NOW + 5);
    expect(m).toEqual({ id: "v1", from: "client", text: "", at: NOW + 5, voice: { secs: 4.5 } });
    const page = await messages("coach", "client", undefined, NOW + 10);
    expect("messages" in page && page.messages).toEqual([{ id: "v1", from: "client", text: "", at: NOW + 5, voice: { secs: 4.5 } }]);
    expect(sent[0]).toMatchObject({ kind: "coachMsg", route: "#/trainer/m.client" });
    expect(sent[0]!.body).toContain(VOICE_PUSH);
  });

  it("refuses a clip that is too long or too big, and cancel drops an unfinished row", async () => {
    expect(await startVoice("client", { ...CLIP, secs: VOICE_LIMITS.secs + 2 }, NOW, "long")).toEqual({ error: "long" });
    expect(await startVoice("client", { ...CLIP, bytes: VOICE_LIMITS.bytes + 1 }, NOW, "big")).toEqual({ error: "big" });
    expect(await startVoice("client", { ...CLIP, type: "audio/wav" }, NOW, "bad")).toEqual({ error: "bad" });
    const s = await startVoice("client", CLIP, NOW, "c1");
    if ("error" in s) throw new Error(s.error);
    expect(await cancelVoice("client", "c1")).toBe(true);
    expect(await messages("client", "coach", undefined, NOW)).toMatchObject({ messages: [] });
  });

  it("opens a signed url only for a ready clip either side owns", async () => {
    await send("coach", "client", "v2");
    const open = await openVoice("client", "v2", NOW + 100);
    expect(open).toEqual({ url: `https://blob.test/voice-messages/v2.webm?until=${NOW + 100 + VOICE_LIMITS.watchMs}`, secs: 4.5 });
    expect(await openVoice("stranger", "v2", NOW)).toBeNull();
  });

  it("presigns an OIDC upload for the sender's unfinished path only", async () => {
    setVideoStore(memoryStore(true).s);
    const s = await startVoice("client", CLIP, NOW, "oidc1");
    expect(s).toMatchObject({ id: "oidc1", token: null });
    if ("error" in s) throw new Error(s.error);
    expect(await presignVoice("client", s.path, NOW)).toMatchObject({ delegationToken: `d-${s.path}` });
    expect(await presignVoice("coach", s.path, NOW)).toBeNull();
  });

  it("dropPairVoices removes the files", async () => {
    await send("client", "coach", "keep");
    expect(mem.files.has("voice-messages/keep.webm")).toBe(true);
    await dropPairVoices("coach", "client");
    expect(mem.removed).toContain("voice-messages/keep.webm");
  });

  it("reports off when no private store is configured", async () => {
    setVideoStore(null);
    const was = process.env.VIDEO_BLOB_READ_WRITE_TOKEN;
    const wasId = process.env.VIDEO_BLOB_STORE_ID;
    delete process.env.VIDEO_BLOB_READ_WRITE_TOKEN;
    delete process.env.VIDEO_BLOB_STORE_ID;
    try {
      expect(await voiceSendState()).toBe("off");
      expect(await startVoice("client", CLIP, NOW, "x")).toEqual({ error: "off" });
    } finally {
      if (was !== undefined) process.env.VIDEO_BLOB_READ_WRITE_TOKEN = was;
      if (wasId !== undefined) process.env.VIDEO_BLOB_STORE_ID = wasId;
    }
  });
});
