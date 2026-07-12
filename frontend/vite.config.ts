import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // Allow the preview URL(s) served through the Kubernetes ingress /
    // Cloudflare tunnel. Using `true` disables Vite's host-header check
    // entirely, which is the right thing here because the actual host is
    // set by the reverse proxy at runtime and can change.
    allowedHosts: true,
    hmr: {
      overlay: false,
    },
  },
  preview: {
    host: "::",
    allowedHosts: true,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
