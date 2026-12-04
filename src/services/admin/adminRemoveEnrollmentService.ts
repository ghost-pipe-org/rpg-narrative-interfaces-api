import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/services/errors/notFoundError";
import { recordAdminAction } from "./recordAdminAction";

export class AdminRemoveEnrollmentService {
	async execute({
		enrollmentId,
		adminId,
	}: {
		enrollmentId: string;
		adminId: string;
	}) {
		const existing = await prisma.sessionEnrollment.findUnique({
			where: { id: enrollmentId },
			include: {
				user: { select: { id: true, name: true, email: true } },
				session: { select: { id: true, title: true } },
			},
		});

		if (!existing) {
			throw new NotFoundError("Inscrição não encontrada");
		}

		await prisma.sessionEnrollment.delete({
			where: { id: enrollmentId },
		});

		await recordAdminAction({
			adminId,
			action: "ADMIN_REMOVE_ENROLLMENT",
			targetType: "SessionEnrollment",
			targetId: existing.id,
			metadata: {
				sessionId: existing.session.id,
				sessionTitle: existing.session.title,
				userId: existing.user.id,
				userEmail: existing.user.email,
			},
		});
	}
}
