// Allow next/image to load photos served by our own API (local uploads) in any environment
const apiHost = (() => {
  try {
    const { protocol, hostname } = new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api');
    return { protocol: protocol.replace(':', ''), hostname };
  } catch {
    return null;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Serve the site under a sub-path (e.g. https://domain.com/imoveis) when NEXT_PUBLIC_BASE_PATH is set at build time
  basePath: (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, ''),
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' }, // demo listing photos
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '127.0.0.1' },
      ...(apiHost ? [apiHost] : []),
    ],
  },
};

export default nextConfig;
