/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "farmers2farmers.codeawesome.com",
      },
    ],
  },
};

export default nextConfig;
