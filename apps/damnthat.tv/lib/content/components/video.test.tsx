import { screen } from '@testing-library/react';
import { renderServer } from '../../../test/render-server';
import { Video } from './video';

describe('given a gallery video', () => {
  test('then it plays the resolved file', async () => {
    await renderServer(
      Video({
        src: '/content-files/posts/lg-g5/gallery/intro-1080p.mp4',
        label: "Life's good when you play more",
      }),
    );

    const player = screen.getByRole('region', {
      name: "Life's good when you play more",
    });
    const video = player.querySelector('video');
    expect(video).toHaveAttribute(
      'src',
      '/content-files/posts/lg-g5/gallery/intro-1080p.mp4',
    );
  });
});
