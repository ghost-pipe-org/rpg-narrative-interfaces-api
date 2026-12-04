import { GetAdminDashboardStatsService } from "@/services/admin/getAdminDashboardStatsService";
import type { Request, Response } from "express";

export async function getAdminDashboardStatsController(
	_req: Request,
	res: Response,
) {
	try {
		const service = new GetAdminDashboardStatsService();
		const stats = await service.execute();
		return res.status(200).json({ data: stats });
	} catch (error) {
		console.error("Error fetching admin dashboard stats:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
