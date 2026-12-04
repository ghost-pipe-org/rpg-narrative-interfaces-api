import type { AdminAuditLog, Prisma } from "@prisma/client";

export type AdminAuditLogWithAdmin = AdminAuditLog & {
	admin: {
		id: string;
		name: string;
		email: string;
	};
};

export interface ListAdminAuditLogsFilters {
	adminId?: string;
	action?: string;
	targetType?: string;
	from?: Date;
	to?: Date;
	page: number;
	limit: number;
}

export interface ListAdminAuditLogsResult {
	logs: AdminAuditLogWithAdmin[];
	total: number;
}

export interface AdminAuditLogsRepository {
	create(data: Prisma.AdminAuditLogCreateInput): Promise<AdminAuditLog>;
	list(filters: ListAdminAuditLogsFilters): Promise<ListAdminAuditLogsResult>;
}
