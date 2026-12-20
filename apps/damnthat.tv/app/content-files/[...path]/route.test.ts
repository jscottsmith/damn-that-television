/**
 * @vitest-environment node
 */
import { GET } from './route';

describe('given a content file request', () => {
  test('then an OpenType file downloads with its name and type', async () => {
    const response = await GET(new Request('http://localhost/content-files'), {
      params: Promise.resolve({
        path: ['posts', 'monolith-black', 'monolith-black.otf'],
      }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('font/otf');
    expect(response.headers.get('content-disposition')).toBe(
      'attachment; filename="monolith-black.otf"',
    );

    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.byteLength).toBe(5568);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('OTTO');
  });

  test('then other content and paths outside the root are not served', async () => {
    const markdown = await GET(new Request('http://localhost/content-files'), {
      params: Promise.resolve({
        path: ['posts', 'monolith-black', 'index.mdx'],
      }),
    });
    const escaped = await GET(new Request('http://localhost/content-files'), {
      params: Promise.resolve({ path: ['..', '..', 'package.json'] }),
    });

    expect(markdown.status).toBe(404);
    expect(escaped.status).toBe(404);
  });
});
