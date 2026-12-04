import {
	AdminRetryMailJobService,
	MailQueueDisabledError,
} from "@/services/admin/adminRetryMailJobService";
import { NotFoundError } from "@/services/errors/notFoundError";
import type { Request, Response } from "express";

export async function adminRetryMailJobController(req: Request, res: Response) {
	const { jobId } = req.params;
	const adminId = (req.user as { id: string }).id;

	try {
		const service = new AdminRetryMailJobService();
		await service.execute({ jobId, adminId });
		return res
			.status(200)
			.json({ message: "Job reenfileirado para nova tentativa." });
	} catch (error) {
		if (error instanceof MailQueueDisabledError) {
			return res.status(400).json({ message: error.message });
		}
		if (error instanceof NotFoundError) {
			return res.status(404).json({ message: error.message });
		}
		console.error("Error retrying mail job:", error);
		return res.status(500).json({ message: "Erro interno no servidor" });
	}
}
