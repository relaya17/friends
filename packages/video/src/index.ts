import type { AgeGroup } from "@friends/contracts";

export type VideoCategory =
  | "animation"
  | "episode"
  | "music-video"
  | "story"
  | "educational"
  | "short";

export type VideoStatus =
  | "draft"
  | "in-review"
  | "approved"
  | "published"
  | "archived";

export type VideoFormat =
  | "mp4"
  | "webm"
  | "hls"
  | "dash";

export interface SubtitleTrack {
  readonly locale: string;
  readonly assetId: string;
}

export interface VideoItem {
  readonly id: string;
  readonly title: string;
  readonly category: VideoCategory;
  readonly ageGroups: readonly AgeGroup[];
  readonly locale: string;
  readonly durationSeconds: number;
  readonly videoAssetId: string;
  readonly format: VideoFormat;
  readonly subtitles: readonly SubtitleTrack[];
  readonly status: VideoStatus;
}

export interface VideoFilter {
  readonly categories?: readonly VideoCategory[];
  readonly ageGroups?: readonly AgeGroup[];
  readonly locale?: string;
  readonly statuses?: readonly VideoStatus[];
}

export interface VideoCatalog {
  findById(id: string): Promise<VideoItem | null>;
  list(filter: VideoFilter): Promise<readonly VideoItem[]>;
}

export interface VideoPlaybackRequest {
  readonly videoId: string;
  readonly startAtSeconds?: number;
}

export function isValidVideoItem(video: VideoItem): boolean {
  return (
    video.id.trim().length > 0 &&
    video.id.length <= 128 &&
    video.title.trim().length > 0 &&
    video.locale.trim().length > 0 &&
    video.videoAssetId.trim().length > 0 &&
    video.ageGroups.length > 0 &&
    Number.isInteger(video.durationSeconds) &&
    video.durationSeconds > 0 &&
    video.subtitles.every(
      (subtitle) =>
        subtitle.locale.trim().length > 0 &&
        subtitle.assetId.trim().length > 0
    )
  );
}

export function isAvailableForPlayback(video: VideoItem): boolean {
  return isValidVideoItem(video) && video.status === "published";
}

export function isValidVideoPlaybackRequest(
  request: VideoPlaybackRequest,
  video: VideoItem
): boolean {
  const startAt = request.startAtSeconds ?? 0;

  return (
    request.videoId === video.id &&
    isAvailableForPlayback(video) &&
    Number.isFinite(startAt) &&
    startAt >= 0 &&
    startAt < video.durationSeconds
  );
}