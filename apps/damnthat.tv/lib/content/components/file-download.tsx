import path from 'node:path';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { SectionSpacing } from '@/components/section-spacing';
import { SurfaceInteractiveSimple } from '@/components/surface-interactive';
import {
  contentFileAbsolutePath,
  formatFileSize,
  readContentFileDetails,
  type ContentFileDetails,
} from '../files';

function extensionLabel(filename: string): string {
  const extension = path.extname(filename).replace('.', '').toUpperCase();
  return extension || 'FILE';
}

function detailItems(details: ContentFileDetails, label: string): string[] {
  const items = label === details.filename ? [] : [details.filename];
  items.push(details.format);

  if (details.bytes != null) {
    items.push(formatFileSize(details.bytes));
  }

  if (details.glyphs != null) {
    items.push(
      `${details.glyphs} ${details.glyphs === 1 ? 'glyph' : 'glyphs'}`,
    );
  }

  return items;
}

export function FileDownload({
  src,
  title,
  description,
  contentRoot,
}: {
  src: string;
  title?: string;
  description?: string;
  contentRoot?: string;
}) {
  const filePath = contentFileAbsolutePath(src, contentRoot);
  if (!filePath) {
    return null;
  }

  const details = readContentFileDetails(filePath);
  const label = title?.trim() || details.filename;

  return (
    <SectionSpacing asChild>
      <section
        data-content-block="file-download"
        className="mx-auto w-full max-w-prose"
      >
        <SurfaceInteractiveSimple asChild>
          <a
            href={src}
            download={details.filename}
            className="group focus-visible:bg-muted flex w-full items-center gap-4 p-3 md:p-4"
          >
            <span className="sr-only">Download</span>
            <span className="bg-secondary text-secondary-foreground flex size-14 shrink-0 items-center justify-center rounded-md px-1 text-center text-xs font-medium tracking-wide">
              {extensionLabel(details.filename)}
            </span>
            <span className="min-w-0 grow">
              <span className="block text-base font-medium md:text-lg">
                {label}
              </span>
              {description ? (
                <span className="text-muted-foreground mt-1 block text-sm text-pretty">
                  {description}
                </span>
              ) : null}
              <span className="text-muted-foreground mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {detailItems(details, label).map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </span>
            </span>
            <ArrowDownTrayIcon
              aria-hidden="true"
              className="text-muted-foreground size-6 shrink-0 transition-transform duration-300 group-hover:translate-y-1"
            />
          </a>
        </SurfaceInteractiveSimple>
      </section>
    </SectionSpacing>
  );
}
