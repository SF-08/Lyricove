const TIMESTAMP_PATTERN = /\[\d{1,3}:[0-5]\d(?:[.:]\d{1,3})?\]/g;

export function stripLyricTimestamps(lyrics: string): string {
  return lyrics
    .split(/\r?\n/)
    .map((line) => line.replace(TIMESTAMP_PATTERN, "").trimEnd())
    .join("\n");
}
