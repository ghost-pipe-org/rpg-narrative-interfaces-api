import { validationErrorBody } from "@/lib/validationError";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const updatePostSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(3, "Título deve ter pelo menos 3 caracteres")
			.max(255, "Título deve ter no máximo 255 caracteres")
			.optional(),
		summary: z
			.string()
			.max(500, "Resumo deve ter no máximo 500 caracteres")
			.nullable()
			.optional(),
		content: z.string().min(1, "Conteúdo é obrigatório").optional(),
		coverImageUrl: z
			.string()
			.url("URL da imagem de capa inválida")
			.nullable()
			.optional(),
		categoryIds: z
			.array(z.string().uuid("ID de categoria inválido"))
			.optional(),
	})
	.strict();

export const validateUpdatePost = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const result = updatePostSchema.safeParse(req.body);

	if (!result.success) {
		return res
			.status(400)
			.json(validationErrorBody(result.error, "Dados de post inválidos"));
	}

	req.body = result.data;
	next();
};
