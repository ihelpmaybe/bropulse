import { defineConfig } from "vite";

const proxies = {
  "/pulsex": {
    target: "https://graph.pulsechain.com",
    changeOrigin: true,
    rewrite: () => "/subgraphs/name/pulsechain/pulsexv2",
  },
  // Longer prefix first — otherwise /scan steals /scan-v2.
  "/scan-v2": {
    target: "https://api.scan.pulsechain.com",
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/scan-v2/, "/api/v2"),
  },
  "/scan": {
    target: "https://api.scan.pulsechain.com",
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/scan/, "/api"),
  },
};

export default defineConfig({
  // `npm run build:pages` sets npm_lifecycle_event=build:pages
  base: process.env.npm_lifecycle_event === "build:pages" ? "/bropulse/" : "/",
  server: {
    port: 5188,
    strictPort: true,
    proxy: proxies,
  },
  preview: {
    port: 5188,
    strictPort: true,
    proxy: proxies,
  },
});
