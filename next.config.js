/** @type {import('next').NextConfig} */
const LONG_CACHE = 'public, max-age=31536000, immutable';

const nextConfig = {
    reactStrictMode: true,
    distDir: 'build',
    compress: true,
    experimental: {
        inlineCss: true, // CSS HTML er bhitore, alada blocking request lagbe na
    },
    poweredByHeader: false,
    images: {
        unoptimized: true,
        formats: ['image/webp'],
        minimumCacheTTL: 2592000,
        deviceSizes: [640, 750, 828, 1080, 1200, 1920],
        qualities: [70, 75, 90],
        remotePatterns: [
            { protocol: 'https', hostname: '**.grameenkalyan.com' },
            { protocol: 'https', hostname: 'grameenkalyan.com' },
            { protocol: 'https', hostname: '**.stitbd.app' },
            { protocol: 'https', hostname: 'res.cloudinary.com' },
            { protocol: 'https', hostname: 'globalhealthcaremagazine.com' },
            { protocol: 'https', hostname: 'xray.ufl.edu' },
            { protocol: 'https', hostname: 'alpepllc.com' },
            { protocol: 'https', hostname: 'thumbs.dreamstime.com' },
            { protocol: 'https', hostname: 'healthtechmagazine.net' },
            { protocol: 'https', hostname: 'worldhealthleadersmag.com' },
        ],
    },
    sassOptions: {
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'mixed-decls'],
    },
    async headers() {
        return [
            // fixes "Use efficient cache lifetimes" for files inside /public
            { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: LONG_CACHE }] },
            {
                source: '/:all*(svg|jpg|jpeg|png|webp|avif|ico|woff2)',
                headers: [{ key: 'Cache-Control', value: LONG_CACHE }],
            },
        ];
    },
};

module.exports = nextConfig;