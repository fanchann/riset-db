// src/app.ts
import express from "express";
import cors from "cors";
import helmet from "helmet";

// Import middleware
import { requestLogger } from "./middleware/logger";
import { errorHandler as errorMiddleware, notFoundHandler } from "./middleware/errorHandler";

// Import routes
import memberRoutes from "./routes/member.routes";
import oauthRoutes from "./routes/oauth.routes";
// import memberProfileRoutes from "./routes/member-profile.routes";
// import memberSettingsRoutes from "./routes/member-settings.routes";
// import rbacRoutes from "./routes/rbac.routes";

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true,
}));

// Logging middleware
app.use(requestLogger);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use("/api", memberRoutes);
app.use("/members", memberRoutes); // For direct member access
app.use("/oauth", oauthRoutes);
// app.use("/api", memberProfileRoutes);
// app.use("/api", memberSettingsRoutes);
// app.use("/api", rbacRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorMiddleware);

export default app;