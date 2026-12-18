import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/outreach/past",
        destination: "/outreach#projects",
        permanent: true,
      },
      {
        source: "/outreach/calendar",
        destination: "/calendar",
        permanent: true,
      },
    ];
  },
  images: {
    // Resize on the source CDNs instead of Vercel's metered optimizer.
    // See lib/image-loader.ts.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    remotePatterns: [
      {
        // Only this project's images, not any Sanity project on the CDN.
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: `/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/**`,
      },
      {
        protocol: "https",
        hostname: "images.squarespace-cdn.com",
        pathname: "/content/v1/57b0d73ce58c62414be1ae5e/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
    ],
  },
};

export default nextConfig;
