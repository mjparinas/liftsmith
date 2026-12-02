import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { RELEASES } from "../src/lib/appNews.ts";
import { releaseNotesForVersion } from "../src/lib/playNotes.ts";

const version = process.env.VERSION_NAME;
const outputDirectory = process.env.PLAY_NOTES_DIRECTORY;

if (!version || !outputDirectory) {
  throw new Error("VERSION_NAME and PLAY_NOTES_DIRECTORY are required");
}

const notes = releaseNotesForVersion(RELEASES, version);
const outputPath = resolve(outputDirectory, "whatsnew-en-US");
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${notes}\n`, "utf8");
