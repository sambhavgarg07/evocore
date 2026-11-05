import { defineConfig } from "vite";

// In development the React app calls /api/... and Vite forwards it to the Express server (npm run server).
export default defineConfig({
  server: {
    proxy: { "/api": { target: `http://localhost:${process.env.PORT || 3001}`, changeOrigin: true } },
  },
});
