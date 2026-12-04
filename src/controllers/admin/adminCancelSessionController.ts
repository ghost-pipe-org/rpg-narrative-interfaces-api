import { PrismaSessionsRepository } from "@/repositories/prisma/prismaSessionsRepository";
import { AdminCancelSessionService } from "@/services/admin/adminCancelSessionService";
import { InvalidSessionError } from "@/services/errors/invalidSessionError";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminCancelSessionController(
	req: Request,
	res: Response,
) {
	const { sessionId } = req.params;

	if (!uuidSchema.safeParse(sessionId).success) {
		return res.status(404).json({ message: "Sessão não encontrada" });
	}

	const adminId = (req.user as { id: string }).id;
	const { cancelEvent } = req.body;

	try {
		const service = new AdminCancelSessionService(
			new PrismaSessionsRepository(),
		);
		const { session } = await service.execute({
			sessionId,
			adminId,
			cancelEvent,
		});

		return res.status(200).json({ data: session });
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof InvalidSessionError) {
			return res
				.status(400)
				.json({ message: "Apenas sessões aprovadas podem ser canceladas." });
		}

		console.error("Error canceling session as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
