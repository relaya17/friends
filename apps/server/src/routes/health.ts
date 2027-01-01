import { Router, type RequestHandler, type IRouter } from "express";
import { checkDatabase } from "../db/client.js";

export const healthRouter: IRouter = Router();

export const healthHandler: RequestHandler = async (_request, response) => {
  const database = await checkDatabase();
  const healthy = database !== "unavailable";

  response.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    service: "FRIENDS API",
    version: "v1",
    database,
    timestamp: new Date().toISOString()
  });
};

healthRouter.get("/health", healthHandler);
