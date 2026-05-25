import { asyncHandler } from "../../common/middleware/async-handler";
import { authService } from "./auth.service";

export const authController = {
  register: asyncHandler(async (req, res) => {
    res.status(201).json(await authService.register(req.body));
  }),

  login: asyncHandler(async (req, res) => {
    res.json(await authService.login(req.body));
  }),

  refresh: asyncHandler(async (req, res) => {
    res.json(await authService.refresh(req.body.refreshToken));
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.body.refreshToken);
    res.status(204).send();
  }),

  me: asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
};
