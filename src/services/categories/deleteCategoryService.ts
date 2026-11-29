import type { CategoriesRepository } from "@/repositories/categoriesRepository";
import type { UsersRepository } from "@/repositories/usersRepository";
import { CategoryNotFoundError } from "@/services/errors/categoryNotFoundError";
import { UnauthorizedBlogActionError } from "@/services/errors/unauthorizedBlogActionError";

interface DeleteCategoryServiceRequest {
	categoryId: string;
	authorId: string;
}

export class DeleteCategoryService {
	constructor(
		private categoriesRepository: CategoriesRepository,
		private usersRepository: UsersRepository,
	) {}

	async execute({
		categoryId,
		authorId,
	}: DeleteCategoryServiceRequest): Promise<void> {
		const user = await this.usersRepository.findById(authorId);

		if (!user || user.role !== "ADMIN") {
			throw new UnauthorizedBlogActionError();
		}

		const category = await this.categoriesRepository.findById(categoryId);

		if (!category) {
			throw new CategoryNotFoundError();
		}

		await this.categoriesRepository.delete(categoryId);
	}
}
