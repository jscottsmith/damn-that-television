import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { contentFileContentType } from './files';

const VIDEO_EXTENSIONS = new Set(['.mp4']);

export function isVideoFile(filePath: string): boolean {
  return VIDEO_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

export function videoFileResponse(
  filePath: string,
  request: Request,
): Response {
  const size = statSync(filePath).size;
  const contentType = contentFileContentType(filePath) ?? 'video/mp4';
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
  };

  if (size === 0) {
    return new Response(null, {
      status: 200,
      headers: { ...headers, 'Content-Length': '0' },
    });
  }

  const range = parseByteRange(request.headers.get('range'), size);
  if (range === null) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${size}` },
    });
  }

  const start = range?.start ?? 0;
  const end = range?.end ?? size - 1;
  const stream = createReadStream(filePath, { start, end });

  return new Response(Readable.toWeb(stream) as ReadableStream, {
    status: range ? 206 : 200,
    headers: {
      ...headers,
      'Content-Length': String(end - start + 1),
      ...(range ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}),
    },
  });
}

function parseByteRange(
  header: string | null,
  size: number,
): { start: number; end: number } | null | undefined {
  if (!header) {
    return undefined;
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) {
    return undefined;
  }

  const [, startText, endText] = match;
  if (!startText && !endText) {
    return undefined;
  }

  if (!startText) {
    const suffix = Number(endText);
    if (!Number.isFinite(suffix) || suffix <= 0) {
      return undefined;
    }

    const length = Math.min(suffix, size);
    return { start: size - length, end: size - 1 };
  }

  const start = Number(startText);
  const end = endText ? Number(endText) : size - 1;
  if (start >= size || start > end) {
    return null;
  }

  return { start, end: Math.min(end, size - 1) };
}
