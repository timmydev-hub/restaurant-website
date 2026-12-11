/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'prisma', 'handlebars', 'cloudinary'],
    outputFileTracingIncludes: {
      '/**': ['./node_modules/.prisma/client/**'],
    },
  },
};

module.exports = nextConfig;
