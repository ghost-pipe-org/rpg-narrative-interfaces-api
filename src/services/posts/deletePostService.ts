import type { PostsRepository } from "@/repositories/postsRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";

interface DeletePostServiceRequest {
	postId: string;
	authorId: string;
}

export class DeletePostService {
	constructor(
		private postsRepository: PostsRepository,
		private usersRepository: UsersRepository,
	) {}

	async execute({ postId, authorId }: DeletePostServiceRequest): Promise<void> {
		const user = await this.usersRepository.findById(authorId);

		if (!user || user.role !== "ADMIN") {
			throw new UnauthorizedBlogActionError();
		}

		const existingPost = await this.postsRepository.findById(postId);

		if (!existingPost) {
			throw new PostNotFoundError();
		}

		await this.postsRepository.delete(postId);
	}
}
