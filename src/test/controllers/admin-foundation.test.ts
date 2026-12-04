import { PrismaAdminAuditLogsRepository } from "@/repositories/prisma/prismaAdminAuditLogsRepository";
import { recordAdminAction } from "@/services/admin/recordAdminAction";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app";
import { cleanupTestData, createUser } from "../helpers";
import { prisma } from "../setup";

describe("Admin Foundation", () => {
	let adminId: string;
	let adminToken: string;
	let playerToken: string;

	beforeEach(async () => {
		await cleanupTestData();

		const admin = await createUser({
			email: "admin-foundation@example.com",
			password: "Password123",
			role: "ADMIN",
		});
		adminId = admin.id;

		const adminAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: admin.email, password: admin.password });
		adminToken = adminAuth.body.token;

		const player = await createUser({
			email: "player-foundation@example.com",
			password: "Password123",
			role: "PLAYER",
		});

		const playerAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: player.email, password: player.password });
		playerToken = playerAuth.body.token;
	});

	describe("GET /admin/session", () => {
		it("should return 401 without token", async () => {
			await request(app).get("/admin/session").expect(401);
		});

		it("should return 403 for PLAYER role", async () => {
			await request(app)
				.get("/admin/session")
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should return 200 with admin data for valid ADMIN", async () => {
			const response = await request(app)
				.get("/admin/session")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data).toMatchObject({
				id: adminId,
				role: "ADMIN",
			});
		});

		it("should immediately deny access if ADMIN role is revoked in database", async () => {
			await prisma.user.update({
				where: { id: adminId },
				data: { role: "PLAYER" },
			});

			await request(app)
				.get("/admin/session")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(403);
		});
	});

	describe("recordAdminAction", () => {
		it("should persist and list admin audit logs", async () => {
			await recordAdminAction({
				adminId,
				action: "UPDATE_USER_ROLE",
				targetType: "User",
				targetId: "00000000-0000-0000-0000-000000000001",
				metadata: { from: "PLAYER", to: "MASTER" },
			});

			const repository = new PrismaAdminAuditLogsRepository();
			const result = await repository.list({
				action: "UPDATE_USER_ROLE",
				page: 1,
				limit: 10,
			});

			expect(result.total).toBe(1);
			expect(result.logs[0].action).toBe("UPDATE_USER_ROLE");
			expect(result.logs[0].admin.id).toBe(adminId);
			expect(result.logs[0].metadata).toEqual({
				from: "PLAYER",
				to: "MASTER",
			});
		});
	});
});
