import { PrismaSessionsRepository } from "@/repositories/prisma/prismaSessionsRepository";
import { AdminUpdateSessionService } from "@/services/admin/adminUpdateSessionService";
import { MaxPlayersBelowEnrollmentsError } from "@/services/errors/maxPlayersBelowEnrollmentsError";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminUpdateSessionController(
	req: Request,
	res: Response,
) {
	const { sessionId } = req.params;

	if (!uuidSchema.safeParse(sessionId).success) {
		return res.status(404).json({ message: "Sessão não encontrada" });
	}

	const adminId = (req.user as { id: string }).id;
	const { location, approvedDate, period, maxPlayers } = req.body;

	try {
		const service = new AdminUpdateSessionService(
			new PrismaSessionsRepository(),
		);
		const { session } = await service.execute({
			sessionId,
			adminId,
			location,
			approvedDate: approvedDate ? new Date(approvedDate) : undefined,
			period,
			maxPlayers,
		});

		return res.status(200).json({ data: session });
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof MaxPlayersBelowEnrollmentsError) {
			return res.status(400).json({ message: error.message });
		}

		console.error("Error updating session as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
