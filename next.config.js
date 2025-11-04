/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: [],
    formats: ['image/avif', 'image/webp'],
  },
  eslint: {
    ignoreDuringBuilds: true, // 忽略 eslint 检查
  },
  typescript: {
    ignoreBuildErrors: true, // 忽略 TypeScript 检查
  },
  compiler: {
    // Enables the styled-components SWC transform
    styledComponents: true,
  },
  // Webpack configuration
  webpack: (config, { isServer }) => {
    // Add any webpack configurations here
    return config;
  },
  // Disable Turbopack explicitly for now
  experimental: {
    turbo: undefined
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    // Important: return the modified config
    return config;
  },
  experimental: {
    // Enable concurrent features
    // concurrentFeatures: true,
    // Enable server components (if using Next.js 12+)
    // serverComponents: true,
  },
  // Environment variables that should be exposed to the browser
  env: {
    NEXT_PUBLIC_APP_NAME: 'Wordle Solver',
  },
};

module.exports = nextConfig;
