import { env } from "@/env/index";
import { prisma } from "@/lib/prisma";
import { generateRawToken, hashToken } from "@/lib/token";
import { buildVerificationEmail } from "@/mail/templates";
import { NotFoundError } from "@/services/errors/notFoundError";
import { makeMailService } from "@/services/factories/makeMailService";
import { recordAdminAction } from "./recordAdminAction";

export class AdminResendVerificationService {
	async execute({ userId, adminId }: { userId: string; adminId: string }) {
		const user = await prisma.user.findUnique({
			where: { id: userId },
		});

		if (!user) {
			throw new NotFoundError("Usuário não encontrado");
		}

		if (user.emailVerified) {
			return {
				sent: false,
				message: "Este usuário já possui o e-mail verificado.",
			};
		}

		await prisma.emailToken.updateMany({
			where: {
				userId: user.id,
				type: "EMAIL_VERIFICATION",
				usedAt: null,
			},
			data: { usedAt: new Date() },
		});

		const rawToken = generateRawToken();
		const tokenHash = hashToken(rawToken);
		const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

		await prisma.emailToken.create({
			data: {
				tokenHash,
				type: "EMAIL_VERIFICATION",
				expiresAt,
				userId: user.id,
			},
		});

		const verifyUrl = `${env.FRONTEND_URL}/verify-email?token=${rawToken}`;
		const mail = buildVerificationEmail(user.name, verifyUrl);
		await makeMailService().send({ to: user.email, ...mail });

		await recordAdminAction({
			adminId,
			action: "ADMIN_RESEND_VERIFICATION",
			targetType: "User",
			targetId: user.id,
			metadata: { email: user.email },
		});

		return {
			sent: true,
			message: "Link de verificação reenviado com sucesso.",
		};
	}
}
