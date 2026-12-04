import type { SessionsRepository } from "@/repositories/sessionsRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { recordAdminAction } from "@/services/admin/recordAdminAction";
import { NotFoundError } from "@/services/errors/notFoundError";
import { SessionAlreadyRejectedError } from "@/services/errors/sessionAlreadyRejectedError";

interface rejectSessionServiceRequest {
	sessionId: string;
	userId: string;
	cancelEvent?: string;
}

interface rejectSessionServiceResponse {
	sessionId: string;
	userId: string;
}

export class RejectSessionService {
	constructor(
		private sessionsRepository: SessionsRepository,
		private usersRepository: UsersRepository,
	) {}

	async execute({
		sessionId,
		userId,
		cancelEvent,
	}: rejectSessionServiceRequest): Promise<rejectSessionServiceResponse> {
		const session = await this.sessionsRepository.findById(sessionId);

		if (!session) {
			throw new NotFoundError("Sessão não encontrada");
		}

		if (session.status === "REJEITADA") {
			throw new SessionAlreadyRejectedError();
		}

		const user = await this.usersRepository.findById(userId);

		if (!user) {
			throw new NotFoundError("Usuário não encontrado");
		}

		const trimmedReason = cancelEvent?.trim() || undefined;

		await this.sessionsRepository.update(session.id, {
			status: "REJEITADA",
			...(trimmedReason !== undefined && { cancelEvent: trimmedReason }),
		});

		await recordAdminAction({
			adminId: user.id,
			action: "REJECT_SESSION",
			targetType: "Session",
			targetId: session.id,
			metadata: {
				type: session.type,
				title: session.title,
				...(trimmedReason ? { cancelEvent: trimmedReason } : {}),
			},
		});

		return {
			sessionId: session.id,
			userId: user.id,
		};
	}
}
