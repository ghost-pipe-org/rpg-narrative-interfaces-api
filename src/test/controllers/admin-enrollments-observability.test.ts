import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app";
import {
	cleanupTestData,
	createSession,
	createUser,
	enrollUserInSession,
} from "../helpers";
import { prisma } from "../setup";

describe("Admin Enrollments and Observability Routes", () => {
	let adminToken: string;
	let playerToken: string;
	let masterId: string;
	let playerId: string;

	beforeEach(async () => {
		await cleanupTestData();

		const admin = await createUser({
			email: "admin-obs@example.com",
			password: "Password123",
			role: "ADMIN",
		});

		const adminAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: admin.email, password: admin.password });
		adminToken = adminAuth.body.token;

		const master = await createUser({
			email: "master-obs@example.com",
			password: "Password123",
			role: "MASTER",
		});
		masterId = master.id;

		const player = await createUser({
			name: "Jogador Inscrito",
			email: "player-obs@example.com",
			password: "Password123",
			role: "PLAYER",
		});
		playerId = player.id;

		const playerAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: player.email, password: player.password });
		playerToken = playerAuth.body.token;
	});

	describe("GET /admin/sessions/:sessionId/enrollments & DELETE /admin/enrollments/:enrollmentId", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			const session = await createSession({
				title: "Mesa Inscritos",
				masterId,
				status: "APROVADA",
			});

			await request(app)
				.get(`/admin/sessions/${session.id}/enrollments`)
				.expect(401);

			await request(app)
				.get(`/admin/sessions/${session.id}/enrollments`)
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should list enrollments, remove one, and record audit log", async () => {
			const session = await createSession({
				title: "Mesa com Lista",
				masterId,
				status: "APROVADA",
			});

			await enrollUserInSession(playerId, session.id);

			const listRes = await request(app)
				.get(`/admin/sessions/${session.id}/enrollments`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(listRes.body.data.enrollments).toHaveLength(1);
			const enrollmentId = listRes.body.data.enrollments[0].id;

			await request(app)
				.delete(`/admin/enrollments/${enrollmentId}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(204);

			const remaining = await prisma.sessionEnrollment.count({
				where: { sessionId: session.id },
			});
			expect(remaining).toBe(0);

			const auditRes = await request(app)
				.get("/admin/audit-logs?action=ADMIN_REMOVE_ENROLLMENT")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(auditRes.body.data).toHaveLength(1);
			expect(auditRes.body.pagination.total).toBe(1);
		});

		it("should return 404 when removing a non-existent enrollment", async () => {
			await request(app)
				.delete("/admin/enrollments/00000000-0000-0000-0000-000000000000")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(404);
		});
	});

	describe("GET /admin/mail-queue & POST /admin/mail-queue/:jobId/retry", () => {
		it("should return enabled: false gracefully in test environment", async () => {
			const response = await request(app)
				.get("/admin/mail-queue")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data).toEqual({
				enabled: false,
				counts: null,
				failedJobs: [],
			});

			await request(app)
				.post("/admin/mail-queue/1/retry")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(400);
		});
	});
});
