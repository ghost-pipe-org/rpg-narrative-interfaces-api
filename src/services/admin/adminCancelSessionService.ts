import type { SessionsRepository } from "@/repositories/sessionsRepository";
import { InvalidSessionError } from "@/services/errors/invalidSessionError";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Session } from "@prisma/client";
import { recordAdminAction } from "./recordAdminAction";

interface AdminCancelSessionRequest {
	sessionId: string;
	adminId: string;
	cancelEvent: string;
}

interface AdminCancelSessionResponse {
	session: Session;
}

export class AdminCancelSessionService {
	constructor(private sessionsRepository: SessionsRepository) {}

	async execute({
		sessionId,
		adminId,
		cancelEvent,
	}: AdminCancelSessionRequest): Promise<AdminCancelSessionResponse> {
		const existing = await this.sessionsRepository.findById(sessionId);

		if (!existing) {
			throw new NotFoundError("Sessão não encontrada");
		}

		if (existing.status !== "APROVADA") {
			throw new InvalidSessionError();
		}

		const trimmedReason = cancelEvent.trim();

		const session = await this.sessionsRepository.update(sessionId, {
			status: "CANCELADA",
			cancelEvent: trimmedReason,
		});

		await recordAdminAction({
			adminId,
			action: "ADMIN_CANCEL_SESSION",
			targetType: "Session",
			targetId: session.id,
			metadata: {
				title: session.title,
				type: session.type,
				cancelEvent: trimmedReason,
				affectedEnrollments: existing.enrollments.length,
			},
		});

		return { session };
	}
}
