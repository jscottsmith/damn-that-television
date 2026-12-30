import { fireEvent, render, screen } from '@testing-library/react';
import { SketchIframe } from './sketch-iframe';

describe('given a sketch iframe without a usable src', () => {
  test('then the frame is square on mobile and landscape from md', () => {
    render(<SketchIframe title="Bruhnke Coin" background="#006982" />);

    const frame = document.querySelector('[data-state="missing"]');
    expect(frame).toHaveClass('aspect-square', 'md:aspect-[16/10]');
    expect(frame?.closest('[data-content-block="sketch"]')).toBeTruthy();
  });
});

describe('given a sketch iframe with a live src', () => {
  test('then the sketch stays in the post until fullscreen', () => {
    const requestFullscreen = vi.fn();
    HTMLElement.prototype.requestFullscreen = requestFullscreen;

    render(
      <SketchIframe
        src="https://bruhnke-coin.vercel.app/"
        title="Bruhnke Coin"
        background="#006982"
      />,
    );

    const iframe = screen.getByTitle('Bruhnke Coin');
    const sketch = iframe.closest('[data-content-block="sketch"]');
    expect(iframe).toHaveAttribute('src', 'https://bruhnke-coin.vercel.app/');
    expect(iframe).toHaveAttribute('scrolling', 'no');
    expect(iframe).toHaveClass('overflow-hidden');
    expect(sketch).toBeTruthy();
    expect(iframe.closest('[data-fullscreen="true"]')).toBeNull();
    expect(sketch?.querySelector('[data-fullscreen], .relative')).toHaveClass(
      'relative',
      'aspect-square',
      'md:aspect-[16/10]',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Enter fullscreen' }));

    const frame = document.querySelector('[data-fullscreen="true"]');
    expect(requestFullscreen).not.toHaveBeenCalled();
    expect(frame).toHaveClass('fixed', 'inset-0', 'h-dvh');
    expect(frame).not.toHaveClass('relative');
    expect(frame?.closest('[data-content-block="sketch"]')).toBeNull();
    expect(document.body.contains(frame)).toBe(true);
    expect(screen.getByTitle('Bruhnke Coin')).toBe(iframe);
    expect(
      screen.getByRole('button', { name: 'Exit fullscreen' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Exit fullscreen' }));

    expect(document.querySelector('[data-fullscreen="true"]')).toBeNull();
    expect(screen.getByTitle('Bruhnke Coin')).toBe(iframe);
    expect(iframe.closest('[data-content-block="sketch"]')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Enter fullscreen' }),
    ).toBeInTheDocument();
  });

  test('then Escape restores the inline iframe', () => {
    render(
      <SketchIframe
        src="https://bruhnke-coin.vercel.app/"
        title="Bruhnke Coin"
        background="#006982"
      />,
    );
    const iframe = screen.getByTitle('Bruhnke Coin');

    fireEvent.click(screen.getByRole('button', { name: 'Enter fullscreen' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(document.querySelector('[data-fullscreen="true"]')).toBeNull();
    expect(screen.getByTitle('Bruhnke Coin')).toBe(iframe);
    expect(iframe.closest('[data-content-block="sketch"]')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Enter fullscreen' }),
    ).toBeInTheDocument();
  });
});
