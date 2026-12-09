import { ReadableStream } from 'node:stream/web';
import { TextDecoder } from 'node:util';
import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';

function installRenderGlobals() {
  const target = globalThis as typeof globalThis & {
    ReadableStream?: typeof globalThis.ReadableStream;
    setImmediate?: typeof setImmediate;
  };

  if (typeof target.ReadableStream !== 'function') {
    target.ReadableStream =
      ReadableStream as unknown as typeof globalThis.ReadableStream;
  }

  if (typeof target.setImmediate !== 'function') {
    target.setImmediate = ((callback: () => void) =>
      setTimeout(callback, 0)) as unknown as typeof setImmediate;
  }
}

async function readStream(stream: {
  getReader: () => {
    read: () => Promise<{ done: boolean; value?: Uint8Array }>;
  };
}) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    html += decoder.decode(value, { stream: true });
  }

  return html + decoder.decode();
}

export async function renderServer(node: ReactNode) {
  installRenderGlobals();
  const stream = await renderToReadableStream(node);
  await stream.allReady;
  document.body.innerHTML = await readStream(stream);
}
