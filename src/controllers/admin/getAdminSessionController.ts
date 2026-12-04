import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import type { Request, Response } from "express";

const usersRepository = new PrismaUsersRepository();

export async function getAdminSessionController(req: Request, res: Response) {
	const userId = (req.user as { id: string }).id;

	try {
		const user = await usersRepository.findById(userId);

		if (!user) {
			return res.status(404).json({ message: "Usuário não encontrado" });
		}

		return res.status(200).json({
			data: {
				id: user.id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
		});
	} catch (error) {
		console.error("Error fetching admin session:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
