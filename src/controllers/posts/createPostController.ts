import { CategoryNotFoundError } from "@/services/errors/categoryNotFoundError";
import { SlugAlreadyExistsError } from "@/services/errors/slugAlreadyExistsError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makeCreatePostService } from "@/services/factories/makeCreatePostService";
import type { Request, Response } from "express";

export async function createPostController(req: Request, res: Response) {
	const createPostService = makeCreatePostService();
	const authorId = (req.user as { id: string }).id;
	const { title, summary, content, coverImageUrl, categoryIds } = req.body;

	try {
		const { post } = await createPostService.execute({
			title,
			summary,
			content,
			coverImageUrl,
			categoryIds,
			authorId,
		});

		return res.status(201).json({ data: post });
	} catch (error) {
		if (error instanceof CategoryNotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}
		if (error instanceof SlugAlreadyExistsError) {
			return res.status(409).json({ message: error.message });
		}

		console.error("Error creating post:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
