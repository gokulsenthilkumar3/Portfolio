import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Handle subpath deployments (like GitHub Pages or custom proxies)
  trailingSlash: true,
  compress: true,
  poweredByHeader: false,
  // do not let `next dev` write an AGENTS.md into the project
  agentRules: false,
  async redirects() {
    return [
      { source: '/uses', destination: '/now/#tools', permanent: true },
      // Addresses people guess for a resume.
      { source: '/cv', destination: '/resume/', permanent: false },
      { source: '/resume.pdf', destination: '/Gokul_S_Resume.pdf', permanent: false },
    ]
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
      ...(process.env.NODE_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
    ] },
    // Without this, phones and in-app browsers open the PDF in place instead of saving it.
    { source: '/:file([^/]+\\.pdf)', headers: [{ key: 'Content-Disposition', value: 'attachment' }] }]
  },
  experimental: {
    agentUpgrade: false,
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'media.licdn.com',
      },
    ],
    formats: ['image/webp', 'image/avif'],
  },
  compiler: {
    // Strip console.* calls in production builds
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  // TypeScript errors are now surfaced during build (was ignored before)
  typescript: {
    ignoreBuildErrors: false,
  },
}

export default nextConfig
