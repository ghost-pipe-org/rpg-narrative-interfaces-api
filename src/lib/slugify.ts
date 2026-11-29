export function generateSlug(title: string): string {
	return title
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export async function generateUniqueSlug(
	title: string,
	slugExistsFn: (slug: string) => Promise<boolean>,
): Promise<string> {
	const baseSlug = generateSlug(title);
	let candidate = baseSlug;
	let suffix = 1;

	while (await slugExistsFn(candidate)) {
		candidate = `${baseSlug}-${suffix}`;
		suffix += 1;
	}

	return candidate;
}
