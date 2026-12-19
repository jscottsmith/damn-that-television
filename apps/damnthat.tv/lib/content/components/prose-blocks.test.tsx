import { createElement } from 'react';
import { renderServer } from '../../../test/render-server';
import { ContentBody } from './prose-blocks';

describe('given a post body', () => {
  test('then consecutive text shares one prose wrapper', async () => {
    await renderServer(
      createElement(
        ContentBody,
        null,
        createElement('h2', null, 'Intro'),
        createElement('p', null, 'A campaign site for the LG G5.'),
        createElement('div', { 'data-slot': 'inline-player' }),
        createElement('h2', null, 'An odd bunch of minigames'),
        createElement('p', null, 'Spin the reels.'),
      ),
    );

    const prose = document.querySelectorAll('[data-slot="prose"]');
    expect(prose).toHaveLength(2);
    expect(prose[0]?.querySelector('h2')).toHaveTextContent('Intro');
    expect(prose[0]?.querySelector('p')).toHaveTextContent(
      'A campaign site for the LG G5.',
    );
    expect(
      document
        .querySelector('[data-slot="inline-player"]')
        ?.closest('[data-slot="prose"]'),
    ).toBeNull();
    expect(prose[1]?.querySelector('h2')).toHaveTextContent(
      'An odd bunch of minigames',
    );
  });
});
