import type { NextConfig } from "next";
const config: NextConfig = {
  images: { unoptimized: true },
  poweredByHeader: false,
  outputFileTracingIncludes: { "/api/proof": ["./assets/**"], "/api/selftest": ["./assets/**"] },
  async headers() {
    return [{ source: "/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};
export default config;
