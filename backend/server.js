import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clerkMiddleware } from "@clerk/express";

import connectDB from "./config/db.js";

import userRoutes from "./routes/userRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import resumeRoutes from "./resumes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const PORT = process.env.PORT || 3001;

const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

// Middleware

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);

app.use(
  express.json({
    limit: "100kb",
  }),
);

app.use(clerkMiddleware());

// Health check

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

// API routes

app.use("/api/users", userRoutes);

app.use("/api/jobs", jobRoutes);

app.use("/api/applications", applicationRoutes);

app.use("/api/resumes", resumeRoutes);

// Serve React frontend in production

if (process.env.NODE_ENV === "production") {
  const publicPath = path.join(__dirname, "public");

  app.use(express.static(publicPath));

  app.get("/{*any}", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/")) {
      return next();
    }

    res.sendFile(path.join(publicPath, "index.html"));
  });
}

// Error handling

app.use(notFound);

app.use(errorHandler);

// Start server

const start = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`CampusBoard running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);

    process.exit(1);
  }
};

start();
