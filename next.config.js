/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The app runs entirely in the browser, so production is a static export
  // (out/) served by nginx and no Next.js server is exposed.
  output: "export",
};
module.exports = nextConfig;
