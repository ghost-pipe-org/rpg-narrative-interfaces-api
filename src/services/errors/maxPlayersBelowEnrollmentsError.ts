export class MaxPlayersBelowEnrollmentsError extends Error {
	constructor() {
		super(
			"O limite de vagas não pode ser menor que o número de inscritos atuais.",
		);
		this.name = "MaxPlayersBelowEnrollmentsError";
	}
}
