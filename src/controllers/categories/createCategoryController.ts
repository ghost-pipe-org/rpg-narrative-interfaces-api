import { CategoryAlreadyExistsError } from "@/services/errors/categoryAlreadyExistsError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makeCreateCategoryService } from "@/services/factories/makeCreateCategoryService";
import type { Request, Response } from "express";

export async function createCategoryController(req: Request, res: Response) {
	const createCategoryService = makeCreateCategoryService();
	const authorId = (req.user as { id: string }).id;
	const { name } = req.body;

	try {
		const { category } = await createCategoryService.execute({
			name,
			authorId,
		});

		return res.status(201).json({ data: category });
	} catch (error) {
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}
		if (error instanceof CategoryAlreadyExistsError) {
			return res.status(409).json({ message: error.message });
		}

		console.error("Error creating category:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
