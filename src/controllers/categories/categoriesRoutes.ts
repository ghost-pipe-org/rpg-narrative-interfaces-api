import { Router } from "express";
import { validateCreateCategory } from "../middlewares/validateCreateCategory";
import { validateJWT } from "../middlewares/validateJWT";
import { validateRole } from "../middlewares/validateRole";
import { createCategoryController } from "./createCategoryController";
import { deleteCategoryController } from "./deleteCategoryController";
import { listCategoriesController } from "./listCategoriesController";

const categoriesRouter = Router();

categoriesRouter.get("/categories", listCategoriesController);

categoriesRouter.post(
	"/categories",
	validateJWT(),
	validateRole("ADMIN"),
	validateCreateCategory,
	createCategoryController,
);

categoriesRouter.delete(
	"/categories/:categoryId",
	validateJWT(),
	validateRole("ADMIN"),
	deleteCategoryController,
);

export default categoriesRouter;
