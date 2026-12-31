import type { AgeGroup } from "@friends/contracts";

export type MusicCategory =
  | "song"
  | "lullaby"
  | "calming"
  | "instrumental"
  | "educational"
  | "soundscape";

export type MusicMood =
  | "happy"
  | "calm"
  | "sleepy"
  | "playful"
  | "curious"
  | "energetic";

export type MusicStatus =
  | "draft"
  | "approved"
  | "published"
  | "archived";

export interface MusicTrack {
  readonly id: string;
  readonly title: string;
  readonly category: MusicCategory;
  readonly mood: MusicMood;
  readonly ageGroups: readonly AgeGroup[];
  readonly locale: string;
  readonly durationSeconds: number;
  readonly audioAssetId: string;
  readonly status: MusicStatus;
}

export interface MusicFilter {
  readonly categories?: readonly MusicCategory[];
  readonly moods?: readonly MusicMood[];
  readonly ageGroups?: readonly AgeGroup[];
  readonly locale?: string;
}

export interface MusicCatalog {
  findById(id: string): Promise<MusicTrack | null>;
  list(filter: MusicFilter): Promise<readonly MusicTrack[]>;
}

export interface PlaybackRequest {
  readonly trackId: string;
  readonly startAtSeconds?: number;
}

export function isValidMusicTrack(track: MusicTrack): boolean {
  return (
    track.id.trim().length > 0 &&
    track.id.length <= 128 &&
    track.title.trim().length > 0 &&
    track.locale.trim().length > 0 &&
    track.audioAssetId.trim().length > 0 &&
    track.ageGroups.length > 0 &&
    Number.isInteger(track.durationSeconds) &&
    track.durationSeconds > 0
  );
}

export function isAvailableForPlayback(track: MusicTrack): boolean {
  return (
    isValidMusicTrack(track) &&
    track.status === "published"
  );
}

export function isValidPlaybackRequest(
  request: PlaybackRequest,
  track: MusicTrack
): boolean {
  const startAt = request.startAtSeconds ?? 0;

  return (
    request.trackId === track.id &&
    isAvailableForPlayback(track) &&
    Number.isFinite(startAt) &&
    startAt >= 0 &&
    startAt < track.durationSeconds
  );
}