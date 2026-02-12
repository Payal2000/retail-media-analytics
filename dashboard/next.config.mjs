/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Vercel-optimized settings
  swcMinify: true,

  // Environment variables available to the client
  env: {
    DEMO_MODE: process.env.DEMO_MODE || 'true',
  },

  // Production optimization
  poweredByHeader: false,

  // Image optimization
  images: {
    domains: [],
    formats: ['image/avif', 'image/webp'],
  },

  // Compression
  compress: true,
}

export default nextConfig
