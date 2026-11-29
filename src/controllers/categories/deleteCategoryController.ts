import { CategoryNotFoundError } from "@/services/errors/categoryNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makeDeleteCategoryService } from "@/services/factories/makeDeleteCategoryService";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function deleteCategoryController(req: Request, res: Response) {
	const { categoryId } = req.params;

	if (!uuidSchema.safeParse(categoryId).success) {
		return res.status(404).json({ message: "Category not found." });
	}

	const deleteCategoryService = makeDeleteCategoryService();
	const authorId = (req.user as { id: string }).id;

	try {
		await deleteCategoryService.execute({ categoryId, authorId });

		return res.status(204).send();
	} catch (error) {
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}
		if (error instanceof CategoryNotFoundError) {
			return res.status(404).json({ message: error.message });
		}

		console.error("Error deleting category:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
