import { env } from "@/env/index";
import { getSharedMailQueue } from "@/mail/queue/mailQueue";

export interface FailedMailJobSummary {
	id: string;
	to: string;
	subject: string;
	failedReason: string;
	attemptsMade: number;
	timestamp: number;
}

export interface AdminMailQueueStatus {
	enabled: boolean;
	counts: {
		waiting: number;
		active: number;
		completed: number;
		failed: number;
		delayed: number;
	} | null;
	failedJobs: FailedMailJobSummary[];
}

export class AdminGetMailQueueService {
	async execute(): Promise<AdminMailQueueStatus> {
		if (!env.REDIS_URL || env.NODE_ENV === "test") {
			return {
				enabled: false,
				counts: null,
				failedJobs: [],
			};
		}

		const queue = getSharedMailQueue();
		const [counts, failed] = await Promise.all([
			queue.getJobCounts("waiting", "active", "completed", "failed", "delayed"),
			queue.getFailed(0, 49),
		]);

		return {
			enabled: true,
			counts: {
				waiting: counts.waiting ?? 0,
				active: counts.active ?? 0,
				completed: counts.completed ?? 0,
				failed: counts.failed ?? 0,
				delayed: counts.delayed ?? 0,
			},
			failedJobs: failed.map((job) => ({
				id: String(job.id ?? ""),
				to: job.data?.to ?? "",
				subject: job.data?.subject ?? "",
				failedReason: job.failedReason || "Erro desconhecido",
				attemptsMade: job.attemptsMade,
				timestamp: job.timestamp,
			})),
		};
	}
}
