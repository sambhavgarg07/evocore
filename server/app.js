import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import rewardRoutes from "./routes/rewards.js";
import xpRoutes from "./routes/xp.js";
import { errorHandler, notFound } from "./http.js";

export function createApp(db) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", authRoutes(db), adminRoutes(db), xpRoutes(db), rewardRoutes(db));
  app.use("/api", notFound);

  // After `npm run build`, the same server can host the built frontend.
  const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(join(dist, "index.html")));
  }

  app.use(errorHandler);
  return app;
}
