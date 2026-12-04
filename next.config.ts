import type { NextConfig } from "next";
import withPWAInit, {
  runtimeCaching as defaultRuntimeCaching,
} from "@ducanh2912/next-pwa";

const pwaRuntimeCaching = [
  // Never cache authentication, admin, or dashboard routes
  {
    urlPattern: ({ url: { pathname } }: { url: URL }) =>
      pathname === "/login" ||
      pathname.startsWith("/login/") ||
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/dashboard" ||
      pathname.startsWith("/dashboard/"),
    handler: "NetworkOnly" as const,
  },
  // Never cache API routes
  {
    urlPattern: ({
      sameOrigin,
      url: { pathname },
    }: {
      sameOrigin: boolean;
      url: URL;
    }) => sameOrigin && pathname.startsWith("/api/"),
    handler: "NetworkOnly" as const,
    options: {
      cacheName: "apis",
    },
  },
  // Never cache Next.js RSC payloads (?_rsc=* or RSC headers)
  {
    urlPattern: ({
      request,
      url,
      sameOrigin,
    }: {
      request: Request;
      url: URL;
      sameOrigin: boolean;
    }) =>
      sameOrigin &&
      (url.searchParams.has("_rsc") ||
        (request.headers.get("RSC") === "1" &&
          request.headers.get("Next-Router-Prefetch") === "1")),
    handler: "NetworkOnly" as const,
    options: {
      cacheName: "pages-rsc-prefetch",
    },
  },
  {
    urlPattern: ({
      request,
      url,
      sameOrigin,
    }: {
      request: Request;
      url: URL;
      sameOrigin: boolean;
    }) =>
      sameOrigin &&
      (url.searchParams.has("_rsc") || request.headers.get("RSC") === "1"),
    handler: "NetworkOnly" as const,
    options: {
      cacheName: "pages-rsc",
    },
  },
  // Preserve static asset caching and force dynamic page routes to NetworkOnly
  ...defaultRuntimeCaching
    .filter((entry) => {
      const name = entry.options?.cacheName;
      return (
        name !== "apis" &&
        name !== "pages-rsc-prefetch" &&
        name !== "pages-rsc"
      );
    })
    .map((entry) => {
      if (entry.options?.cacheName === "pages") {
        return {
          ...entry,
          handler: "NetworkOnly" as const,
          options: {
            cacheName: "pages",
          },
        };
      }
      return entry;
    }),
];

const withPWA = withPWAInit({
  dest: "public",
  register: true,
  disable: process.env.NODE_ENV === "development",
  cacheStartUrl: false,
  dynamicStartUrl: false,
  extendDefaultRuntimeCaching: false,
  workboxOptions: {
    skipWaiting: true,
    clientsClaim: true,
    runtimeCaching: pwaRuntimeCaching,
  },
});

function safeParseUrl(value?: string): URL | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed);
  } catch {
    return null;
  }
}

const SUPABASE_HOSTNAME =
  safeParseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)?.hostname ||
  "lzqpkpsofoqpvxcngauf.supabase.co";

const nextConfig: NextConfig = {
  compress: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    cpus: 1,
    workerThreads: false,
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
    serverActions: {
      bodySizeLimit: "50mb",
    },
    proxyClientMaxBodySize: "50mb",
  },
  outputFileTracingExcludes: {
    "*": ["./1node_modules/**", "1node_modules/**"],
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
      {
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|ico|woff|woff2)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.pmthiq.online",
          },
        ],
        destination: "https://pmthiq.online/:path*",
        permanent: true,
      },
      {
        source: "/activities/:path*",
        destination: "/projects/:path*",
        permanent: true,
      },
      {
        source: "/activities",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/post/:path*",
        destination: "/PtPost/:path*",
        permanent: true,
      },
      {
        source: "/post",
        destination: "/PtPost",
        permanent: true,
      },
    ];
  },
  webpack: (config, { isServer, dev }) => {
    if (!isServer && !dev && config.optimization?.splitChunks) {
      config.optimization.splitChunks = {
        ...config.optimization.splitChunks,
        maxAsyncRequests: 3,
        maxInitialRequests: 3,
        minSize: 100000,
      };
    }
    return config;
  },
  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pmthiq.online",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.pmthiq.online",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "pmthiq.online",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "localhost",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.in",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: SUPABASE_HOSTNAME,
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
        pathname: "/**",
      },
    ],
  },
};

export default withPWA(nextConfig);