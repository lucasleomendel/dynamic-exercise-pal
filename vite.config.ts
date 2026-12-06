import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
// Public backend address and publishable key (safe in the browser; RLS protects data).
// Fallbacks keep published builds working even when the build host has no .env.
const PUBLIC_BACKEND_URL = "https://lepswwvnbbyilijjldga.supabase.co";
const PUBLIC_BACKEND_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlcHN3d3ZuYmJ5aWxpampsZGdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUzOTI5MTEsImV4cCI6MjA5MDk2ODkxMX0.yGwlJ4udUNBXUA3lIpEBqLyiF7JCRchZyr6o9ZbdJr4";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const url = env.VITE_SUPABASE_URL || PUBLIC_BACKEND_URL;
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || PUBLIC_BACKEND_KEY;
  return {
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(url),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(key),
  },
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2020",
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Separa bibliotecas grandes em arquivos próprios (cache melhor, carga inicial menor).
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
          motion: ["framer-motion"],
        },
      },
    },
  },
};
});
