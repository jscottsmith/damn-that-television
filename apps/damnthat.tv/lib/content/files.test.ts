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

describe('given a file beside a post', () => {
  test('then the reader reports format and size', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'content-file-'));
    const fontPath = path.join(directory, 'sample.otf');
    writeFileSync(fontPath, Buffer.alloc(34));

    expect(readContentFileDetails(fontPath)).toEqual({
      filename: 'sample.otf',
      format: 'OpenType',
      bytes: 34,
    });
    expect(formatFileSize(34)).toBe('34 B');
    expect(formatFileSize(5568)).toBe('5.4 KB');
  });

  test('then a pdf download reports its format and size', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'content-file-'));
    const pdfPath = path.join(directory, 'notes.pdf');
    writeFileSync(pdfPath, Buffer.from('not-a-font'));

    expect(readContentFileDetails(pdfPath)).toEqual({
      filename: 'notes.pdf',
      format: 'PDF',
      bytes: 10,
    });
  });

  test('then the Monolith Black file is an OpenType font', () => {
    const fontPath = path.join(
      __dirname,
      '../../content/posts/monolith-black/monolith-black.otf',
    );

    expect(readContentFileDetails(fontPath)).toMatchObject({
      filename: 'monolith-black.otf',
      format: 'OpenType',
      bytes: 5568,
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
    expect(resolveContentFile(root, ['posts', 'face', 'clip.mp4'])).toBe(
      path.join(root, 'posts', 'face', 'clip.mp4'),
    );
  });
});
