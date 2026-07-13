import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import uploadRoutes from "./routes/upload.js";
import adminRoutes from "./routes/admin.js";
import postingRoutes from "./routes/postings.js";
import applicationRoutes from "./routes/applications.js";
import educatorRoutes from "./routes/educator.js";
import institutionRoutes from "./routes/institution.js";
import notificationRoutes from "./routes/notifications.js";

const app = express();

// ---------- Middleware ----------
app.use(
    cors({
        origin: env.CLIENT_URL,
        credentials: true,
    })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ---------- Health Check ----------
app.get("/api/health", (_req, res) => {
    res.json({
        success: true,
        message: "SubHive API is running",
        timestamp: new Date().toISOString(),
    });
});

// ---------- Routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/postings", postingRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/educator", educatorRoutes);
app.use("/api/institution", institutionRoutes);
app.use("/api/notifications", notificationRoutes);

// ---------- 404 Handler ----------
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

// ---------- Global Error Handler ----------
app.use(
    (
        err: Error,
        _req: express.Request,
        res: express.Response,
        _next: express.NextFunction
    ) => {
        console.error("[ERROR]", err.message);
        res.status(500).json({
            success: false,
            message:
                env.NODE_ENV === "production"
                    ? "Internal server error"
                    : err.message,
        });
    }
);

// ---------- Start Server ----------
const start = async () => {
    await connectDB();

    app.listen(env.PORT, () => {
        console.log(`\n🔶 SubHive Server running on port ${env.PORT}`);
        console.log(`   Environment: ${env.NODE_ENV}`);
        console.log(`   Client URL:  ${env.CLIENT_URL}`);
        console.log(`   Health:      http://localhost:${env.PORT}/api/health\n`);
    });
};

start();