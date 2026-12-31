import { describe, expect, it } from "vitest";
import {
  isAvailableForPlayback,
  isValidVideoItem,
  isValidVideoPlaybackRequest,
  type VideoItem
} from "./index.js";

const video: VideoItem = {
  id: "video-001",
  title: "סיפור לפני השינה",
  category: "animation",
  ageGroups: ["1-2", "2-3"],
  locale: "he-IL",
  durationSeconds: 180,
  videoAssetId: "asset-001",
  format: "mp4",
  subtitles: [
    { locale: "he-IL", assetId: "subtitle-he-001" }
  ],
  status: "published"
};

describe("Video contracts", () => {
  it("accepts a valid video", () => {
    expect(isValidVideoItem(video)).toBe(true);
  });

  it("rejects an empty title", () => {
    expect(isValidVideoItem({ ...video, title: " " })).toBe(false);
  });

  it("rejects a video without age groups", () => {
    expect(isValidVideoItem({ ...video, ageGroups: [] })).toBe(false);
  });

  it("rejects invalid duration", () => {
    expect(isValidVideoItem({ ...video, durationSeconds: 0 })).toBe(false);
    expect(isValidVideoItem({ ...video, durationSeconds: 1.5 })).toBe(false);
  });

  it("rejects subtitles without an asset identifier", () => {
    expect(
      isValidVideoItem({
        ...video,
        subtitles: [{ locale: "he-IL", assetId: " " }]
      })
    ).toBe(false);
  });

  it("allows playback only for published videos", () => {
    expect(isAvailableForPlayback(video)).toBe(true);
    expect(
      isAvailableForPlayback({ ...video, status: "draft" })
    ).toBe(false);
  });

  it("accepts a valid playback request", () => {
    expect(
      isValidVideoPlaybackRequest({ videoId: video.id }, video)
    ).toBe(true);
  });

  it("accepts a valid playback starting position", () => {
    expect(
      isValidVideoPlaybackRequest(
        { videoId: video.id, startAtSeconds: 60 },
        video
      )
    ).toBe(true);
  });

  it("rejects a position beyond the video duration", () => {
    expect(
      isValidVideoPlaybackRequest(
        { videoId: video.id, startAtSeconds: 180 },
        video
      )
    ).toBe(false);
  });

  it("rejects negative playback positions", () => {
    expect(
      isValidVideoPlaybackRequest(
        { videoId: video.id, startAtSeconds: -1 },
        video
      )
    ).toBe(false);
  });

  it("rejects a request for another video", () => {
    expect(
      isValidVideoPlaybackRequest(
        { videoId: "other-video" },
        video
      )
    ).toBe(false);
  });

  it("does not allow archived videos to play", () => {
    const archived = { ...video, status: "archived" as const };

    expect(
      isValidVideoPlaybackRequest({ videoId: video.id }, archived)
    ).toBe(false);
  });
});