import type { AppRelease } from "./appNews";

export const PLAY_NOTES_MAX_LENGTH = 500;

export function releaseNotesForVersion(releases: readonly AppRelease[], version: string): string {
  const release = releases.find((candidate) => candidate.version === version);
  if (!release) throw new Error(`No What's new release found for app version ${version}`);
  if (release.headline.length > PLAY_NOTES_MAX_LENGTH)
    throw new Error(`Play release notes for app version ${version} exceed ${PLAY_NOTES_MAX_LENGTH} characters`);
  return release.headline;
}
