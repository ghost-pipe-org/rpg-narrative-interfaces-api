import { Router } from "express";
import { validateAdminSession } from "../middlewares/validateAdminSession";
import { validateAdminUpdateSession } from "../middlewares/validateAdminUpdateSession";
import { validateCancelApprovedSession } from "../middlewares/validateCancelApprovedSession";
import { adminCancelSessionController } from "./adminCancelSessionController";
import { adminUpdateSessionController } from "./adminUpdateSessionController";
import { getAdminDashboardStatsController } from "./getAdminDashboardStatsController";
import { getAdminSessionController } from "./getAdminSessionController";

const adminRouter = Router();

adminRouter.get(
	"/admin/session",
	validateAdminSession(),
	getAdminSessionController,
);

adminRouter.get(
	"/admin/dashboard/stats",
	validateAdminSession(),
	getAdminDashboardStatsController,
);

adminRouter.patch(
	"/admin/sessions/:sessionId",
	validateAdminSession(),
	validateAdminUpdateSession,
	adminUpdateSessionController,
);

adminRouter.patch(
	"/admin/sessions/:sessionId/cancel",
	validateAdminSession(),
	validateCancelApprovedSession,
	adminCancelSessionController,
);

export default adminRouter;
