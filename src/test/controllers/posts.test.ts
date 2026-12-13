import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app";
import {
	cleanupTestData,
	createCategory,
	createPost,
	createUser,
} from "../helpers";
import { prisma } from "../setup";

describe("Posts Routes", () => {
	let authorId: string;
	let adminToken: string;
	let playerToken: string;

	beforeEach(async () => {
		await cleanupTestData();

		const author = await createUser({
			email: "author@example.com",
			password: "Password123",
			role: "MASTER",
		});

		authorId = author.id;

		const admin = await createUser({
			email: "admin@example.com",
			password: "Password123",
			role: "ADMIN",
		});

		const adminAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: admin.email, password: admin.password });

		adminToken = adminAuth.body.token;

		const player = await createUser({
			email: "player-posts@example.com",
			password: "Password123",
			role: "PLAYER",
		});

		const playerAuth = await request(app)
			.post("/users/authenticate")
			.send({ email: player.email, password: player.password });

		playerToken = playerAuth.body.token;
	});

	describe("GET /posts", () => {
		it("should return only published posts without authentication", async () => {
			await createPost({
				title: "Published Post",
				slug: "published-post",
				status: "PUBLICADO",
				authorId,
			});

			await createPost({
				title: "Draft Post",
				slug: "draft-post",
				status: "RASCUNHO",
				authorId,
			});

			const response = await request(app).get("/posts").expect(200);

			expect(response.body.data.posts).toHaveLength(1);
			expect(response.body.data.posts[0].slug).toBe("published-post");
			expect(response.body.data.posts[0].status).toBe("PUBLICADO");
		});

		it("should force status to PUBLICADO when status=RASCUNHO is requested without authentication", async () => {
			await createPost({
				title: "Draft Post",
				slug: "draft-post",
				status: "RASCUNHO",
				authorId,
			});

			const response = await request(app)
				.get("/posts?status=RASCUNHO")
				.expect(200);

			expect(response.body.data.posts).toHaveLength(0);
		});

		it("should allow admin to filter drafts via status=RASCUNHO", async () => {
			await createPost({
				title: "Draft Post",
				slug: "draft-post",
				status: "RASCUNHO",
				authorId,
			});

			await createPost({
				title: "Published Post",
				slug: "published-post",
				status: "PUBLICADO",
				authorId,
			});

			const response = await request(app)
				.get("/posts?status=RASCUNHO")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data.posts).toHaveLength(1);
			expect(response.body.data.posts[0].slug).toBe("draft-post");
			expect(response.body.data.posts[0].status).toBe("RASCUNHO");
		});

		it("should return correct total and totalPages with pagination", async () => {
			for (let i = 1; i <= 7; i++) {
				await createPost({
					title: `Published Post ${i}`,
					slug: `published-post-${i}`,
					status: "PUBLICADO",
					authorId,
				});
			}

			const response = await request(app)
				.get("/posts?page=1&limit=5")
				.expect(200);

			expect(response.body.data.posts).toHaveLength(5);
			expect(response.body.data.total).toBe(7);
			expect(response.body.data.page).toBe(1);
			expect(response.body.data.limit).toBe(5);
			expect(response.body.data.totalPages).toBe(2);
		});

		it("should share the limit across blog reads by visitor IPv4 address or IPv6 subnet", async () => {
			const previousTrustProxy = app.get("trust proxy");
			app.set("trust proxy", ["loopback", "198.51.100.10"]);

			try {
				const post = await createPost({ authorId });
				const visitor = "203.0.113.10, 198.51.100.10";
				const otherVisitor = "203.0.113.11, 198.51.100.10";
				const blog = request(app);

				for (let hit = 0; hit < 99; hit++) {
					await blog.get("/posts").set("X-Forwarded-For", visitor).expect(200);
				}

				await blog
					.get(`/posts/${post.slug}`)
					.set("X-Forwarded-For", visitor)
					.expect(200);

				const response = await blog
					.get("/posts")
					.set("X-Forwarded-For", visitor)
					.expect(429);

				expect(response.body).toEqual({
					message: "Muitas requisições. Tente novamente mais tarde.",
				});
				expect(Number(response.headers["retry-after"])).toBeGreaterThan(0);

				await blog
					.get(`/posts/${post.slug}`)
					.set("X-Forwarded-For", visitor)
					.expect(429);
				await blog
					.get("/posts")
					.set("X-Forwarded-For", `203.0.113.12, ${visitor}`)
					.expect(429);
				await blog
					.get("/posts")
					.set("X-Forwarded-For", otherVisitor)
					.expect(200);

				const ipv6Visits = [
					{ ip: "2001:db8::1", remaining: 99 },
					{ ip: "2001:db8:0:ff::2", remaining: 98 },
					{ ip: "2001:db8:0:100::1", remaining: 99 },
				];
				for (const { ip, remaining } of ipv6Visits) {
					const visit = await blog
						.get("/posts")
						.set("X-Forwarded-For", `${ip}, 198.51.100.10`)
						.expect(200);
					expect(visit.headers.ratelimit).toContain(`remaining=${remaining}`);
				}
			} finally {
				app.set("trust proxy", previousTrustProxy);
			}
		});
	});

	describe("GET /posts/:slug", () => {
		it("should return a published post", async () => {
			await createPost({
				title: "Published Post",
				slug: "published-post",
				status: "PUBLICADO",
				authorId,
			});

			const response = await request(app)
				.get("/posts/published-post")
				.expect(200);

			expect(response.body.data).toHaveProperty("slug", "published-post");
			expect(response.body.data).toHaveProperty("status", "PUBLICADO");
		});

		it("should return 404 for a draft post without authentication", async () => {
			await createPost({
				title: "Draft Post",
				slug: "draft-post",
				status: "RASCUNHO",
				authorId,
			});

			await request(app).get("/posts/draft-post").expect(404);
		});

		it("should return a draft post to an authenticated admin", async () => {
			await createPost({
				title: "Draft Post",
				slug: "draft-post",
				status: "RASCUNHO",
				authorId,
			});

			const response = await request(app)
				.get("/posts/draft-post")
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data).toHaveProperty("slug", "draft-post");
			expect(response.body.data).toHaveProperty("status", "RASCUNHO");
		});

		it("should return 404 for a non-existent post", async () => {
			await request(app).get("/posts/non-existent-post").expect(404);
		});
	});

	describe("POST /posts", () => {
		it("should return 401 without token", async () => {
			await request(app)
				.post("/posts")
				.send({ title: "Novo Post", content: "Conteúdo do post" })
				.expect(401);
		});

		it("should return 403 for PLAYER role", async () => {
			await request(app)
				.post("/posts")
				.set("Authorization", `Bearer ${playerToken}`)
				.send({ title: "Novo Post", content: "Conteúdo do post" })
				.expect(403);
		});

		it("should create a draft post with auto-generated unique slug as ADMIN", async () => {
			const category = await createCategory({
				name: "Guias",
				slug: "guias",
			});

			const first = await request(app)
				.post("/posts")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					title: "Introdução ao RPG",
					summary: "Resumo inicial",
					content: "Conteúdo completo do post",
					categoryIds: [category.id],
				})
				.expect(201);

			expect(first.body.data.status).toBe("RASCUNHO");
			expect(first.body.data.slug).toBe("introducao-ao-rpg");

			const second = await request(app)
				.post("/posts")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					title: "Introdução ao RPG",
					content: "Outro conteúdo",
				})
				.expect(201);

			expect(second.body.data.slug).toBe("introducao-ao-rpg-1");
		});

		it("should sanitize content before creating and updating a post", async () => {
			const created = await request(app)
				.post("/posts")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					title: "Guia de RPG",
					content:
						'<p onclick="handler()"><strong>Guia</strong></p><script>scriptContent()</script>',
				})
				.expect(201);

			const id = created.body.data.id;
			const draft = await prisma.post.findUniqueOrThrow({ where: { id } });
			expect(draft.content).toBe("<p><strong>Guia</strong></p>");

			await request(app)
				.patch(`/posts/${id}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					content:
						'<h2>Dados</h2><img src="https://example.com/dice.png" onerror="handler()"><script>scriptContent()</script>',
				})
				.expect(200);

			const updated = await prisma.post.findUniqueOrThrow({ where: { id } });
			expect(updated.content).toBe(
				'<h2>Dados</h2><img src="https://example.com/dice.png">',
			);
		});
	});

	describe("PATCH /posts/:postId", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			const post = await createPost({
				title: "Post Editável",
				slug: "post-editavel",
				status: "RASCUNHO",
				authorId,
			});

			await request(app)
				.patch(`/posts/${post.id}`)
				.send({ title: "Novo Título" })
				.expect(401);

			await request(app)
				.patch(`/posts/${post.id}`)
				.set("Authorization", `Bearer ${playerToken}`)
				.send({ title: "Novo Título" })
				.expect(403);
		});

		it("should update an existing post and regenerate slug when title changes", async () => {
			const post = await createPost({
				title: "Título Antigo",
				slug: "titulo-antigo",
				status: "RASCUNHO",
				authorId,
			});

			const response = await request(app)
				.patch(`/posts/${post.id}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ title: "Título Atualizado", summary: "Resumo novo" })
				.expect(200);

			expect(response.body.data.title).toBe("Título Atualizado");
			expect(response.body.data.slug).toBe("titulo-atualizado");
			expect(response.body.data.summary).toBe("Resumo novo");
		});

		it("should return 404 when updating a non-existent post", async () => {
			await request(app)
				.patch("/posts/00000000-0000-0000-0000-000000000000")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({ title: "Inexistente" })
				.expect(404);
		});
	});

	describe("PATCH /posts/:postId/publish", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			const post = await createPost({
				title: "Post para Publicar",
				slug: "post-para-publicar",
				status: "RASCUNHO",
				authorId,
			});

			await request(app).patch(`/posts/${post.id}/publish`).expect(401);

			await request(app)
				.patch(`/posts/${post.id}/publish`)
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should publish a draft post and return 400 if already published", async () => {
			const post = await createPost({
				title: "Rascunho Pronto",
				slug: "rascunho-pronto",
				status: "RASCUNHO",
				authorId,
			});

			const published = await request(app)
				.patch(`/posts/${post.id}/publish`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(published.body.data.status).toBe("PUBLICADO");
			expect(published.body.data.publishedAt).toBeTruthy();

			await request(app)
				.patch(`/posts/${post.id}/publish`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(400);
		});
	});

	describe("PATCH /posts/:postId/archive", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			const post = await createPost({
				title: "Post para Arquivar",
				slug: "post-para-arquivar",
				status: "PUBLICADO",
				authorId,
			});

			await request(app).patch(`/posts/${post.id}/archive`).expect(401);

			await request(app)
				.patch(`/posts/${post.id}/archive`)
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should archive a post as ADMIN", async () => {
			const post = await createPost({
				title: "Post Arquivado",
				slug: "post-arquivado",
				status: "PUBLICADO",
				authorId,
			});

			const response = await request(app)
				.patch(`/posts/${post.id}/archive`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(200);

			expect(response.body.data.status).toBe("ARQUIVADO");
		});
	});

	describe("DELETE /posts/:postId", () => {
		it("should return 401 without token and 403 for PLAYER", async () => {
			const post = await createPost({
				title: "Post para Deletar",
				slug: "post-para-deletar",
				status: "RASCUNHO",
				authorId,
			});

			await request(app).delete(`/posts/${post.id}`).expect(401);

			await request(app)
				.delete(`/posts/${post.id}`)
				.set("Authorization", `Bearer ${playerToken}`)
				.expect(403);
		});

		it("should delete an existing post and return 204", async () => {
			const post = await createPost({
				title: "Post Removido",
				slug: "post-removido",
				status: "PUBLICADO",
				authorId,
			});

			await request(app)
				.delete(`/posts/${post.id}`)
				.set("Authorization", `Bearer ${adminToken}`)
				.expect(204);

			await request(app).get("/posts/post-removido").expect(404);
		});
	});
});
