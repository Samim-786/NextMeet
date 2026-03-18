// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // FIX: Merged both duplicate headers() into one + replaced webpack with turbopack
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,DELETE,OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value: "camera=*, microphone=*, display-capture=*",
          },
        ],
      },
    ];
  },

  // Replaces the webpack externals config — not needed with Turbopack
  turbopack: {},
};

module.exports = nextConfig;