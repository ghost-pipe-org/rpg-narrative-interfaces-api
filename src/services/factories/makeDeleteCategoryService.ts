import { PrismaCategoriesRepository } from "@/repositories/prisma/prismaCategoriesRepository";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import { DeleteCategoryService } from "@/services/categories/deleteCategoryService";

export function makeDeleteCategoryService() {
	const categoriesRepository = new PrismaCategoriesRepository();
	const usersRepository = new PrismaUsersRepository();

	return new DeleteCategoryService(categoriesRepository, usersRepository);
}
