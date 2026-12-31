import { describe, expect, it } from "vitest";
import {
  isAvailableForPlayback,
  isValidMusicTrack,
  isValidPlaybackRequest,
  type MusicTrack
} from "./index.js";

const track: MusicTrack = {
  id: "track-001",
  title: "שיר לילה טוב",
  category: "lullaby",
  mood: "sleepy",
  ageGroups: ["0-1", "1-2"],
  locale: "he-IL",
  durationSeconds: 120,
  audioAssetId: "audio-001",
  status: "published"
};

describe("Music contracts", () => {
  it("accepts a valid music track", () => {
    expect(isValidMusicTrack(track)).toBe(true);
  });

  it("rejects a track without a title", () => {
    expect(
      isValidMusicTrack({ ...track, title: " " })
    ).toBe(false);
  });

  it("rejects a track without an age group", () => {
    expect(
      isValidMusicTrack({ ...track, ageGroups: [] })
    ).toBe(false);
  });

  it("rejects invalid durations", () => {
    expect(
      isValidMusicTrack({ ...track, durationSeconds: 0 })
    ).toBe(false);

    expect(
      isValidMusicTrack({ ...track, durationSeconds: 1.5 })
    ).toBe(false);
  });

  it("makes only published tracks available for playback", () => {
    expect(isAvailableForPlayback(track)).toBe(true);
    expect(
      isAvailableForPlayback({ ...track, status: "draft" })
    ).toBe(false);
  });

  it("accepts a valid playback request", () => {
    expect(
      isValidPlaybackRequest({ trackId: track.id }, track)
    ).toBe(true);
  });

  it("accepts playback from a valid position", () => {
    expect(
      isValidPlaybackRequest(
        { trackId: track.id, startAtSeconds: 30 },
        track
      )
    ).toBe(true);
  });

  it("rejects a position outside the track duration", () => {
    expect(
      isValidPlaybackRequest(
        { trackId: track.id, startAtSeconds: 120 },
        track
      )
    ).toBe(false);
  });

  it("rejects negative playback positions", () => {
    expect(
      isValidPlaybackRequest(
        { trackId: track.id, startAtSeconds: -1 },
        track
      )
    ).toBe(false);
  });

  it("rejects a request for a different track", () => {
    expect(
      isValidPlaybackRequest(
        { trackId: "other-track" },
        track
      )
    ).toBe(false);
  });

  it("does not allow playback of archived tracks", () => {
    const archived = { ...track, status: "archived" as const };

    expect(
      isValidPlaybackRequest({ trackId: track.id }, archived)
    ).toBe(false);
  });
});