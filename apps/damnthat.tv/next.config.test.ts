import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

type Redirect = {
  source: string;
  destination: string;
  permanent: boolean;
};

describe('given words URLs', () => {
  test('then they permanently redirect to posts', async () => {
    const config = require('./next.config.js') as {
      redirects: () => Promise<Redirect[]>;
    };
    const redirects = await config.redirects();

    expect(redirects).toEqual([
      {
        source: '/words',
        destination: '/posts',
        permanent: true,
      },
      {
        source: '/words/:uid',
        destination: '/posts/:uid',
        permanent: true,
      },
      {
        source: '/content-images/words/:path*',
        destination: '/content-images/posts/:path*',
        permanent: true,
      },
    ]);
  });
});
