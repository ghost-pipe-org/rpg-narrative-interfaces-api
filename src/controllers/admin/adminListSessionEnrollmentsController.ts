import { AdminListSessionEnrollmentsService } from "@/services/admin/adminListSessionEnrollmentsService";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminListSessionEnrollmentsController(
	req: Request,
	res: Response,
) {
	const { sessionId } = req.params;

	if (!uuidSchema.safeParse(sessionId).success) {
		return res.status(404).json({ message: "Sessão não encontrada" });
	}

	try {
		const service = new AdminListSessionEnrollmentsService();
		const { session } = await service.execute(sessionId);
		return res.status(200).json({ data: session });
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		console.error("Error listing session enrollments as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
