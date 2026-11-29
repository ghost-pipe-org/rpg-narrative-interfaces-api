import { Router } from "express";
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

// Públicas

postsRouter.get("/posts", validateOptionalJWT(), listPostsController);

postsRouter.get("/posts/:slug", validateOptionalJWT(), getPostBySlugController);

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
