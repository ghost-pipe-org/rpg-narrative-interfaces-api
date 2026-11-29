import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makeArchivePostService } from "@/services/factories/makeArchivePostService";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function archivePostController(req: Request, res: Response) {
	const { postId } = req.params;

	if (!uuidSchema.safeParse(postId).success) {
		return res.status(404).json({ message: "Post not found." });
	}

	const archivePostService = makeArchivePostService();
	const authorId = (req.user as { id: string }).id;

	try {
		const { post } = await archivePostService.execute({ postId, authorId });

		return res.status(200).json({ data: post });
	} catch (error) {
		if (error instanceof PostNotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}

		console.error("Error archiving post:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
