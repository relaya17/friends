import { Router, type IRouter } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { meHandler } from "./me-handler.js";

export const authRouter: IRouter = Router();

authRouter.get("/me", authenticate, meHandler);
