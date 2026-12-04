import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app";
import {
	cleanupTestData,
	createSession,
	createUser,
	createWorkshop,
	enrollUserInSession,
} from "../helpers";
import { prisma } from "../setup";

describe("Admin Dashboard and Events Routes", () => {
	let adminToken: string;
	let playerToken: string;
	let masterId: string;
	let playerId: string;

	beforeEach(async () => {
		await cleanupTestData();

		const admin = await createUser({
			email: "admin-events@example.com",
			password: "Password123",
			role: "ADMIN",
		});

		const adminAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: admin.email, password: admin.password });
		adminToken = adminAuth.body.token;

		const master = await createUser({
			email: "master-events@example.com",
			password: "Password123",
			role: "MASTER",
		});
		masterId = master.id;

		const player = await createUser({
			email: "player-events@example.com",
			password: "Password123",
			role: "PLAYER",
		});
		playerId = player.id;

		const playerAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: player.email, password: player.password });
		playerToken = playerAuth.body.token;
	});

	describe("GET /admin/dashboard/stats", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			await request(app).get("/admin/dashboard/stats").expect(401);

			await request(app)
				.get("/admin/dashboard/stats")
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should return aggregated stats for ADMIN", async () => {
			const approvedSession = await createSession({
				title: "Mesa Aprovada",
				masterId,
				status: "APROVADA",
				maxPlayers: 5,
				approvedDate: new Date("2026-12-20T14:00:00Z"),
			});

			await createSession({
				title: "Mesa Pendente",
				masterId,
				status: "PENDENTE",
			});

			await createWorkshop({
				title: "Oficina Pendente",
				facilitatorIds: [masterId],
				status: "PENDENTE",
			});

			await enrollUserInSession(playerId, approvedSession.id);

			const response = await request(app)
				.get("/admin/dashboard/stats")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data.sessions).toMatchObject({
				total: 2,
				pending: 1,
				approved: 1,
			});
			expect(response.body.data.workshops).toMatchObject({
				total: 1,
				pending: 1,
			});
			expect(response.body.data.users.total).toBe(3);
			expect(response.body.data.enrollments).toMatchObject({
				total: 1,
				activeSlotsFilled: 1,
				totalApprovedSlots: 5,
			});
		});
	});

	describe("PATCH /sessions/:sessionId/reject (cancelEvent persistence)", () => {
		it("should persist cancelEvent reason and record audit log", async () => {
			const session = await createSession({
				title: "Mesa para Rejeitar",
				masterId,
				status: "PENDENTE",
			});

			await request(app)
				.patch(`/sessions/${session.id}/reject`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ cancelEvent: "Conflito com o cronograma do evento" })
				.expect(200);

			const updated = await prisma.session.findUnique({
				where: { id: session.id },
			});
			expect(updated?.status).toBe("REJEITADA");
			expect(updated?.cancelEvent).toBe("Conflito com o cronograma do evento");

			const logs = await prisma.adminAuditLog.findMany({
				where: { targetId: session.id, action: "REJECT_SESSION" },
			});
			expect(logs).toHaveLength(1);
		});
	});

	describe("PATCH /admin/sessions/:sessionId", () => {
		it("should update location, maxPlayers and record audit log", async () => {
			const session = await createSession({
				title: "Mesa Editável",
				masterId,
				status: "APROVADA",
				maxPlayers: 4,
				location: "Sala 101",
			});

			const response = await request(app)
				.patch(`/admin/sessions/${session.id}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ location: "Bloco B - Sala 202", maxPlayers: 6 })
				.expect(200);

			expect(response.body.data.location).toBe("Bloco B - Sala 202");
			expect(response.body.data.maxPlayers).toBe(6);

			const logs = await prisma.adminAuditLog.findMany({
				where: { targetId: session.id, action: "ADMIN_UPDATE_SESSION" },
			});
			expect(logs).toHaveLength(1);
		});

		it("should return 400 when reducing maxPlayers below current enrollments", async () => {
			const session = await createSession({
				title: "Mesa com Inscritos",
				masterId,
				status: "APROVADA",
				maxPlayers: 4,
			});

			const secondPlayer = await createUser({
				email: "player2-events@example.com",
				password: "Password123",
				role: "PLAYER",
			});

			await enrollUserInSession(playerId, session.id);
			await enrollUserInSession(secondPlayer.id, session.id);

			await request(app)
				.patch(`/admin/sessions/${session.id}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ maxPlayers: 1 })
				.expect(400);
		});

		it("should return 404 for non-existent session", async () => {
			await request(app)
				.patch("/admin/sessions/00000000-0000-0000-0000-000000000000")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ location: "Sala 303" })
				.expect(404);
		});
	});

	describe("PATCH /admin/sessions/:sessionId/cancel", () => {
		it("should cancel an approved session without 48h restriction and record audit log", async () => {
			const soonDate = new Date(Date.now() + 2 * 60 * 60 * 1000);
			const session = await createSession({
				title: "Mesa Urgente",
				masterId,
				status: "APROVADA",
				approvedDate: soonDate,
			});

			const response = await request(app)
				.patch(`/admin/sessions/${session.id}/cancel`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ cancelEvent: "Imprevisto na sala reservada" })
				.expect(200);

			expect(response.body.data.status).toBe("CANCELADA");
			expect(response.body.data.cancelEvent).toBe(
				"Imprevisto na sala reservada",
			);

			const logs = await prisma.adminAuditLog.findMany({
				where: { targetId: session.id, action: "ADMIN_CANCEL_SESSION" },
			});
			expect(logs).toHaveLength(1);
		});

		it("should return 400 when trying to cancel a non-approved session", async () => {
			const session = await createSession({
				title: "Mesa Pendente",
				masterId,
				status: "PENDENTE",
			});

			await request(app)
				.patch(`/admin/sessions/${session.id}/cancel`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ cancelEvent: "Motivo administrativo válido" })
				.expect(400);
		});
	});
});
