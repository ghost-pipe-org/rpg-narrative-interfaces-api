import { AdminGetUserDetailService } from "@/services/admin/adminGetUserDetailService";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function adminGetUserDetailController(
	req: Request,
	res: Response,
) {
	const { userId } = req.params;

	if (!uuidSchema.safeParse(userId).success) {
		return res.status(404).json({ message: "Usuário não encontrado" });
	}

	try {
		const service = new AdminGetUserDetailService();
		const { user } = await service.execute(userId);
		return res.status(200).json({ data: user });
	} catch (error) {
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		console.error("Error fetching user detail as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
