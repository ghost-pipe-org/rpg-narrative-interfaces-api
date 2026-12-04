import { validationErrorBody } from "@/lib/validationError";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const adminUpdateUserSchema = z
	.object({
		email: z.string().trim().email("E-mail inválido").max(255).optional(),
		enrollment: z
			.string()
			.trim()
			.max(9, "Matrícula deve ter no máximo 9 caracteres")
			.transform((val) => (val === "" ? null : val))
			.nullable()
			.optional(),
		role: z.enum(["PLAYER", "MASTER", "ADMIN"]).optional(),
		emailVerified: z.boolean().optional(),
	})
	.strict()
	.refine(
		(data) =>
			data.email !== undefined ||
			data.enrollment !== undefined ||
			data.role !== undefined ||
			data.emailVerified !== undefined,
		{
			message: "Informe pelo menos um campo para atualizar",
		},
	);

export const validateAdminUpdateUser = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const result = adminUpdateUserSchema.safeParse(req.body);
	if (!result.success) {
		return res
			.status(400)
			.json(validationErrorBody(result.error, "Dados de usuário inválidos"));
	}
	req.body = result.data;
	next();
};
