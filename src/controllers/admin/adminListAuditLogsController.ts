import { PrismaAdminAuditLogsRepository } from "@/repositories/prisma/prismaAdminAuditLogsRepository";
import type { Request, Response } from "express";

export async function adminListAuditLogsController(
	req: Request,
	res: Response,
) {
	const action =
		typeof req.query.action === "string" && req.query.action.trim()
			? req.query.action.trim()
			: undefined;
	const targetType =
		typeof req.query.targetType === "string" && req.query.targetType.trim()
			? req.query.targetType.trim()
			: undefined;
	const adminId =
		typeof req.query.adminId === "string" && req.query.adminId.trim()
			? req.query.adminId.trim()
			: undefined;
	const page = Math.max(1, Number(req.query.page) || 1);
	const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

	try {
		const repository = new PrismaAdminAuditLogsRepository();
		const { logs, total } = await repository.list({
			action,
			targetType,
			adminId,
			page,
			limit,
		});

		return res.status(200).json({
			data: logs,
			pagination: {
				total,
				page,
				limit,
				totalPages: Math.ceil(total / limit),
			},
		});
	} catch (error) {
		console.error("Error listing audit logs:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
