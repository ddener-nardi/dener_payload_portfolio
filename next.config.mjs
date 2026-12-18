import { withPayload } from "@payloadcms/next/withPayload";
export default withPayload({
  reactStrictMode: true,
  poweredByHeader: false,
  output: "standalone",
  ...(process.env.NEXT_BUILD_CPUS
    ? {
        experimental: {
          cpus: Number(process.env.NEXT_BUILD_CPUS),
          staticGenerationMaxConcurrency: 2,
        },
      }
    : {}),
  outputFileTracingIncludes: {
    "/": ["./seed-assets/**/*"],
  },
  // Deliver metadata in the document head for browsers and all crawlers.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      "/api/projects/:path*",
      "/api/pages/:path*",
      "/api/globals/:path*",
      "/api/users/:path*",
      "/admin/:path*",
    ].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
});
