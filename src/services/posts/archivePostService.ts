import type { PostsRepository } from "@/repositories/postsRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import type { Post } from "@prisma/client";

interface ArchivePostServiceRequest {
	postId: string;
	authorId: string;
}

interface ArchivePostServiceResponse {
	post: Post;
}

export class ArchivePostService {
	constructor(
		private postsRepository: PostsRepository,
		private usersRepository: UsersRepository,
	) {}

	async execute({
		postId,
		authorId,
	}: ArchivePostServiceRequest): Promise<ArchivePostServiceResponse> {
		const user = await this.usersRepository.findById(authorId);

		if (!user || user.role !== "ADMIN") {
			throw new UnauthorizedBlogActionError();
		}

		const existingPost = await this.postsRepository.findById(postId);

		if (!existingPost) {
			throw new PostNotFoundError();
		}

		const post = await this.postsRepository.update(postId, {
			status: "ARQUIVADO",
		});

		return { post };
	}
}
