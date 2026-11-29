import type { PostsRepository } from "@/repositories/postsRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { PostAlreadyPublishedError } from "@/services/errors/postAlreadyPublishedError";
import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import type { Post } from "@prisma/client";

interface PublishPostServiceRequest {
	postId: string;
	authorId: string;
}

interface PublishPostServiceResponse {
	post: Post;
}

export class PublishPostService {
	constructor(
		private postsRepository: PostsRepository,
		private usersRepository: UsersRepository,
	) {}

	async execute({
		postId,
		authorId,
	}: PublishPostServiceRequest): Promise<PublishPostServiceResponse> {
		const user = await this.usersRepository.findById(authorId);

		if (!user || user.role !== "ADMIN") {
			throw new UnauthorizedBlogActionError();
		}

		const existingPost = await this.postsRepository.findById(postId);

		if (!existingPost) {
			throw new PostNotFoundError();
		}

		if (existingPost.status === "PUBLICADO") {
			throw new PostAlreadyPublishedError();
		}

		const post = await this.postsRepository.update(postId, {
			status: "PUBLICADO",
			publishedAt: new Date(),
		});

		return { post };
	}
}
