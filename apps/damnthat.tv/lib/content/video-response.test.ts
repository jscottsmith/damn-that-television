/**
 * @jest-environment node
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { videoFileResponse } from './video-response';

function sampleVideo() {
  const directory = mkdtempSync(path.join(tmpdir(), 'content-video-'));
  const filePath = path.join(directory, 'clip.mp4');
  const body = Buffer.from('0123456789abcdefghij');
  writeFileSync(filePath, body);
  return { filePath, body };
}

describe('given a gallery video', () => {
  test('then the whole file streams as mp4', async () => {
    const { filePath, body } = sampleVideo();
    const response = videoFileResponse(
      filePath,
      new Request('http://localhost/content-files/clip.mp4'),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('video/mp4');
    expect(response.headers.get('accept-ranges')).toBe('bytes');
    expect(response.headers.get('content-length')).toBe(String(body.length));
    expect(Buffer.from(await response.arrayBuffer())).toEqual(body);
  });

  test('then a byte range returns that slice', async () => {
    const { filePath } = sampleVideo();
    const response = videoFileResponse(
      filePath,
      new Request('http://localhost/content-files/clip.mp4', {
        headers: { Range: 'bytes=0-4' },
      }),
    );

    expect(response.status).toBe(206);
    expect(response.headers.get('content-range')).toBe('bytes 0-4/20');
    expect(Buffer.from(await response.arrayBuffer()).toString()).toBe('01234');
  });

  test('then a range past the end is rejected', async () => {
    const { filePath } = sampleVideo();
    const response = videoFileResponse(
      filePath,
      new Request('http://localhost/content-files/clip.mp4', {
        headers: { Range: 'bytes=100-120' },
      }),
    );

    expect(response.status).toBe(416);
    expect(response.headers.get('content-range')).toBe('bytes */20');
  });
});
