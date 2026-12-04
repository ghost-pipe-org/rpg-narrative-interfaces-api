import { prisma } from "@/lib/prisma";
import { LastAdminError } from "@/services/errors/lastAdminError";
import { NotFoundError } from "@/services/errors/notFoundError";
import { UserAlreadyExistsError } from "@/services/errors/userAlreadyExistsError";
import type { Prisma, UserRole } from "@prisma/client";
import { recordAdminAction } from "./recordAdminAction";

export interface AdminUpdateUserRequest {
	userId: string;
	adminId: string;
	email?: string;
	enrollment?: string | null;
	role?: UserRole;
	emailVerified?: boolean;
}

export class AdminUpdateUserService {
	async execute({
		userId,
		adminId,
		email,
		enrollment,
		role,
		emailVerified,
	}: AdminUpdateUserRequest) {
		const existing = await prisma.user.findUnique({
			where: { id: userId },
		});

		if (!existing) {
			throw new NotFoundError("Usuário não encontrado");
		}

		if (existing.role === "ADMIN" && role !== undefined && role !== "ADMIN") {
			const adminCount = await prisma.user.count({
				where: { role: "ADMIN" },
			});
			if (adminCount <= 1) {
				throw new LastAdminError();
			}
		}

		const data: Prisma.UserUpdateInput = {};
		const changes: Record<string, unknown> = {};
		let emailChanged = false;

		if (email !== undefined && email !== existing.email) {
			const conflict = await prisma.user.findUnique({
				where: { email },
				select: { id: true },
			});
			if (conflict) {
				throw new UserAlreadyExistsError();
			}

			emailChanged = true;
			data.email = email;
			data.googleId = null;
			changes.email = { from: existing.email, to: email };
			if (existing.googleId) {
				changes.googleIdCleared = true;
			}
		}

		if (enrollment !== undefined && enrollment !== existing.enrollment) {
			data.enrollment = enrollment;
			changes.enrollment = { from: existing.enrollment, to: enrollment };
		}

		if (role !== undefined && role !== existing.role) {
			data.role = role;
			changes.role = { from: existing.role, to: role };
		}

		if (
			emailVerified !== undefined &&
			emailVerified !== existing.emailVerified
		) {
			data.emailVerified = emailVerified;
			changes.emailVerified = {
				from: existing.emailVerified,
				to: emailVerified,
			};
		}

		const updatedUser = await prisma.$transaction(async (tx) => {
			if (emailChanged) {
				await tx.emailToken.updateMany({
					where: { userId, usedAt: null },
					data: { usedAt: new Date() },
				});
			}

			return tx.user.update({
				where: { id: userId },
				data,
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
				},
			});
		});

		await recordAdminAction({
			adminId,
			action: "ADMIN_UPDATE_USER",
			targetType: "User",
			targetId: updatedUser.id,
			metadata: {
				targetEmail: updatedUser.email,
				changes: changes as Prisma.InputJsonValue,
			},
		});

		return { user: updatedUser };
	}
}
