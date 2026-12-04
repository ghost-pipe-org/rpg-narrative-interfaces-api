import { AdminRemoveEnrollmentService } from "@/services/admin/adminRemoveEnrollmentService";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminRemoveEnrollmentController(
	req: Request,
	res: Response,
) {
	const { enrollmentId } = req.params;

	if (!uuidSchema.safeParse(enrollmentId).success) {
		return res.status(404).json({ message: "Inscrição não encontrada" });
	}

	const adminId = (req.user as { id: string }).id;

	try {
		const service = new AdminRemoveEnrollmentService();
		await service.execute({ enrollmentId, adminId });
		return res.status(204).send();
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		console.error("Error removing enrollment as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
