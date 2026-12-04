import { env } from "@/env/index";
import { getSharedMailQueue } from "@/mail/queue/mailQueue";
import { NotFoundError } from "@/services/errors/notFoundError";
import { recordAdminAction } from "./recordAdminAction";

export class MailQueueDisabledError extends Error {
	constructor() {
		super("Fila de e-mails (Redis) não está configurada neste ambiente.");
		this.name = "MailQueueDisabledError";
	}
}

export class AdminRetryMailJobService {
	async execute({ jobId, adminId }: { jobId: string; adminId: string }) {
		if (!env.REDIS_URL || env.NODE_ENV === "test") {
			throw new MailQueueDisabledError();
		}

		const queue = getSharedMailQueue();
		const job = await queue.getJob(jobId);

		if (!job) {
			throw new NotFoundError("Job de e-mail não encontrado");
		}

		await job.retry();

		await recordAdminAction({
			adminId,
			action: "ADMIN_RETRY_MAIL_JOB",
			targetType: "MailJob",
			targetId: jobId,
			metadata: {
				to: job.data?.to ?? "",
				subject: job.data?.subject ?? "",
			},
		});
	}
}
