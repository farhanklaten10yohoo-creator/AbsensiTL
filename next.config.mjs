const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // face-api dipakai di browser saja
    config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false, crypto: false, os: false };
    return config;
  },
};
export default nextConfig;
