import { validationErrorBody } from "@/lib/validationError";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const LOCATION_ALLOWED_CHARS = /^[a-zA-ZÀ-ÿ0-9\s\-()]+$/;
const LOCATION_HAS_LETTER = /[a-zA-ZÀ-ÿ]/;

const adminUpdateSessionSchema = z
	.object({
		location: z
			.string()
			.trim()
			.min(3, "Local deve ter pelo menos 3 caracteres")
			.max(255, "Local deve ter no máximo 255 caracteres")
			.regex(
				LOCATION_ALLOWED_CHARS,
				"Local deve conter apenas letras, números, espaços, hífens e parênteses",
			)
			.refine((val) => LOCATION_HAS_LETTER.test(val), {
				message: "Local deve conter pelo menos uma letra",
			})
			.optional(),
		approvedDate: z
			.string()
			.datetime("Data aprovada deve estar em formato ISO válido")
			.optional(),
		period: z.enum(["MANHA", "TARDE", "NOITE"]).optional(),
		maxPlayers: z.coerce
			.number()
			.int("Limite de vagas deve ser um número inteiro")
			.min(1, "Limite de vagas deve ser pelo menos 1")
			.max(200, "Limite de vagas inválido")
			.optional(),
	})
	.strict()
	.refine(
		(data) =>
			data.location !== undefined ||
			data.approvedDate !== undefined ||
			data.period !== undefined ||
			data.maxPlayers !== undefined,
		{
			message: "Informe pelo menos um campo para atualizar",
		},
	);

export const validateAdminUpdateSession = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const result = adminUpdateSessionSchema.safeParse(req.body);
	if (!result.success) {
		return res
			.status(400)
			.json(validationErrorBody(result.error, "Dados de sessão inválidos"));
	}
	req.body = result.data;
	next();
};
