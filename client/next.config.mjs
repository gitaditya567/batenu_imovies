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
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '127.0.0.1' },
      ...(apiHost ? [apiHost] : []),
    ],
  },
};

export default nextConfig;
