import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "standalone",
    reactStrictMode: false,
    images: {
        remotePatterns: [
            // NextJS <Image> component needs to whitelist domains for src={}
            {
                hostname: "lh3.googleusercontent.com",
            },
            {
                hostname: "pbs.twimg.com",
            },
            {
                hostname: "images.unsplash.com",
            },
            {
                hostname: "logos-world.net",
            },
        ],
    },
    serverExternalPackages: ["knex"],
};

module.exports = nextConfig;
