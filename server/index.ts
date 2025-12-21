import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import dotenv from "dotenv";
dotenv.config({ path: "./server/.env" });

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Request Logging Middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  // Global Error Handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });

  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  /* ===================== CRON JOB / KEEP-ALIVE ===================== */
  // This prevents the server from idling on platforms like Replit/Render
  const KEEP_ALIVE_URL = `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co/api/ping`;

  // Note: NODE_ENV is usually "production" when deployed
  if (process.env.NODE_ENV === "production" || process.env.REPL_SLUG) {
    setInterval(() => {
      fetch(KEEP_ALIVE_URL)
        .then(() => console.log("📡 Cron Job: Self-ping successful. Server is awake."))
        .catch((err) => console.error("📡 Cron Job: Self-ping failed:", err.message));
    }, 1000 * 60 * 14); // Pings every 14 minutes
  }

  /* ===================== SERVER START ===================== */
  const port = parseInt(process.env.PORT || "5000", 10);

  server.listen(
    {
      port,
      host: "0.0.0.0", // ✅ Changed from 127.0.0.1 to allow external access
      backlog: 511,
    },
    () => {
      log(`✅ serving on port ${port} (Keep-alive active every 14m)`);
    }
  );
})();
