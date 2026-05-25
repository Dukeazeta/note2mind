import { Router } from "express";
import { validate } from "../../common/middleware/validate";
import { requireAuth } from "./auth.middleware";
import { authController } from "./auth.controller";
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from "./auth.schemas";

export const authRouter = Router();

authRouter.post("/register", validate({ body: registerSchema }), authController.register);
authRouter.post("/login", validate({ body: loginSchema }), authController.login);
authRouter.post("/refresh", validate({ body: refreshSchema }), authController.refresh);
authRouter.post("/logout", validate({ body: logoutSchema }), authController.logout);
authRouter.get("/me", requireAuth, authController.me);
