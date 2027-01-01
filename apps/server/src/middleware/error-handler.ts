import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next
) => {
  const message = error instanceof Error ? error.message : "Unknown error";

  response.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message: env.NODE_ENV === "production"
      ? "An unexpected error occurred"
      : message
  });
};
