import { Router } from "express";
import { validateAdminSession } from "../middlewares/validateAdminSession";
import { validateAdminUpdateSession } from "../middlewares/validateAdminUpdateSession";
import { validateAdminUpdateUser } from "../middlewares/validateAdminUpdateUser";
import { validateCancelApprovedSession } from "../middlewares/validateCancelApprovedSession";
import { adminCancelSessionController } from "./adminCancelSessionController";
import { adminGetMailQueueController } from "./adminGetMailQueueController";
import { adminGetUserDetailController } from "./adminGetUserDetailController";
import { adminListAuditLogsController } from "./adminListAuditLogsController";
import { adminListSessionEnrollmentsController } from "./adminListSessionEnrollmentsController";
import { adminListUsersController } from "./adminListUsersController";
import { adminRemoveEnrollmentController } from "./adminRemoveEnrollmentController";
import { adminResendVerificationController } from "./adminResendVerificationController";
import { adminRetryMailJobController } from "./adminRetryMailJobController";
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
	"/admin/sessions/:sessionId/enrollments",
	validateAdminSession(),
	adminListSessionEnrollmentsController,
);

adminRouter.delete(
	"/admin/enrollments/:enrollmentId",
	validateAdminSession(),
	adminRemoveEnrollmentController,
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

adminRouter.get(
	"/admin/audit-logs",
	validateAdminSession(),
	adminListAuditLogsController,
);

adminRouter.get(
	"/admin/mail-queue",
	validateAdminSession(),
	adminGetMailQueueController,
);

adminRouter.post(
	"/admin/mail-queue/:jobId/retry",
	validateAdminSession(),
	adminRetryMailJobController,
);

export default adminRouter;
