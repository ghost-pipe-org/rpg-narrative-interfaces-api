import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type {
	AdminAuditLogsRepository,
	ListAdminAuditLogsFilters,
} from "../adminAuditLogsRepository";

export class PrismaAdminAuditLogsRepository
	implements AdminAuditLogsRepository
{
	async create(data: Prisma.AdminAuditLogCreateInput) {
		return prisma.adminAuditLog.create({ data });
	}

	async list({
		adminId,
		action,
		targetType,
		from,
		to,
		page,
		limit,
	}: ListAdminAuditLogsFilters) {
		const where: Prisma.AdminAuditLogWhereInput = {};

		if (adminId) {
			where.adminId = adminId;
		}
		if (action) {
			where.action = action;
		}
		if (targetType) {
			where.targetType = targetType;
		}
		if (from || to) {
			where.createdAt = {
				...(from && { gte: from }),
				...(to && { lte: to }),
			};
		}

		const [logs, total] = await Promise.all([
			prisma.adminAuditLog.findMany({
				where,
				include: {
					admin: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
				},
				orderBy: { createdAt: "desc" },
				skip: (page - 1) * limit,
				take: limit,
			}),
			prisma.adminAuditLog.count({ where }),
		]);

		return { logs, total };
	}
}
