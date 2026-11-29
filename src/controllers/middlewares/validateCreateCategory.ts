import { validationErrorBody } from "@/lib/validationError";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const createCategorySchema = z
	.object({
		name: z
			.string()
			.trim()
			.min(2, "Nome deve ter pelo menos 2 caracteres")
			.max(100, "Nome deve ter no máximo 100 caracteres"),
	})
	.strict();

export const validateCreateCategory = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const result = createCategorySchema.safeParse(req.body);

	if (!result.success) {
		return res
			.status(400)
			.json(validationErrorBody(result.error, "Dados de categoria inválidos"));
	}

	req.body = result.data;
	next();
};
