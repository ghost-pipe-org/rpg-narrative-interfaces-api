import { AdminResendVerificationService } from "@/services/admin/adminResendVerificationService";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminResendVerificationController(
	req: Request,
	res: Response,
) {
	const { userId } = req.params;

	if (!uuidSchema.safeParse(userId).success) {
		return res.status(404).json({ message: "Usuário não encontrado" });
	}

	const adminId = (req.user as { id: string }).id;

	try {
		const service = new AdminResendVerificationService();
		const result = await service.execute({ userId, adminId });
		return res.status(200).json(result);
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		console.error("Error resending verification as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
