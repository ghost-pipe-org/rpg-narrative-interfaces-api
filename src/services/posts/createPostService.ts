import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { generateUniqueSlug } from "@/lib/slugify";
import type { CategoriesRepository } from "@/repositories/categoriesRepository";
import type { PostsRepository } from "@/repositories/postsRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { CategoryNotFoundError } from "@/services/errors/categoryNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";
import type { Post } from "@prisma/client";

interface CreatePostServiceRequest {
	title: string;
	summary?: string;
	content: string;
	coverImageUrl?: string;
	categoryIds?: string[];
	authorId: string;
}

interface CreatePostServiceResponse {
	post: Post;
}

export class CreatePostService {
	constructor(
		private postsRepository: PostsRepository,
		private usersRepository: UsersRepository,
		private categoriesRepository: CategoriesRepository,
	) {}

	async execute({
		title,
		summary,
		content,
		coverImageUrl,
		categoryIds,
		authorId,
	}: CreatePostServiceRequest): Promise<CreatePostServiceResponse> {
		const user = await this.usersRepository.findById(authorId);

		if (!user || user.role !== "ADMIN") {
			throw new UnauthorizedBlogActionError();
		}

		const uniqueCategoryIds = categoryIds ? [...new Set(categoryIds)] : [];

		for (const categoryId of uniqueCategoryIds) {
			const category = await this.categoriesRepository.findById(categoryId);

			if (!category) {
				throw new CategoryNotFoundError();
			}
		}

		const slug = await generateUniqueSlug(title, (candidate) =>
			this.postsRepository.slugExists(candidate),
		);

		const post = await this.postsRepository.create({
			title,
			slug,
			summary,
			content: sanitizeHtml(content),
			coverImageUrl,
			status: "RASCUNHO",
			author: {
				connect: { id: authorId },
			},
			...(uniqueCategoryIds.length > 0 && {
				categories: {
					create: uniqueCategoryIds.map((categoryId) => ({
						category: {
							connect: { id: categoryId },
						},
					})),
				},
			}),
		});

		return { post };
	}
}
