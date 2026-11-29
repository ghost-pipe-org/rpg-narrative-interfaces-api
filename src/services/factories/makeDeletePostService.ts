import { PrismaPostsRepository } from "@/repositories/prisma/prismaPostsRepository";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import { DeletePostService } from "@/services/posts/deletePostService";

export function makeDeletePostService() {
	const postsRepository = new PrismaPostsRepository();
	const usersRepository = new PrismaUsersRepository();

	return new DeletePostService(postsRepository, usersRepository);
}
