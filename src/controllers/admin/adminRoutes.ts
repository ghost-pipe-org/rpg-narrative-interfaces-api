import { Router } from "express";
import { validateAdminSession } from "../middlewares/validateAdminSession";
import { getAdminSessionController } from "./getAdminSessionController";

const adminRouter = Router();

adminRouter.get(
	"/admin/session",
	validateAdminSession(),
	getAdminSessionController,
);

export default adminRouter;
