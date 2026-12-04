import type { AdminAuditLogsRepository } from "@/repositories/adminAuditLogsRepository";
import { PrismaAdminAuditLogsRepository } from "@/repositories/prisma/prismaAdminAuditLogsRepository";
import type { Prisma } from "@prisma/client";

export interface RecordAdminActionInput {
	adminId: string;
	action: string;
	targetType: string;
	targetId: string;
	metadata?: Prisma.InputJsonValue;
}

export async function recordAdminAction(
	input: RecordAdminActionInput,
	repository: AdminAuditLogsRepository = new PrismaAdminAuditLogsRepository(),
) {
	return repository.create({
		action: input.action,
		targetType: input.targetType,
		targetId: input.targetId,
		metadata: input.metadata,
		admin: {
			connect: { id: input.adminId },
		},
	});
}
