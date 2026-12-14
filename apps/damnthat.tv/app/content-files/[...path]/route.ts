import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  contentDisposition,
  contentFileContentType,
  resolveContentFile,
} from '../../../lib/content/files';
import { defaultContentRoot } from '../../../lib/content/images';
import {
  isVideoFile,
  videoFileResponse,
} from '../../../lib/content/video-response';

interface RouteParams {
  params: Promise<{ path: string[] }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { path: segments } = await params;
  const filePath = resolveContentFile(defaultContentRoot(), segments);

  if (!filePath || !existsSync(filePath)) {
    return new Response(null, { status: 404 });
  }

  if (isVideoFile(filePath)) {
    return videoFileResponse(filePath, request);
  }

  const body = await readFile(filePath);

  return new Response(body, {
    headers: {
      'Content-Type':
        contentFileContentType(filePath) ?? 'application/octet-stream',
      'Content-Disposition': contentDisposition(path.basename(filePath)),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
