import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/services/errors/notFoundError";

export class AdminGetUserDetailService {
	async execute(userId: string) {
		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: {
				id: true,
				name: true,
				email: true,
				enrollment: true,
				phoneNumber: true,
				role: true,
				emailVerified: true,
				googleId: true,
				createdAt: true,
				updatedAt: true,
				createdSessions: {
					select: {
						id: true,
						title: true,
						type: true,
						status: true,
						approvedDate: true,
						createdAt: true,
					},
					orderBy: { createdAt: "desc" },
					take: 20,
				},
				enrollments: {
					select: {
						id: true,
						status: true,
						createdAt: true,
						session: {
							select: {
								id: true,
								title: true,
								type: true,
								status: true,
								approvedDate: true,
							},
						},
					},
					orderBy: { createdAt: "desc" },
					take: 20,
				},
			},
		});

		if (!user) {
			throw new NotFoundError("Usuário não encontrado");
		}

		return { user };
	}
}
