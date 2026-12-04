import { Router } from "express";
import { validateAdminSession } from "../middlewares/validateAdminSession";
import { validateAdminUpdateSession } from "../middlewares/validateAdminUpdateSession";
import { validateAdminUpdateUser } from "../middlewares/validateAdminUpdateUser";
import { validateCancelApprovedSession } from "../middlewares/validateCancelApprovedSession";
import { adminCancelSessionController } from "./adminCancelSessionController";
import { adminGetUserDetailController } from "./adminGetUserDetailController";
import { adminListUsersController } from "./adminListUsersController";
import { adminResendVerificationController } from "./adminResendVerificationController";
import { adminUpdateSessionController } from "./adminUpdateSessionController";
import { adminUpdateUserController } from "./adminUpdateUserController";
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

adminRouter.get(
	"/admin/users",
	validateAdminSession(),
	adminListUsersController,
);

adminRouter.get(
	"/admin/users/:userId",
	validateAdminSession(),
	adminGetUserDetailController,
);

adminRouter.patch(
	"/admin/users/:userId",
	validateAdminSession(),
	validateAdminUpdateUser,
	adminUpdateUserController,
);

adminRouter.post(
	"/admin/users/:userId/resend-verification",
	validateAdminSession(),
	adminResendVerificationController,
);

export default adminRouter;
