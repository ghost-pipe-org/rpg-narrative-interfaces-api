import { AdminListUsersService } from "@/services/admin/adminListUsersService";
import type { UserRole } from "@prisma/client";
import type { Request, Response } from "express";

const VALID_ROLES = new Set<UserRole>(["PLAYER", "MASTER", "ADMIN"]);

export async function adminListUsersController(req: Request, res: Response) {
	const search =
		typeof req.query.search === "string" ? req.query.search : undefined;
	const rawRole =
		typeof req.query.role === "string" ? req.query.role : undefined;
	const role =
		rawRole && VALID_ROLES.has(rawRole as UserRole)
			? (rawRole as UserRole)
			: undefined;

	let emailVerified: boolean | undefined;
	if (req.query.emailVerified === "true") emailVerified = true;
	if (req.query.emailVerified === "false") emailVerified = false;

	const page = Number(req.query.page) || 1;
	const limit = Number(req.query.limit) || 20;

	try {
		const service = new AdminListUsersService();
		const result = await service.execute({
			search,
			role,
			emailVerified,
			page,
			limit,
		});

		return res.status(200).json(result);
	} catch (error) {
		console.error("Error listing users as admin:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
