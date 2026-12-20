import { fireEvent, render, screen } from '@testing-library/react';
import { CandybarCanvas } from './candybar-canvas';

vi.mock('../sketch', () => ({
  loadSketch: () => new Promise(() => undefined),
}));

vi.mock('@gush/candybar', () => ({
  Canvas: class {
    paused = false;
    start() {}
    stop() {}
    destroy() {}
    handleResize() {}
  },
}));

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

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
  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverStub,
  });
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
  test('then the expand button fills the window without native fullscreen', () => {
    const requestFullscreen = vi.fn();
    HTMLElement.prototype.requestFullscreen = requestFullscreen;

    render(<CandybarCanvas uid="tube-dudes" background="#F4F3EE" />);

    fireEvent.click(screen.getByRole('button', { name: 'Enter fullscreen' }));

    const frame = document.querySelector('[data-fullscreen="true"]');
    expect(requestFullscreen).not.toHaveBeenCalled();
    expect(frame).toHaveClass(
      'fixed',
      'data-[fullscreen=true]:inset-0',
      'data-[fullscreen=true]:h-dvh',
    );
    expect(frame?.parentElement).toBe(document.body);
    expect(
      screen.getByRole('button', { name: 'Exit fullscreen' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Exit fullscreen' }));

    expect(document.querySelector('[data-fullscreen="true"]')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Enter fullscreen' }),
    ).toBeInTheDocument();
  });

  test('then Escape restores the inline canvas', () => {
    render(<CandybarCanvas uid="tube-dudes" background="#F4F3EE" />);

    fireEvent.click(screen.getByRole('button', { name: 'Enter fullscreen' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(document.querySelector('[data-fullscreen="true"]')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Enter fullscreen' }),
    ).toBeInTheDocument();
  });
});
