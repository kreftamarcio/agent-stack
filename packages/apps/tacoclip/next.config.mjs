/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dev: permite HMR quando o browser usa 127.0.0.1 em vez de localhost
  allowedDevOrigins: ["127.0.0.1"],
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  // Tree-shake pesado: lucide/recharts/dnd — bundle menor, cold start mais rápido
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "@dnd-kit/core",
      "@dnd-kit/sortable",
      "@dnd-kit/utilities",
      "date-fns",
      "swr",
    ],
  },
  // Cache estático agressivo para assets Next
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-DNS-Prefetch-Control", value: "on" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        {
          key: "Referrer-Policy",
          value: "strict-origin-when-cross-origin",
        },
      ],
    },
    {
      source: "/_next/static/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
}

export default nextConfig
