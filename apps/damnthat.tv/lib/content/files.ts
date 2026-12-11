import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { defaultContentRoot } from './images';

export const CONTENT_FILE_PREFIX = '/content-files';

const FILE_EXTENSIONS = new Set([
  '.otf',
  '.ttf',
  '.woff',
  '.woff2',
  '.zip',
  '.pdf',
]);

const CONTENT_TYPES: Record<string, string> = {
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.pdf': 'application/pdf',
};

const FORMAT_LABELS: Record<string, string> = {
  '.otf': 'OpenType',
  '.ttf': 'TrueType',
  '.woff': 'WOFF',
  '.woff2': 'WOFF2',
  '.zip': 'ZIP',
  '.pdf': 'PDF',
};

export type ContentFileDetails = {
  filename: string;
  format: string;
  bytes: number | null;
  glyphs: number | null;
};

export function resolveContentFileSrc(
  contentRoot: string,
  directory: string,
  relativePath: string,
): string {
  if (!relativePath) {
    return '';
  }

  if (
    relativePath.startsWith('/') ||
    /^(https?:)?\/\//.test(relativePath) ||
    relativePath.startsWith('data:')
  ) {
    return relativePath;
  }

  const root = path.resolve(contentRoot);
  const absolute = path.resolve(directory, relativePath);
  const relative = path.relative(root, absolute);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`File path escapes content root: ${relativePath}`);
  }

  const urlPath = relative.split(path.sep).join('/');
  return `${CONTENT_FILE_PREFIX}/${urlPath}`;
}

export function resolveContentFile(
  contentRoot: string,
  segments: string[],
): string | null {
  if (segments.length === 0) {
    return null;
  }

  const root = path.resolve(contentRoot);
  const absolute = path.resolve(root, ...segments);
  const relative = path.relative(root, absolute);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }

  const extension = path.extname(absolute).toLowerCase();
  if (!FILE_EXTENSIONS.has(extension)) {
    return null;
  }

  return absolute;
}

export function contentFileAbsolutePath(
  src: string,
  contentRoot = defaultContentRoot(),
): string | null {
  const prefix = `${CONTENT_FILE_PREFIX}/`;
  if (!src.startsWith(prefix)) {
    return null;
  }

  return resolveContentFile(contentRoot, src.slice(prefix.length).split('/'));
}

export function contentFileContentType(filePath: string): string | null {
  return CONTENT_TYPES[path.extname(filePath).toLowerCase()] ?? null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) {
    const rounded =
      kilobytes >= 10 ? kilobytes.toFixed(0) : kilobytes.toFixed(1);
    return `${rounded} KB`;
  }

  const megabytes = kilobytes / 1024;
  const rounded = megabytes >= 10 ? megabytes.toFixed(0) : megabytes.toFixed(1);
  return `${rounded} MB`;
}

export function contentDisposition(filename: string): string {
  const cleaned = path.basename(filename).replace(/[\r\n"]/g, '');
  return `attachment; filename="${cleaned}"`;
}

export function readContentFileDetails(filePath: string): ContentFileDetails {
  const filename = path.basename(filePath);
  const extension = path.extname(filePath).toLowerCase();
  const format =
    FORMAT_LABELS[extension] ??
    (extension ? extension.slice(1).toUpperCase() : 'File');

  if (!existsSync(filePath)) {
    return { filename, format, bytes: null, glyphs: null };
  }

  const isFont = extension === '.otf' || extension === '.ttf';

  return {
    filename,
    format,
    bytes: statSync(filePath).size,
    glyphs: isFont ? readGlyphCount(readFileSync(filePath)) : null,
  };
}

function readGlyphCount(buffer: Buffer): number | null {
  if (buffer.length < 12) {
    return null;
  }

  const signature = buffer.readUInt32BE(0);
  const isFont =
    signature === 0x00010000 || buffer.toString('ascii', 0, 4) === 'OTTO';
  if (!isFont) {
    return null;
  }

  const numTables = buffer.readUInt16BE(4);
  let offset = 12;

  for (let index = 0; index < numTables; index += 1) {
    if (offset + 16 > buffer.length) {
      return null;
    }

    const tag = buffer.toString('ascii', offset, offset + 4);
    const tableOffset = buffer.readUInt32BE(offset + 8);
    const tableLength = buffer.readUInt32BE(offset + 12);
    offset += 16;

    if (tag !== 'maxp') {
      continue;
    }

    if (tableLength < 6 || tableOffset + 6 > buffer.length) {
      return null;
    }

    return buffer.readUInt16BE(tableOffset + 4);
  }

  return null;
}
