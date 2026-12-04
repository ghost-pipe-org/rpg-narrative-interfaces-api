import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/services/errors/notFoundError";

export class AdminListSessionEnrollmentsService {
	async execute(sessionId: string) {
		const session = await prisma.session.findUnique({
			where: { id: sessionId },
			select: {
				id: true,
				title: true,
				type: true,
				status: true,
				approvedDate: true,
				location: true,
				maxPlayers: true,
				enrollments: {
					select: {
						id: true,
						status: true,
						createdAt: true,
						user: {
							select: {
								id: true,
								name: true,
								email: true,
								enrollment: true,
								phoneNumber: true,
							},
						},
					},
					orderBy: { createdAt: "asc" },
				},
			},
		});

		if (!session) {
			throw new NotFoundError("Sessão não encontrada");
		}

		return { session };
	}
}
