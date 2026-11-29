import { PrismaPostsRepository } from "@/repositories/prisma/prismaPostsRepository";
import { PrismaUsersRepository } from "@/repositories/prisma/prismaUsersRepository";
import { ArchivePostService } from "@/services/posts/archivePostService";

export function makeArchivePostService() {
	const postsRepository = new PrismaPostsRepository();
	const usersRepository = new PrismaUsersRepository();

	return new ArchivePostService(postsRepository, usersRepository);
}
