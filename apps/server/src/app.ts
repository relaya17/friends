import express, { type Express } from "express";
import { healthRouter, healthHandler } from "./routes/health.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { securityHeaders } from "./middleware/security.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRouter } from "./routes/auth.js";
import { familiesRouter } from "./routes/families.js";
import { parentalControlsRouter } from "./routes/parental-controls.js";
import { adminRouter } from "./routes/admin.js";

export const app: Express = express();

app.disable("x-powered-by");
app.use(requestIdMiddleware);
app.use(securityHeaders);
app.use(express.json({ limit: "1mb" }));

app.use("/api/v1/admin", adminRouter);
app.use("/api/v1", healthRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/families", familiesRouter);
app.use("/api/v1/parental-controls", parentalControlsRouter);

// Backward compatibility with the existing health endpoint.
app.get("/api/health", healthHandler);

app.use(errorHandler);
