import { validationErrorBody } from "@/lib/validationError";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const LOCATION_ALLOWED_CHARS = /^[a-zA-ZÀ-ÿ0-9\s\-()]+$/;
const LOCATION_HAS_LETTER = /[a-zA-ZÀ-ÿ]/;

function formatLocation(value: string): string {
	return value
		.replace(/\s+/g, " ")
		.replace(/(^|[\s\-(])([a-zA-ZÀ-ÿ])/g, (_match, sep: string, ch: string) => {
			return `${sep}${ch.toUpperCase()}`;
		});
}

const approveSessionSchema = z
	.object({
		approvedDate: z.string().datetime({
			message: "A data de aprovação deve ser uma data/hora ISO válida",
		}),
		location: z
			.string({ required_error: "Local é obrigatório" })
			.trim()
			.min(3, { message: "Local deve ter pelo menos 3 caracteres" })
			.max(255, { message: "Local deve ter no máximo 255 caracteres" })
			.regex(LOCATION_ALLOWED_CHARS, {
				message:
					"Local deve conter apenas letras, números, espaços, hífens e parênteses",
			})
			.refine((val) => LOCATION_HAS_LETTER.test(val), {
				message: "Local deve conter pelo menos uma letra",
			})
			.transform(formatLocation),
	})
	.strict();

export const validateApproveSession = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const result = approveSessionSchema.safeParse(req.body);
	if (!result.success) {
		return res.status(400).json(validationErrorBody(result.error));
	}
	req.body = result.data;
	next();
};
