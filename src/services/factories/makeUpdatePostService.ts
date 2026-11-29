import { PrismaCategoriesRepository } from "@/repositories/prisma/prismaCategoriesRepository";
import { PrismaPostsRepository } from "@/repositories/prisma/prismaPostsRepository";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import { UpdatePostService } from "@/services/posts/updatePostService";

export function makeUpdatePostService() {
	const postsRepository = new PrismaPostsRepository();
	const usersRepository = new PrismaUsersRepository();
	const categoriesRepository = new PrismaCategoriesRepository();

	return new UpdatePostService(
		postsRepository,
		usersRepository,
		categoriesRepository,
	);
}
