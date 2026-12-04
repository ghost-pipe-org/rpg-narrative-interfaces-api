export class LastAdminError extends Error {
	constructor() {
		super(
			"Não é possível remover o papel de ADMIN do único administrador ativo.",
		);
		this.name = "LastAdminError";
	}
}
