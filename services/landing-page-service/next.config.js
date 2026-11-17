module.exports = {
    reactStrictMode: true,
    images: {
        unoptimized: true,
    },
    output: "standalone",
    // Only rewrite for non-production environments
    // In production, this is handled by nginx
    rewrites: () =>
        process.env.NODE_ENV !== "production"
            ? [
                  {
                      source: "/f/:path*",
                      destination: `https://${process.env.AWS_S3_BUCKET_NAME}.s3.amazonaws.com/:path*`,
                  },
              ]
            : [],
};
