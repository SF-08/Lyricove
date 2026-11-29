export interface SyncedLyricLine {
  timeMs: number;
  text: string;
}

const TIMESTAMP_PATTERN = /\[(\d{1,3}):([0-5]\d)(?:[.:](\d{1,3}))?\]/g;

function fractionToMilliseconds(fraction: string | undefined): number {
  if (!fraction) return 0;
  return Number(fraction.padEnd(3, "0").slice(0, 3));
}

export function parseSyncedLyrics(lyrics: string): SyncedLyricLine[] {
  const lines: SyncedLyricLine[] = [];

  for (const sourceLine of lyrics.split(/\r?\n/)) {
    const timestamps = [...sourceLine.matchAll(TIMESTAMP_PATTERN)];
    const lastTimestamp = timestamps[timestamps.length - 1];
    if (!lastTimestamp) continue;

    const text = sourceLine
      .slice(lastTimestamp.index + lastTimestamp[0].length)
      .trim();
    if (!text) continue;

    for (const timestamp of timestamps) {
      const minutes = Number(timestamp[1]);
      const seconds = Number(timestamp[2]);
      const fraction = fractionToMilliseconds(timestamp[3]);
      lines.push({ timeMs: (minutes * 60 + seconds) * 1000 + fraction, text });
    }
  }

  return lines
    .map((line, order) => ({ ...line, order }))
    .sort((left, right) => left.timeMs - right.timeMs || left.order - right.order)
    .map(({ timeMs, text }) => ({ timeMs, text }));
}
