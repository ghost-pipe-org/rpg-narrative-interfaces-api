import type { SessionsRepository } from "@/repositories/sessionsRepository";
import { MaxPlayersBelowEnrollmentsError } from "@/services/errors/maxPlayersBelowEnrollmentsError";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Prisma, Session, SessionPeriod } from "@prisma/client";
import { recordAdminAction } from "./recordAdminAction";

interface AdminUpdateSessionRequest {
	sessionId: string;
	adminId: string;
	location?: string;
	approvedDate?: Date;
	period?: SessionPeriod;
	maxPlayers?: number;
}

interface AdminUpdateSessionResponse {
	session: Session;
}

export class AdminUpdateSessionService {
	constructor(private sessionsRepository: SessionsRepository) {}

	async execute({
		sessionId,
		adminId,
		location,
		approvedDate,
		period,
		maxPlayers,
	}: AdminUpdateSessionRequest): Promise<AdminUpdateSessionResponse> {
		const existing = await this.sessionsRepository.findById(sessionId);

		if (!existing) {
			throw new NotFoundError("Sessão não encontrada");
		}

		if (maxPlayers !== undefined && maxPlayers < existing.enrollments.length) {
			throw new MaxPlayersBelowEnrollmentsError();
		}

		const data: Prisma.SessionUpdateInput = {};
		const changes: Record<string, unknown> = {};

		if (location !== undefined) {
			data.location = location;
			changes.location = { from: existing.location, to: location };
		}
		if (approvedDate !== undefined) {
			data.approvedDate = approvedDate;
			changes.approvedDate = {
				from: existing.approvedDate?.toISOString() ?? null,
				to: approvedDate.toISOString(),
			};
		}
		if (period !== undefined) {
			data.period = period;
			changes.period = { from: existing.period, to: period };
		}
		if (maxPlayers !== undefined) {
			data.maxPlayers = maxPlayers;
			changes.maxPlayers = { from: existing.maxPlayers, to: maxPlayers };
		}

		const session = await this.sessionsRepository.update(sessionId, data);

		await recordAdminAction({
			adminId,
			action: "ADMIN_UPDATE_SESSION",
			targetType: "Session",
			targetId: session.id,
			metadata: {
				title: session.title,
				type: session.type,
				changes: changes as Prisma.InputJsonValue,
			},
		});

		return { session };
	}
}
