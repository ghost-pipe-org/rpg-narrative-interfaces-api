import { prisma } from "@/lib/prisma";
import type { Prisma, UserRole } from "@prisma/client";

export interface AdminListUsersRequest {
	search?: string;
	role?: UserRole;
	emailVerified?: boolean;
	page?: number;
	limit?: number;
}

export class AdminListUsersService {
	async execute({
		search,
		role,
		emailVerified,
		page = 1,
		limit = 20,
	}: AdminListUsersRequest) {
		const normalizedPage = Math.max(1, Math.trunc(page));
		const normalizedLimit = Math.min(100, Math.max(1, Math.trunc(limit)));
		const normalizedSearch = search?.trim();

		const where: Prisma.UserWhereInput = {};

		if (role) {
			where.role = role;
		}
		if (emailVerified !== undefined) {
			where.emailVerified = emailVerified;
		}
		if (normalizedSearch) {
			where.OR = [
				{ name: { contains: normalizedSearch, mode: "insensitive" } },
				{ email: { contains: normalizedSearch, mode: "insensitive" } },
				{ enrollment: { contains: normalizedSearch, mode: "insensitive" } },
			];
		}

		const [users, total] = await Promise.all([
			prisma.user.findMany({
				where,
				select: {
					id: true,
					name: true,
					email: true,
					enrollment: true,
					phoneNumber: true,
					role: true,
					emailVerified: true,
					googleId: true,
					createdAt: true,
					updatedAt: true,
					_count: {
						select: {
							createdSessions: true,
							enrollments: true,
						},
					},
				},
				orderBy: { createdAt: "desc" },
				skip: (normalizedPage - 1) * normalizedLimit,
				take: normalizedLimit,
			}),
			prisma.user.count({ where }),
		]);

		return {
			data: users,
			pagination: {
				total,
				page: normalizedPage,
				limit: normalizedLimit,
				totalPages: Math.ceil(total / normalizedLimit),
			},
		};
	}
}
