import { describe, expect, it } from "vitest";

import { baseAudioType, VOICE_MAX, voiceProblem, voiceRecorderType, voiceStamp } from "./voiceMessage";

describe("voiceMessage helpers", () => {
  it("keeps supported audio types and drops codecs", () => {
    expect(baseAudioType("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(baseAudioType("audio/mp4")).toBe("audio/mp4");
    expect(baseAudioType("audio/wav")).toBe("");
  });

  it("flags empty, long and big clips", () => {
    expect(voiceProblem({ type: "audio/webm", bytes: 1_000, secs: 3 })).toBeNull();
    expect(voiceProblem({ type: "audio/wav", bytes: 1_000, secs: 3 })).toBe("type");
    expect(voiceProblem({ type: "audio/webm", bytes: 0, secs: 3 })).toBe("empty");
    expect(voiceProblem({ type: "audio/webm", bytes: VOICE_MAX.bytes + 1, secs: 3 })).toBe("big");
    expect(voiceProblem({ type: "audio/webm", bytes: 1_000, secs: VOICE_MAX.secs + 2 })).toBe("long");
  });

  it("picks a recorder type the phone supports and stamps seconds", () => {
    expect(voiceRecorderType((t) => t === "audio/mp4")).toBe("audio/mp4");
    expect(voiceStamp(12)).toBe("0:12");
    expect(voiceStamp(75)).toBe("1:15");
  });
});
