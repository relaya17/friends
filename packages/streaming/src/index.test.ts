import { describe, expect, it } from "vitest";
import {
  canTransitionStreamingStatus,
  isMediaAvailable,
  isValidStreamingRequest,
  type StreamingRequest
} from "./index.js";

const music = {
  id: "music-001",
  title: "שיר לילה טוב",
  category: "lullaby" as const,
  mood: "sleepy" as const,
  ageGroups: ["0-1"] as const,
  locale: "he-IL",
  durationSeconds: 120,
  audioAssetId: "audio-001",
  status: "published" as const
};

const video = {
  id: "video-001",
  title: "סיפור לפני השינה",
  category: "animation" as const,
  ageGroups: ["1-2"] as const,
  locale: "he-IL",
  durationSeconds: 180,
  videoAssetId: "video-asset-001",
  format: "mp4" as const,
  subtitles: [],
  status: "published" as const
};

const request: StreamingRequest = {
  sessionId: "session-001",
  media: { kind: "music", item: music },
  protocol: "hls",
  requestedAt: new Date("2026-01-01T10:00:00Z")
};

describe("Streaming contracts", () => {
  it("accepts a valid music streaming request", () => {
    expect(isValidStreamingRequest(request)).toBe(true);
  });

  it("accepts a valid video streaming request", () => {
    expect(
      isValidStreamingRequest({
        ...request,
        media: { kind: "video", item: video }
      })
    ).toBe(true);
  });

  it("rejects an empty session identifier", () => {
    expect(
      isValidStreamingRequest({ ...request, sessionId: " " })
    ).toBe(false);
  });

  it("rejects an invalid request date", () => {
    expect(
      isValidStreamingRequest({
        ...request,
        requestedAt: new Date(Number.NaN)
      })
    ).toBe(false);
  });

  it("rejects unpublished music", () => {
    expect(
      isMediaAvailable({
        kind: "music",
        item: { ...music, status: "draft" }
      })
    ).toBe(false);
  });

  it("rejects unpublished video", () => {
    expect(
      isMediaAvailable({
        kind: "video",
        item: { ...video, status: "draft" }
      })
    ).toBe(false);
  });

  it("allows a requested session to become ready", () => {
    expect(canTransitionStreamingStatus("requested", "ready")).toBe(true);
  });

  it("allows playback to be paused", () => {
    expect(canTransitionStreamingStatus("playing", "paused")).toBe(true);
  });

  it("allows paused playback to resume", () => {
    expect(canTransitionStreamingStatus("paused", "playing")).toBe(true);
  });

  it("does not allow a completed session to restart", () => {
    expect(canTransitionStreamingStatus("completed", "playing")).toBe(false);
  });

  it("does not allow a failed session to become ready", () => {
    expect(canTransitionStreamingStatus("failed", "ready")).toBe(false);
  });
});