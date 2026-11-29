import { PrismaPostsRepository } from "@/repositories/prisma/prismaPostsRepository";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import { PublishPostService } from "@/services/posts/publishPostService";

export function makePublishPostService() {
	const postsRepository = new PrismaPostsRepository();
	const usersRepository = new PrismaUsersRepository();

	return new PublishPostService(postsRepository, usersRepository);
}
