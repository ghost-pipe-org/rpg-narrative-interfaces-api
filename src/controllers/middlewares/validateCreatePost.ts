import { validationErrorBody } from "@/lib/validationError";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const createPostSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(3, "Título deve ter pelo menos 3 caracteres")
			.max(255, "Título deve ter no máximo 255 caracteres"),
		summary: z
			.string()
			.max(500, "Resumo deve ter no máximo 500 caracteres")
			.optional(),
		content: z.string().min(1, "Conteúdo é obrigatório"),
		coverImageUrl: z.string().url("URL da imagem de capa inválida").optional(),
		categoryIds: z
			.array(z.string().uuid("ID de categoria inválido"))
			.optional(),
	})
	.strict();

export const validateCreatePost = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const result = createPostSchema.safeParse(req.body);

	if (!result.success) {
		return res
			.status(400)
			.json(validationErrorBody(result.error, "Dados de post inválidos"));
	}

	req.body = result.data;
	next();
};
