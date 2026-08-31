/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  compress: true,
  
  // تعطيل الإعدادات التجريبية لتجنب مشاكل Vercel
  experimental: {
    serverComponentsExternalPackages: ['mongoose'],
  },
  
  // إعدادات الصور - السماح بأي نطاق
  images: {
    unoptimized: true,
  },
  
  // إعدادات الأمان
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
    ];
  },
  
  // تعطيل تحذيرات webpack
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        dns: false,
        child_process: false,
        module: false,
      };
    }
    
    // تجاهل تحذيرات معينة
    config.ignoreWarnings = [
      { module: /node_modules\/mongodb/ },
      { module: /node_modules\/mongoose/ },
    ];
    
    return config;
  },
  
  // تعطيل فحص TypeScript و ESLint أثناء البناء
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // إعدادات الإخراج
  output: 'standalone',
  
  // تحسين الأداء
  swcMinify: true,
};

module.exports = nextConfig;