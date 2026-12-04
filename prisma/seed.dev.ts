import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

function futureDate(daysFromNow: number, hour: number): Date {
	const date = new Date();
	date.setUTCDate(date.getUTCDate() + daysFromNow);
	date.setUTCHours(hour, 0, 0, 0);
	return date;
}

async function main() {
	if (process.env.NODE_ENV === "production") {
		throw new Error("seed.dev.ts não pode ser executado em produção.");
	}

	const passwordHash = await hash("Senha123!", 6);

	const mastersData = [
		{
			name: "Ana Beatriz Silva",
			email: "mestre1@dev.local",
			enrollment: "202310001",
			phoneNumber: "83999000101",
			role: "MASTER" as const,
			emailVerified: true,
		},
		{
			name: "Lucas Fernandes",
			email: "mestre2@dev.local",
			enrollment: "202310002",
			phoneNumber: "83999000102",
			role: "MASTER" as const,
			emailVerified: true,
		},
		{
			name: "Marina Costa",
			email: "mestre3@dev.local",
			enrollment: "202310003",
			phoneNumber: "83999000103",
			role: "MASTER" as const,
			emailVerified: true,
		},
	];

	const playersData = [
		{
			name: "Pedro Henrique",
			email: "jogador1@dev.local",
			enrollment: "202410011",
			phoneNumber: "83999000201",
			role: "PLAYER" as const,
			emailVerified: true,
		},
		{
			name: "Camila Oliveira",
			email: "jogador2@dev.local",
			enrollment: "202410012",
			phoneNumber: "83999000202",
			role: "PLAYER" as const,
			emailVerified: true,
		},
		{
			name: "Rafael Souza",
			email: "jogador3@dev.local",
			enrollment: "202410013",
			phoneNumber: "83999000203",
			role: "PLAYER" as const,
			emailVerified: true,
		},
		{
			name: "Juliana Lima",
			email: "jogador4@dev.local",
			enrollment: "202410014",
			phoneNumber: "83999000204",
			role: "PLAYER" as const,
			emailVerified: true,
		},
		{
			name: "Bruno Almeida",
			email: "jogador.pendente@dev.local",
			enrollment: null,
			phoneNumber: "83999000205",
			role: "PLAYER" as const,
			emailVerified: false,
		},
		{
			name: "Carla Typo",
			email: "carla.erro@gmial.con",
			enrollment: null,
			phoneNumber: "83999000206",
			role: "PLAYER" as const,
			emailVerified: false,
		},
	];

	const masters = [];
	for (const data of mastersData) {
		const user = await prisma.user.upsert({
			where: { email: data.email },
			update: {},
			create: { ...data, passwordHash },
		});
		masters.push(user);
	}

	const players = [];
	for (const data of playersData) {
		const user = await prisma.user.upsert({
			where: { email: data.email },
			update: {},
			create: { ...data, passwordHash },
		});
		players.push(user);
	}

	const existingSeeded = await prisma.session.count({
		where: { title: "A Maldição de Strahd — One-shot" },
	});

	if (existingSeeded > 0) {
		console.log("Seed de desenvolvimento já aplicada anteriormente.");
		return;
	}

	await prisma.session.create({
		data: {
			type: "MESA",
			title: "A Maldição de Strahd — One-shot",
			description:
				"Aventura introdutória em Baróvia para novos e antigos jogadores de D&D 5e.",
			requirements: "Nenhuma experiência prévia necessária. Fichas prontas.",
			system: "D&D 5e",
			status: "PENDENTE",
			period: "TARDE",
			minPlayers: 3,
			maxPlayers: 5,
			masterId: masters[0].id,
			possibleDates: {
				create: [{ date: futureDate(7, 17) }, { date: futureDate(14, 17) }],
			},
		},
	});

	await prisma.session.create({
		data: {
			type: "MESA",
			title: "O Segredo na Floresta — Caso Zero",
			description: "Investigação paranormal em uma pequena cidade do interior.",
			requirements: "Trazer dados ou aplicativo de rolagem.",
			system: "Ordem Paranormal",
			status: "PENDENTE",
			period: "NOITE",
			minPlayers: 3,
			maxPlayers: 5,
			masterId: masters[1].id,
			possibleDates: {
				create: [{ date: futureDate(8, 21) }, { date: futureDate(15, 21) }],
			},
		},
	});

	const approvedMesa1 = await prisma.session.create({
		data: {
			type: "MESA",
			title: "Coração de Rubi — Expedição Inicial",
			description: "Primeira incursão em Arton para heróis iniciantes.",
			requirements: "Personagem nível 1 ou ficha pronta no local.",
			system: "Tormenta 20",
			status: "APROVADA",
			period: "TARDE",
			location: "Bloco A - Sala 101",
			approvedDate: futureDate(6, 17),
			minPlayers: 3,
			maxPlayers: 5,
			masterId: masters[0].id,
			possibleDates: {
				create: [{ date: futureDate(6, 17) }],
			},
		},
	});

	const approvedMesa2 = await prisma.session.create({
		data: {
			type: "MESA",
			title: "A Casa Assombrada de Arkham",
			description: "Mistério clássico de horror cósmico nos anos 1920.",
			requirements: "Recomendado para maiores de 16 anos.",
			system: "Call of Cthulhu",
			status: "APROVADA",
			period: "MANHA",
			location: "Bloco B - Sala 204",
			approvedDate: futureDate(10, 12),
			minPlayers: 2,
			maxPlayers: 4,
			masterId: masters[1].id,
			possibleDates: {
				create: [{ date: futureDate(10, 12) }],
			},
		},
	});

	await prisma.session.create({
		data: {
			type: "MESA",
			title: "Noites de Patos — Crônica Noturna",
			description: "Intriga política entre clãs na Paraíba.",
			system: "Vampiro: A Máscara",
			status: "REJEITADA",
			period: "NOITE",
			cancelEvent: "Conflito com o horário de fechamento do campus.",
			minPlayers: 3,
			maxPlayers: 5,
			masterId: masters[2].id,
		},
	});

	await prisma.session.create({
		data: {
			type: "MESA",
			title: "Expedição ao Abismo — Mesa Cancelada",
			description: "Campanha curta de exploração de masmorra.",
			system: "Pathfinder 2e",
			status: "CANCELADA",
			period: "TARDE",
			location: "Bloco A - Sala 105",
			approvedDate: futureDate(5, 17),
			cancelEvent: "Mestre precisou se ausentar por motivo acadêmico.",
			minPlayers: 3,
			maxPlayers: 5,
			masterId: masters[0].id,
		},
	});

	await prisma.session.create({
		data: {
			type: "OFICINA",
			title: "Oficina de Criação de Fichas e Narrativa",
			description:
				"Como criar personagens marcantes e conduzir a primeira mesa.",
			requirements: "Caderno e caneta.",
			status: "PENDENTE",
			period: "MANHA",
			minPlayers: 5,
			maxPlayers: 20,
			facilitators: {
				create: [{ userId: masters[2].id }],
			},
			possibleDates: {
				create: [{ date: futureDate(9, 12) }, { date: futureDate(16, 12) }],
			},
		},
	});

	const approvedWorkshop = await prisma.session.create({
		data: {
			type: "OFICINA",
			title: "Oficina de Mapas e Worldbuilding para RPG",
			description:
				"Técnicas práticas para desenhar mapas e estruturar cenários.",
			requirements: "Opcional trazer notebook.",
			status: "APROVADA",
			period: "TARDE",
			location: "Laboratório de Informática 02",
			approvedDate: futureDate(12, 17),
			minPlayers: 4,
			maxPlayers: 15,
			facilitators: {
				create: [{ userId: masters[0].id }, { userId: masters[2].id }],
			},
			possibleDates: {
				create: [{ date: futureDate(12, 17) }],
			},
		},
	});

	await prisma.session.create({
		data: {
			type: "OFICINA",
			title: "Oficina de Pintura de Miniaturas",
			description: "Introdução à pintura acrílica em miniaturas de resina.",
			status: "REJEITADA",
			period: "TARDE",
			cancelEvent: "Aguardando aquisição dos materiais de pintura.",
			minPlayers: 4,
			maxPlayers: 10,
			facilitators: {
				create: [{ userId: masters[1].id }],
			},
		},
	});

	await prisma.sessionEnrollment.createMany({
		data: [
			{
				userId: players[0].id,
				sessionId: approvedMesa1.id,
				status: "APROVADO",
			},
			{
				userId: players[1].id,
				sessionId: approvedMesa1.id,
				status: "APROVADO",
			},
			{
				userId: players[2].id,
				sessionId: approvedMesa1.id,
				status: "APROVADO",
			},
			{
				userId: players[0].id,
				sessionId: approvedMesa2.id,
				status: "APROVADO",
			},
			{
				userId: players[1].id,
				sessionId: approvedMesa2.id,
				status: "APROVADO",
			},
			{
				userId: players[2].id,
				sessionId: approvedMesa2.id,
				status: "APROVADO",
			},
			{
				userId: players[3].id,
				sessionId: approvedMesa2.id,
				status: "APROVADO",
			},
			{
				userId: players[0].id,
				sessionId: approvedWorkshop.id,
				status: "APROVADO",
			},
			{
				userId: players[3].id,
				sessionId: approvedWorkshop.id,
				status: "APROVADO",
			},
		],
		skipDuplicates: true,
	});

	console.log("Seed de desenvolvimento aplicada com sucesso.");
	console.log("Usuários criados: 3 mestres + 6 jogadores (senha: Senha123!)");
	console.log("Eventos criados: 6 mesas + 3 oficinas + 9 inscrições.");
}

main()
	.catch((error) => {
		console.error("Erro na seed de desenvolvimento:", error);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
