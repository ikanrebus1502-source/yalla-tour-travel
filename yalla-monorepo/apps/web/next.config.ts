import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@yalla/core', '@yalla/db'],
};

export default nextConfig;
