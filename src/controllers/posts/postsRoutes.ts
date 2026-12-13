import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { validateCreatePost } from "../middlewares/validateCreatePost";
import { validateJWT } from "../middlewares/validateJWT";
import { validateOptionalJWT } from "../middlewares/validateOptionalJWT";
import { validateRole } from "../middlewares/validateRole";
import { validateUpdatePost } from "../middlewares/validateUpdatePost";
import { archivePostController } from "./archivePostController";
import { createPostController } from "./createPostController";
import { deletePostController } from "./deletePostController";
import { getPostBySlugController } from "./getPostBySlugController";
import { listPostsController } from "./listPostsController";
import { publishPostController } from "./publishPostController";
import { updatePostController } from "./updatePostController";

const postsRouter = Router();
const readPostsRateLimit = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 100,
	ipv6Subnet: 56,
	standardHeaders: "draft-7",
	legacyHeaders: false,
	statusCode: 429,
	message: { message: "Muitas requisições. Tente novamente mais tarde." },
});

// Públicas

postsRouter.get(
	"/posts",
	readPostsRateLimit,
	validateOptionalJWT(),
	listPostsController,
);

postsRouter.get(
	"/posts/:slug",
	readPostsRateLimit,
	validateOptionalJWT(),
	getPostBySlugController,
);

// Protegidas

postsRouter.post(
	"/posts",
	validateJWT(),
	validateRole("ADMIN"),
	validateCreatePost,
	createPostController,
);

postsRouter.patch(
	"/posts/:postId",
	validateJWT(),
	validateRole("ADMIN"),
	validateUpdatePost,
	updatePostController,
);

postsRouter.patch(
	"/posts/:postId/publish",
	validateJWT(),
	validateRole("ADMIN"),
	publishPostController,
);

postsRouter.patch(
	"/posts/:postId/archive",
	validateJWT(),
	validateRole("ADMIN"),
	archivePostController,
);

postsRouter.delete(
	"/posts/:postId",
	validateJWT(),
	validateRole("ADMIN"),
	deletePostController,
);

export default postsRouter;
