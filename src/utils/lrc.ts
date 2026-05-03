import type { LyricLine } from '../types/music';

export type LrcParseResult = {
  lines: LyricLine[];
  metadata: Record<string, string>;
  plainText: string;
};

const metadataTagPattern = /^\[(ti|ar|al|by|offset):([^\]]*)\]$/i;

function parseTimeTag(value: string): number | null {
  const [minutesText, secondsText] = value.split(':');

  if (!minutesText || !secondsText || !/^\d+$/.test(minutesText)) {
    return null;
  }

  const secondsMatch = secondsText.match(/^(\d{1,2})(?:\.(\d{1,3}))?$/);
  if (!secondsMatch) {
    return null;
  }

  const minutes = Number(minutesText);
  const seconds = Number(secondsMatch[1]);
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || seconds >= 60) {
    return null;
  }

  const fraction = secondsMatch[2] ? Number(`0.${secondsMatch[2].padEnd(3, '0')}`) : 0;
  return minutes * 60 + seconds + fraction;
}

function stripTimedTags(line: string): { times: number[]; text: string } {
  const times: number[] = [];
  let text = '';
  let index = 0;

  while (index < line.length) {
    const openIndex = line.indexOf('[', index);
    if (openIndex < 0) {
      text += line.slice(index);
      break;
    }

    const closeIndex = line.indexOf(']', openIndex + 1);
    if (closeIndex < 0) {
      text += line.slice(index);
      break;
    }

    const tag = line.slice(openIndex + 1, closeIndex);
    const time = parseTimeTag(tag);
    if (time === null) {
      text += line.slice(index, closeIndex + 1);
    } else {
      times.push(time);
      text += line.slice(index, openIndex);
    }

    index = closeIndex + 1;
  }

  return { times, text: text.trim() };
}

export function parseLrc(rawText: string): LrcParseResult {
  const lines: LyricLine[] = [];
  const metadata: Record<string, string> = {};
  const plainLines: string[] = [];

  for (const rawLine of rawText.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line) {
      continue;
    }

    const metadataMatch = line.match(metadataTagPattern);
    if (metadataMatch) {
      metadata[metadataMatch[1].toLowerCase()] = metadataMatch[2].trim();
      continue;
    }

    const parsed = stripTimedTags(line);
    if (parsed.times.length === 0) {
      plainLines.push(line);
      continue;
    }

    if (!parsed.text) {
      continue;
    }

    for (const time of parsed.times) {
      lines.push({ time, text: parsed.text });
    }
  }

  lines.sort((left, right) => left.time - right.time);

  return {
    lines,
    metadata,
    plainText: plainLines.join('\n').trim(),
  };
}
