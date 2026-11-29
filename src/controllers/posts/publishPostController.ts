import { PostAlreadyPublishedError } from "@/services/errors/postAlreadyPublishedError";
import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import { makePublishPostService } from "@/services/factories/makePublishPostService";
import type { Request, Response } from "express";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function publishPostController(req: Request, res: Response) {
	const { postId } = req.params;

	if (!uuidSchema.safeParse(postId).success) {
		return res.status(404).json({ message: "Post not found." });
	}

	const publishPostService = makePublishPostService();
	const authorId = (req.user as { id: string }).id;

	try {
		const { post } = await publishPostService.execute({ postId, authorId });

		return res.status(200).json({ data: post });
	} catch (error) {
		if (error instanceof PostNotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		if (error instanceof UnauthorizedBlogActionError) {
			return res.status(403).json({ message: error.message });
		}
		if (error instanceof PostAlreadyPublishedError) {
			return res.status(400).json({ message: error.message });
		}

		console.error("Error publishing post:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
