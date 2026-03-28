import type { ServiceRequest } from "./types";

export function mergeSelectedRequest(
  current: ServiceRequest | null,
  candidate: ServiceRequest | null,
) {
  if (!candidate) {
    return null;
  }

  if (!current || current.id !== candidate.id) {
    return candidate;
  }

  return {
    ...candidate,
    comments: current.comments ?? candidate.comments,
  };
}
