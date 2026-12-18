const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Point at the monorepo root so Next's file tracer includes hoisted
  // `node_modules/next/dist/compiled/*` (e.g. source-map). Using `web/` alone
  // can ship a serverless function that crashes at runtime with
  // "Cannot find module 'next/dist/compiled/source-map'".
  outputFileTracingRoot: path.join(__dirname, '..'),
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pbs.twimg.com',
      },
      {
        protocol: 'https',
        hostname: '**.twimg.com',
      },
    ],
  },
  // Stricter React checks in development.
  reactStrictMode: true,
}

module.exports = nextConfig
