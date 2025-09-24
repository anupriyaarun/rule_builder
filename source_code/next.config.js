const { composePlugins, withNx } = require('@nx/next');

const nextConfig = {
  nx: {
    svgr: false,
  },
  experimental: {
    serverActions: true,
  },
};

const plugins = [withNx];

module.exports = composePlugins(...plugins)(nextConfig);
