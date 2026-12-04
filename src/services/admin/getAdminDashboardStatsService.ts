import { prisma } from "@/lib/prisma";

export interface EventStatusCounts {
	total: number;
	pending: number;
	approved: number;
	rejected: number;
	canceled: number;
}

export interface AdminDashboardStats {
	sessions: EventStatusCounts;
	workshops: EventStatusCounts;
	users: {
		total: number;
		verified: number;
		unverified: number;
		masters: number;
		admins: number;
	};
	enrollments: {
		total: number;
		activeSlotsFilled: number;
		totalApprovedSlots: number;
	};
}

export class GetAdminDashboardStatsService {
	async execute(): Promise<AdminDashboardStats> {
		const [
			sessionGroups,
			userTotal,
			userVerified,
			userMasters,
			userAdmins,
			enrollmentTotal,
			approvedEvents,
		] = await Promise.all([
			prisma.session.groupBy({
				by: ["type", "status"],
				_count: { id: true },
			}),
			prisma.user.count(),
			prisma.user.count({ where: { emailVerified: true } }),
			prisma.user.count({ where: { role: "MASTER" } }),
			prisma.user.count({ where: { role: "ADMIN" } }),
			prisma.sessionEnrollment.count(),
			prisma.session.findMany({
				where: { status: "APROVADA" },
				select: {
					maxPlayers: true,
					_count: { select: { enrollments: true } },
				},
			}),
		]);

		const emptyCounts = (): EventStatusCounts => ({
			total: 0,
			pending: 0,
			approved: 0,
			rejected: 0,
			canceled: 0,
		});

		const sessions = emptyCounts();
		const workshops = emptyCounts();

		for (const group of sessionGroups) {
			const bucket = group.type === "OFICINA" ? workshops : sessions;
			const count = group._count.id;
			bucket.total += count;
			if (group.status === "PENDENTE") bucket.pending += count;
			if (group.status === "APROVADA") bucket.approved += count;
			if (group.status === "REJEITADA") bucket.rejected += count;
			if (group.status === "CANCELADA") bucket.canceled += count;
		}

		let activeSlotsFilled = 0;
		let totalApprovedSlots = 0;
		for (const event of approvedEvents) {
			activeSlotsFilled += event._count.enrollments;
			totalApprovedSlots += event.maxPlayers;
		}

		return {
			sessions,
			workshops,
			users: {
				total: userTotal,
				verified: userVerified,
				unverified: userTotal - userVerified,
				masters: userMasters,
				admins: userAdmins,
			},
			enrollments: {
				total: enrollmentTotal,
				activeSlotsFilled,
				totalApprovedSlots,
			},
		};
	}
}
