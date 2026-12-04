import { env } from "@/env/index";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const usersRepository = new PrismaUsersRepository();

export const validateAdminSession = () => {
	return async (req: Request, res: Response, next: NextFunction) => {
		const token = req.headers.authorization?.split(" ")[1];

		if (!token) {
			return res.status(401).json({ message: "Token não fornecido" });
		}

		let decoded: { sub: string; role: string };

		try {
			decoded = jwt.verify(token, env.JWT_SECRET) as {
				sub: string;
				role: string;
			};
		} catch {
			return res.status(401).json({ message: "Token inválido" });
		}

		try {
			const user = await usersRepository.findById(decoded.sub);

			if (!user || user.role !== "ADMIN") {
				return res.status(403).json({ message: "Acesso negado" });
			}

			req.user = { id: user.id, role: user.role };
			return next();
		} catch (error) {
			console.error("Error validating admin session:", error);
			return res.status(500).json({ message: "Erro interno no servidor" });
		}
	};
};
