import { PrismaCategoriesRepository } from "@/repositories/prisma/prismaCategoriesRepository";
import { PrismaPostsRepository } from "@/repositories/prisma/prismaPostsRepository";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import { CreatePostService } from "@/services/posts/createPostService";

export function makeCreatePostService() {
	const postsRepository = new PrismaPostsRepository();
	const usersRepository = new PrismaUsersRepository();
	const categoriesRepository = new PrismaCategoriesRepository();

	return new CreatePostService(
		postsRepository,
		usersRepository,
		categoriesRepository,
	);
}
