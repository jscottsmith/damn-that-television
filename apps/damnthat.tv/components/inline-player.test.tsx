import type { ComponentProps } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { InlinePlayer } from '@workspace/ui/components/inline-player';

type ObserverCallback = IntersectionObserverCallback;

const observers: Array<{
  callback: ObserverCallback;
  elements: Element[];
}> = [];

class IntersectionObserverStub {
  callback: ObserverCallback;
  elements: Element[] = [];
  root = null;
  rootMargin = '';
  thresholds = [0];

  constructor(callback: ObserverCallback) {
    this.callback = callback;
    observers.push(this);
  }

  observe(element: Element) {
    this.elements.push(element);
  }

  unobserve(element: Element) {
    this.elements = this.elements.filter((entry) => entry !== element);
  }

  disconnect() {
    this.elements = [];
  }

  takeRecords() {
    return [];
  }
}

function installMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

function mockMediaPlayback() {
  const paused = new WeakMap<HTMLMediaElement, boolean>();

  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(
    function (this: HTMLMediaElement) {
      paused.set(this, false);
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    },
  );

  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
    function (this: HTMLMediaElement) {
      paused.set(this, true);
      this.dispatchEvent(new Event('pause'));
    },
  );

  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get() {
      return paused.get(this) ?? true;
    },
  });
}

function setIntersecting(isIntersecting: boolean) {
  const observer = observers.at(-1);
  const target = observer?.elements[0];
  if (!observer || !target) {
    throw new Error('InlinePlayer did not observe a frame');
  }

  act(() => {
    observer.callback(
      [
        {
          isIntersecting,
          target,
          intersectionRatio: isIntersecting ? 1 : 0,
          time: 0,
          boundingClientRect: target.getBoundingClientRect(),
          intersectionRect: target.getBoundingClientRect(),
          rootBounds: null,
        },
      ],
      observer as unknown as IntersectionObserver,
    );
  });
}

function renderPlayer(
  props: Partial<ComponentProps<typeof InlinePlayer>> = {},
) {
  return render(
    <InlinePlayer
      src="/static/posts/example/clip.mp4"
      label="Example clip"
      muted
      loop
      autoPlay
      {...props}
    />,
  );
}

beforeEach(() => {
  observers.length = 0;
  installMatchMedia();
  mockMediaPlayback();
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: IntersectionObserverStub,
  });
  Object.defineProperty(document, 'fullscreenElement', {
    configurable: true,
    get: () => null,
  });
  Object.defineProperty(document, 'pictureInPictureElement', {
    configurable: true,
    get: () => null,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLVideoElement.prototype, 'captureStream');
});

describe('given an inline player', () => {
  test('then it pauses when the frame leaves the viewport', () => {
    renderPlayer();
    const video = document.querySelector('video');
    expect(video).toBeTruthy();

    setIntersecting(true);
    expect(video?.paused).toBe(false);

    setIntersecting(false);
    expect(video?.paused).toBe(true);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  test('then it resumes when the frame returns if playback was still wanted', () => {
    renderPlayer();
    const video = document.querySelector('video');

    setIntersecting(true);
    setIntersecting(false);
    expect(video?.paused).toBe(true);

    setIntersecting(true);
    expect(video?.paused).toBe(false);
  });

  test('then a user pause stays paused after the frame returns', () => {
    renderPlayer();
    const video = document.querySelector('video');

    setIntersecting(true);
    expect(video?.paused).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(video?.paused).toBe(true);

    setIntersecting(false);
    setIntersecting(true);
    expect(video?.paused).toBe(true);
  });

  test('then a click-to-play clip resumes after leaving and returning', () => {
    renderPlayer({ autoPlay: false, loop: false });
    const video = document.querySelector('video');

    setIntersecting(true);
    expect(video?.paused).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(video?.paused).toBe(false);

    setIntersecting(false);
    expect(video?.paused).toBe(true);

    setIntersecting(true);
    expect(video?.paused).toBe(false);
  });

  test('then an autoplay clip that starts offscreen resumes when it enters view', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 2000,
      top: 2000,
      bottom: 2400,
      left: 0,
      right: 640,
      width: 640,
      height: 400,
      toJSON() {
        return {};
      },
    });

    renderPlayer();
    const video = document.querySelector('video');
    expect(video).toBeTruthy();

    act(() => {
      void video?.play();
    });
    expect(video?.paused).toBe(true);

    setIntersecting(true);
    expect(video?.paused).toBe(false);
  });

  test('then the mute button stays hidden when the clip has no audio track', () => {
    Object.defineProperty(HTMLMediaElement.prototype, 'readyState', {
      configurable: true,
      get: () => 2,
    });
    HTMLVideoElement.prototype.captureStream = () =>
      ({
        getAudioTracks: () => [],
      }) as unknown as MediaStream;

    renderPlayer();
    setIntersecting(true);

    expect(
      screen.queryByRole('button', { name: 'Turn audio on' }),
    ).not.toBeInTheDocument();
  });

  test('then the mute button shows when the clip has an audio track', () => {
    Object.defineProperty(HTMLMediaElement.prototype, 'readyState', {
      configurable: true,
      get: () => 2,
    });
    HTMLVideoElement.prototype.captureStream = () =>
      ({
        getAudioTracks: () => [{}],
      }) as unknown as MediaStream;

    renderPlayer();
    setIntersecting(true);

    expect(
      screen.getByRole('button', { name: 'Turn audio on' }),
    ).toBeInTheDocument();
  });

  test('then fullscreen playback continues while the inline frame is offscreen', () => {
    renderPlayer();
    const video = document.querySelector('video');
    const frame = document.querySelector('[data-slot="inline-player"]');

    setIntersecting(true);
    expect(video?.paused).toBe(false);

    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => frame,
    });

    setIntersecting(false);
    expect(video?.paused).toBe(false);
  });
});
