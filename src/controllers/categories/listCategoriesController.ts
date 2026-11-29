import { makeListCategoriesService } from "@/services/factories/makeListCategoriesService";
import type { Request, Response } from "express";

export async function listCategoriesController(_req: Request, res: Response) {
	const listCategoriesService = makeListCategoriesService();

	try {
		const { categories } = await listCategoriesService.execute();

		return res.status(200).json({ data: categories });
	} catch (error) {
		console.error("Error listing categories:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
