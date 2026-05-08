import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./config/env";
import { connectDB } from "./config/db";
import { errorHandler, notFound } from "./middleware/error";
import { requireAuth } from "./middleware/auth";

import authRoutes from "./routes/auth";
import customerRoutes from "./routes/customers";
import goldRateRoutes from "./routes/goldRates";
import loanRoutes from "./routes/loans";
import purchaseRoutes from "./routes/purchases";
import dashboardRoutes from "./routes/dashboard";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (env.corsOrigins.includes("*") || env.corsOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.use(
  "/api",
  rateLimit({
    windowMs: 60_000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", env: env.nodeEnv, time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);

// Protected
app.use("/api/customers", requireAuth, customerRoutes);
app.use("/api/gold-rates", requireAuth, goldRateRoutes);
app.use("/api/loans", requireAuth, loanRoutes);
app.use("/api/purchases", requireAuth, purchaseRoutes);
app.use("/api/dashboard", requireAuth, dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDB(env.mongoUri, env.mongoDb);
    // eslint-disable-next-line no-console
    console.log(`[db] connected to MongoDB (${env.mongoDb})`);
    app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`[server] listening on http://localhost:${env.port}`);
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("[server] failed to start", e);
    process.exit(1);
  }
}

void start();
