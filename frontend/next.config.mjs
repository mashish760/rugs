// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      "dbramante1928.com",
      "dbramante-api.eighteenpixels.in",
      "m.media-amazon.com",
      "dbramante.s3.ap-south-1.amazonaws.com",
      "truebymart.s3.ap-south-1.amazonaws.com",
      "truebuymart.eighteenpixels.in",
      "truebuymart-s3-bucket.s3.ap-south-1.amazonaws.com"
    ],
     remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3004',
        pathname: '/uploads/**',
      },
    ],
  },
  env: {
    BASE_URL: process.env.BASE_URL,
    X_API_KEY: process.env.X_API_KEY,
    HOME_URL: process.env.HOME_URL,
    RAZORPAY_KEY: process.env.RAZORPAY_KEY,
  },
  reactStrictMode: false,
};

export default nextConfig;
