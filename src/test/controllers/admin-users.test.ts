import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app";
import { cleanupTestData, createEmailToken, createUser } from "../helpers";
import { prisma } from "../setup";

describe("Admin Users Routes", () => {
	let adminId: string;
	let adminToken: string;
	let playerId: string;
	let playerToken: string;

	beforeEach(async () => {
		await cleanupTestData();

		const admin = await createUser({
			email: "admin-users@example.com",
			password: "Password123",
			role: "ADMIN",
		});
		adminId = admin.id;

		const adminAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: admin.email, password: admin.password });
		adminToken = adminAuth.body.token;

		const player = await createUser({
			name: "Carla Typo",
			email: "carla.erro@gmial.con",
			password: "Password123",
			role: "PLAYER",
			emailVerified: false,
		});
		playerId = player.id;

		const verifiedPlayer = await createUser({
			name: "Pedro Verificado",
			email: "pedro@example.com",
			password: "Password123",
			role: "PLAYER",
			emailVerified: true,
		});

		const playerAuth = await request(app).post("/users/authenticate").send({
			email: verifiedPlayer.email,
			password: verifiedPlayer.password,
		});
		playerToken = playerAuth.body.token;
	});

	describe("GET /admin/users", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			await request(app).get("/admin/users").expect(401);

			await request(app)
				.get("/admin/users")
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should filter users by search, role, and emailVerified", async () => {
			const response = await request(app)
				.get("/admin/users?search=carla&emailVerified=false")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data).toHaveLength(1);
			expect(response.body.data[0].email).toBe("carla.erro@gmial.con");
			expect(response.body.pagination.total).toBe(1);
		});
	});

	describe("GET /admin/users/:userId", () => {
		it("should return user details and 404 when not found", async () => {
			const response = await request(app)
				.get(`/admin/users/${playerId}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data.id).toBe(playerId);
			expect(response.body.data.passwordHash).toBeUndefined();

			await request(app)
				.get("/admin/users/00000000-0000-0000-0000-000000000000")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(404);
		});
	});

	describe("PATCH /admin/users/:userId", () => {
		it("should update email, clear googleId, invalidate old tokens, and log audit", async () => {
			await prisma.user.update({
				where: { id: playerId },
				data: { googleId: "google-sub-123" },
			});
			await createEmailToken(playerId, "EMAIL_VERIFICATION");

			const response = await request(app)
				.patch(`/admin/users/${playerId}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					email: "carla.correta@gmail.com",
					enrollment: "202410999",
					role: "MASTER",
					emailVerified: true,
				})
				.expect(200);

			expect(response.body.data).toMatchObject({
				email: "carla.correta@gmail.com",
				enrollment: "202410999",
				role: "MASTER",
				emailVerified: true,
				googleId: null,
			});

			const activeTokens = await prisma.emailToken.count({
				where: { userId: playerId, usedAt: null },
			});
			expect(activeTokens).toBe(0);

			const logs = await prisma.adminAuditLog.findMany({
				where: { targetId: playerId, action: "ADMIN_UPDATE_USER" },
			});
			expect(logs).toHaveLength(1);
		});

		it("should return 409 when updating to an already existing email", async () => {
			await request(app)
				.patch(`/admin/users/${playerId}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ email: "pedro@example.com" })
				.expect(409);
		});

		it("should return 400 when trying to demote the last active ADMIN", async () => {
			await request(app)
				.patch(`/admin/users/${adminId}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ role: "PLAYER" })
				.expect(400);
		});
	});

	describe("POST /admin/users/:userId/resend-verification", () => {
		it("should create a new verification token for unverified user", async () => {
			const response = await request(app)
				.post(`/admin/users/${playerId}/resend-verification`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.sent).toBe(true);

			const tokenCount = await prisma.emailToken.count({
				where: {
					userId: playerId,
					type: "EMAIL_VERIFICATION",
					usedAt: null,
				},
			});
			expect(tokenCount).toBe(1);
		});
	});
});
