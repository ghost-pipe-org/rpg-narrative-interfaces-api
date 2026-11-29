import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makeDeletePostService } from "@/services/factories/makeDeletePostService";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function deletePostController(req: Request, res: Response) {
	const { postId } = req.params;

	if (!uuidSchema.safeParse(postId).success) {
		return res.status(404).json({ message: "Post not found." });
	}

	const deletePostService = makeDeletePostService();
	const authorId = (req.user as { id: string }).id;

	try {
		await deletePostService.execute({ postId, authorId });

		return res.status(204).send();
	} catch (error) {
		if (error instanceof PostNotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}

		console.error("Error deleting post:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
