import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { generateUniqueSlug } from "@/lib/slugify";
import type { CategoriesRepository } from "@/repositories/categoriesRepository";
import type { PostsRepository } from "@/repositories/postsRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { CategoryNotFoundError } from "@/services/errors/categoryNotFoundError";
import { PostNotFoundError } from "@/services/errors/postNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import type { Post, Prisma } from "@prisma/client";

interface UpdatePostServiceRequest {
	postId: string;
	authorId: string;
	title?: string;
	summary?: string | null;
	content?: string;
	coverImageUrl?: string | null;
	categoryIds?: string[];
}

interface UpdatePostServiceResponse {
	post: Post;
}

export class UpdatePostService {
	constructor(
		private postsRepository: PostsRepository,
		private usersRepository: UsersRepository,
		private categoriesRepository: CategoriesRepository,
	) {}

	async execute({
		postId,
		authorId,
		title,
		summary,
		content,
		coverImageUrl,
		categoryIds,
	}: UpdatePostServiceRequest): Promise<UpdatePostServiceResponse> {
		const user = await this.usersRepository.findById(authorId);

		if (!user || user.role !== "ADMIN") {
			throw new UnauthorizedBlogActionError();
		}

		const existingPost = await this.postsRepository.findById(postId);

		if (!existingPost) {
			throw new PostNotFoundError();
		}

		const data: Prisma.PostUpdateInput = {};

		if (title !== undefined) {
			data.title = title;

			if (title !== existingPost.title) {
				data.slug = await generateUniqueSlug(title, async (candidate) => {
					if (candidate === existingPost.slug) {
						return false;
					}

					return this.postsRepository.slugExists(candidate);
				});
			}
		}

		if (summary !== undefined) {
			data.summary = summary;
		}

		if (content !== undefined) {
			data.content = sanitizeHtml(content);
		}

		if (coverImageUrl !== undefined) {
			data.coverImageUrl = coverImageUrl;
		}

		if (categoryIds !== undefined) {
			const uniqueCategoryIds = [...new Set(categoryIds)];

			for (const categoryId of uniqueCategoryIds) {
				const category = await this.categoriesRepository.findById(categoryId);

				if (!category) {
					throw new CategoryNotFoundError();
				}
			}

			data.categories = {
				deleteMany: {},
				create: uniqueCategoryIds.map((categoryId) => ({
					category: {
						connect: { id: categoryId },
					},
				})),
			};
		}

		const post = await this.postsRepository.update(postId, data);

		return { post };
	}
}
