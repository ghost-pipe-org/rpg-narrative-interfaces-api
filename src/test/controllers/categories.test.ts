import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app";
import {
	cleanupTestData,
	createCategory,
	createPost,
	createUser,
} from "../helpers";

describe("Categories Routes", () => {
	let adminToken: string;
	let playerToken: string;
	let authorId: string;

	beforeEach(async () => {
		await cleanupTestData();

		const admin = await createUser({
			email: "admin-cat@example.com",
			password: "Password123",
			role: "ADMIN",
		});
		authorId = admin.id;

		const adminAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: admin.email, password: admin.password });
		adminToken = adminAuth.body.token;

		const player = await createUser({
			email: "player-cat@example.com",
			password: "Password123",
			role: "PLAYER",
		});

		const playerAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: player.email, password: player.password });
		playerToken = playerAuth.body.token;
	});

	describe("GET /categories", () => {
		it("should return categories with _count without authentication", async () => {
			const category = await createCategory({
				name: "Dungeons & Dragons",
				slug: "dungeons-dragons",
			});

			await createPost({
				title: "Guia de D&D",
				slug: "guia-de-d-d",
				status: "PUBLICADO",
				authorId,
				categoryIds: [category.id],
			});

			const response = await request(app).get("/categories").expect(200);

			expect(response.body.data).toHaveLength(1);
			expect(response.body.data[0].name).toBe("Dungeons & Dragons");
			expect(response.body.data[0].slug).toBe("dungeons-dragons");
			expect(response.body.data[0]._count).toEqual({ posts: 1 });
		});
	});

	describe("POST /categories", () => {
		it("should return 401 without token", async () => {
			await request(app)
				.post("/categories")
				.send({ name: "Sistemas" })
				.expect(401);
		});

		it("should return 403 for PLAYER role", async () => {
			await request(app)
				.post("/categories")
				.set("Authorization", `Bearer ${playerToken}`)
				.send({ name: "Sistemas" })
				.expect(403);
		});

		it("should create a category with auto-generated slug as ADMIN", async () => {
			const response = await request(app)
				.post("/categories")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ name: "Cenários de RPG" })
				.expect(201);

			expect(response.body.data.name).toBe("Cenários de RPG");
			expect(response.body.data.slug).toBe("cenarios-de-rpg");
		});

		it("should return 409 when creating a duplicate category", async () => {
			await request(app)
				.post("/categories")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ name: "Notícias" })
				.expect(201);

			await request(app)
				.post("/categories")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ name: "Noticias" })
				.expect(409);
		});
	});

	describe("DELETE /categories/:categoryId", () => {
		it("should return 401 without token", async () => {
			const category = await createCategory({
				name: "Eventos",
				slug: "eventos",
			});

			await request(app).delete(`/categories/${category.id}`).expect(401);
		});

		it("should return 403 for PLAYER role", async () => {
			const category = await createCategory({
				name: "Eventos",
				slug: "eventos",
			});

			await request(app)
				.delete(`/categories/${category.id}`)
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should return 404 for non-existent category id", async () => {
			await request(app)
				.delete("/categories/00000000-0000-0000-0000-000000000000")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(404);
		});

		it("should delete an existing category as ADMIN", async () => {
			const category = await createCategory({
				name: "Temporária",
				slug: "temporaria",
			});

			await request(app)
				.delete(`/categories/${category.id}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(204);

			const listResponse = await request(app).get("/categories").expect(200);
			expect(listResponse.body.data).toHaveLength(0);
		});
	});
});
