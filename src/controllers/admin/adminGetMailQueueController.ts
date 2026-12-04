import { AdminGetMailQueueService } from "@/services/admin/adminGetMailQueueService";
import type { Request, Response } from "express";

export async function adminGetMailQueueController(
	_req: Request,
	res: Response,
) {
	try {
		const service = new AdminGetMailQueueService();
		const status = await service.execute();
		return res.status(200).json({ data: status });
	} catch (error) {
		console.error("Error fetching mail queue status:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
