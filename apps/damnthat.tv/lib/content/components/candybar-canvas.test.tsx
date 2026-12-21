import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CandybarCanvas } from './candybar-canvas';

const { resizeSpy, canvasInstances } = vi.hoisted(() => ({
  resizeSpy: vi.fn(),
  canvasInstances: { count: 0 },
}));

vi.mock('../sketch', () => ({
  loadSketch: () =>
    Promise.resolve({
      stage: { background: '#F4F3EE' },
      createSketch: () => [],
    }),
}));

vi.mock('@gush/candybar', () => ({
  Canvas: class {
    paused = false;
    start() {}
    stop() {}
    destroy() {}
    handleResize = resizeSpy;
    constructor() {
      canvasInstances.count += 1;
    }
  },
}));

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
  root = null;
  rootMargin = '';
  thresholds = [];
}

beforeEach(() => {
  resizeSpy.mockClear();
  canvasInstances.count = 0;
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: IntersectionObserverStub,
  });
});

describe('given a sketch stage without a background', () => {
  test('then the frame is portrait on mobile and landscape from md', () => {
    render(<CandybarCanvas uid="tube-dudes" />);

    const frame = document.querySelector('[data-state="missing"]');
    expect(frame).toHaveClass('aspect-[10/16]', 'md:aspect-[16/10]');
    expect(frame?.closest('[data-content-block="sketch"]')).toBeTruthy();
  });
});

describe('given a sketch stage with a background', () => {
  test('then the sketch stays in the post until fullscreen', async () => {
    const requestFullscreen = vi.fn();
    HTMLElement.prototype.requestFullscreen = requestFullscreen;

    render(<CandybarCanvas uid="tube-dudes" background="#F4F3EE" />);

    await waitFor(() => {
      expect(canvasInstances.count).toBe(1);
    });

    const canvas = document.querySelector('canvas');
    const sketch = canvas?.closest('[data-content-block="sketch"]');
    expect(sketch).toBeTruthy();
    expect(canvas?.closest('[data-fullscreen="true"]')).toBeNull();
    expect(sketch?.querySelector('[data-fullscreen], .relative')).toHaveClass(
      'relative',
      'aspect-[10/16]',
      'md:aspect-[16/10]',
    );

    resizeSpy.mockClear();
    fireEvent(window, new Event('scroll'));

    expect(document.querySelector('canvas')).toBe(canvas);
    expect(canvas?.closest('[data-content-block="sketch"]')).toBe(sketch);
    expect(resizeSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Enter fullscreen' }));

    const frame = document.querySelector('[data-fullscreen="true"]');
    expect(requestFullscreen).not.toHaveBeenCalled();
    expect(frame).toHaveClass('fixed', 'inset-0', 'h-dvh');
    expect(frame).not.toHaveClass('relative');
    expect(frame?.closest('[data-content-block="sketch"]')).toBeNull();
    expect(document.body.contains(frame)).toBe(true);
    expect(document.querySelector('canvas')).toBe(canvas);
    expect(resizeSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Exit fullscreen' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Exit fullscreen' }));

    expect(document.querySelector('[data-fullscreen="true"]')).toBeNull();
    expect(document.querySelector('canvas')).toBe(canvas);
    expect(canvas?.closest('[data-content-block="sketch"]')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Enter fullscreen' }),
    ).toBeInTheDocument();
  });

  test('then Escape restores the inline canvas', async () => {
    render(<CandybarCanvas uid="tube-dudes" background="#F4F3EE" />);

    await waitFor(() => {
      expect(canvasInstances.count).toBe(1);
    });
    const canvas = document.querySelector('canvas');

    fireEvent.click(screen.getByRole('button', { name: 'Enter fullscreen' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(document.querySelector('[data-fullscreen="true"]')).toBeNull();
    expect(document.querySelector('canvas')).toBe(canvas);
    expect(canvas?.closest('[data-content-block="sketch"]')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Enter fullscreen' }),
    ).toBeInTheDocument();
  });
});
