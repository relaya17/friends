import {
  isAvailableForPlayback,
  type MusicTrack
} from "@friends/music";

import {
  isAvailableForPlayback as isVideoAvailable,
  type VideoItem
} from "@friends/video";

export type MediaReference =
  | { readonly kind: "music"; readonly item: MusicTrack }
  | { readonly kind: "video"; readonly item: VideoItem };

export type StreamingProtocol = "hls" | "dash" | "progressive";

export type StreamingStatus =
  | "requested"
  | "ready"
  | "playing"
  | "paused"
  | "completed"
  | "failed";

export interface StreamingRequest {
  readonly sessionId: string;
  readonly media: MediaReference;
  readonly protocol: StreamingProtocol;
  readonly requestedAt: Date;
}

export interface StreamingSession {
  readonly sessionId: string;
  readonly mediaId: string;
  readonly mediaKind: MediaReference["kind"];
  readonly protocol: StreamingProtocol;
  readonly status: StreamingStatus;
  readonly startedAt: Date;
}

export interface StreamingProvider {
  createSession(request: StreamingRequest): Promise<StreamingSession>;
  getSession(sessionId: string): Promise<StreamingSession | null>;
  updateStatus(
    sessionId: string,
    status: StreamingStatus
  ): Promise<StreamingSession>;
}

export function isMediaAvailable(media: MediaReference): boolean {
  if (media.kind === "music") {
    return isAvailableForPlayback(media.item);
  }

  return isVideoAvailable(media.item);
}

export function isValidStreamingRequest(
  request: StreamingRequest
): boolean {
  return (
    request.sessionId.trim().length > 0 &&
    request.sessionId.length <= 128 &&
    !Number.isNaN(request.requestedAt.getTime()) &&
    isMediaAvailable(request.media)
  );
}

export function canTransitionStreamingStatus(
  current: StreamingStatus,
  next: StreamingStatus
): boolean {
  const transitions: Readonly<
    Record<StreamingStatus, readonly StreamingStatus[]>
  > = {
    requested: ["ready", "failed"],
    ready: ["playing", "failed"],
    playing: ["paused", "completed", "failed"],
    paused: ["playing", "completed", "failed"],
    completed: [],
    failed: []
  };

  return transitions[current].includes(next);
}