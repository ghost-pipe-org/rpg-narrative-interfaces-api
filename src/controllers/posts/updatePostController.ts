import { CategoryNotFoundError } from "@/services/errors/categoryNotFoundError";
import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { SlugAlreadyExistsError } from "@/services/errors/slugAlreadyExistsError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makeUpdatePostService } from "@/services/factories/makeUpdatePostService";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function updatePostController(req: Request, res: Response) {
	const { postId } = req.params;

	if (!uuidSchema.safeParse(postId).success) {
		return res.status(404).json({ message: "Post not found." });
	}

	const updatePostService = makeUpdatePostService();
	const authorId = (req.user as { id: string }).id;
	const { title, summary, content, coverImageUrl, categoryIds } = req.body;

	try {
		const { post } = await updatePostService.execute({
			postId,
			authorId,
			title,
			summary,
			content,
			coverImageUrl,
			categoryIds,
		});

		return res.status(200).json({ data: post });
	} catch (error) {
		if (
			error instanceof PostNotFoundError ||
			error instanceof CategoryNotFoundError
		) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}
		if (error instanceof SlugAlreadyExistsError) {
			return res.status(409).json({ message: error.message });
		}

		console.error("Error updating post:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
