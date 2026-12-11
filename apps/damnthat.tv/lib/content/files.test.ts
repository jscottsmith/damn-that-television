import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  contentDisposition,
  formatFileSize,
  readContentFileDetails,
  resolveContentFile,
  resolveContentFileSrc,
} from './files';

function fontWithGlyphs(count: number): Buffer {
  const maxp = Buffer.alloc(6);
  maxp.writeUInt32BE(0x00005000, 0);
  maxp.writeUInt16BE(count, 4);

  const header = Buffer.alloc(28);
  header.writeUInt32BE(0x00010000, 0);
  header.writeUInt16BE(1, 4);
  header.write('maxp', 12, 'ascii');
  header.writeUInt32BE(28, 20);
  header.writeUInt32BE(maxp.length, 24);

  return Buffer.concat([header, maxp]);
}

describe('given a file beside a post', () => {
  test('then the reader reports format, size, and glyph count', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'content-file-'));
    const fontPath = path.join(directory, 'sample.otf');
    writeFileSync(fontPath, fontWithGlyphs(42));

    expect(readContentFileDetails(fontPath)).toEqual({
      filename: 'sample.otf',
      format: 'OpenType',
      bytes: 34,
      glyphs: 42,
    });
    expect(formatFileSize(34)).toBe('34 B');
    expect(formatFileSize(5568)).toBe('5.4 KB');
  });

  test('then a non-font download omits a glyph count', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'content-file-'));
    const pdfPath = path.join(directory, 'notes.pdf');
    writeFileSync(pdfPath, Buffer.from('not-a-font'));

    expect(readContentFileDetails(pdfPath)).toEqual({
      filename: 'notes.pdf',
      format: 'PDF',
      bytes: 10,
      glyphs: null,
    });
  });

  test('then the Monolith Black file is a 95-glyph OpenType font', () => {
    const fontPath = path.join(
      __dirname,
      '../../content/posts/monolith-black/monolith-black.otf',
    );

    expect(readContentFileDetails(fontPath)).toMatchObject({
      filename: 'monolith-black.otf',
      format: 'OpenType',
      bytes: 5568,
      glyphs: 95,
    });
    expect(contentDisposition('monolith-black.otf')).toBe(
      'attachment; filename="monolith-black.otf"',
    );
  });
});

describe('given a content file path', () => {
  test('then relative paths stay inside the content root', () => {
    const root = path.join(tmpdir(), 'content-root');
    const directory = path.join(root, 'posts', 'face');

    expect(resolveContentFileSrc(root, directory, './face.otf')).toBe(
      '/content-files/posts/face/face.otf',
    );
    expect(() =>
      resolveContentFileSrc(root, directory, '../../../secret.otf'),
    ).toThrow(/escapes content root/);
    expect(resolveContentFile(root, ['..', 'secret.otf'])).toBeNull();
    expect(resolveContentFile(root, ['posts', 'face', 'notes.md'])).toBeNull();
  });
});
