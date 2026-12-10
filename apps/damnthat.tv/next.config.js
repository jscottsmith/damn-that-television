const path = require('path');

/** @type {import('next').Redirect[]} */
const permanentRedirects = [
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
];

module.exports = {
  transpilePackages: ['@workspace/ui'],
  outputFileTracingRoot: path.join(__dirname, '../../'),
  devIndicators: false,
  turbopack: {
    root: path.join(__dirname, '../../'),
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.giphy.com',
      },
    ],
    minimumCacheTTL: 31536000, // 1 year
    qualities: [75, 90],
  },
  async redirects() {
    return permanentRedirects;
  },
};
