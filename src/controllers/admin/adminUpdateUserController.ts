import { AdminUpdateUserService } from "@/services/admin/adminUpdateUserService";
import { LastAdminError } from "@/services/errors/lastAdminError";
import { NotFoundError } from "@/services/errors/notFoundError";
import { UserAlreadyExistsError } from "@/services/errors/userAlreadyExistsError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminUpdateUserController(req: Request, res: Response) {
	const { userId } = req.params;

	if (!uuidSchema.safeParse(userId).success) {
		return res.status(404).json({ message: "Usuário não encontrado" });
	}

	const adminId = (req.user as { id: string }).id;
	const { email, enrollment, role, emailVerified } = req.body;

	try {
		const service = new AdminUpdateUserService();
		const { user } = await service.execute({
			userId,
			adminId,
			email,
			enrollment,
			role,
			emailVerified,
		});

		return res.status(200).json({ data: user });
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof UserAlreadyExistsError) {
			return res.status(409).json({ message: error.message });
		}
		if (error instanceof LastAdminError) {
			return res.status(400).json({ message: error.message });
		}

		console.error("Error updating user as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
