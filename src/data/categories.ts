export const categories = [
	{
		name: 'Notícias',
		slug: 'noticias',
		description:
			'Novidades, anúncios e atualizações sobre jogos de survival horror.',
	},
	{
		name: 'Artigos',
		slug: 'artigos',
		description: "Artigos, análises, teorias, opiniões e notícias sobre o universo dos jogos de terror.",
	},
	{
		name: 'Arquivos',
		slug: 'arquivos',
		description:
			'Documentos, registros e informações sobre os universos dos jogos de survival horror.',
	},
	{
		name: 'Entrevistas',
		slug: 'entrevistas',
		description:
			'Conversas com profissionais envolvidos na criação dos jogos e seus universos.',
	},
	{
		name: 'Traduções',
		slug: 'traducoes',
		description:
			'Traduções de documentos, livros, entrevistas e outros materiais relacionados aos jogos de terror.',
	},
] as const;

export type Category = (typeof categories)[number];

export type CategoryName = Category['name'];

export function getCategory(name: CategoryName) {
	return categories.find(
		(category) => category.name === name
	);
}

export function getCategoryUrl(name: CategoryName): string {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	const category = getCategory(name);

	if (!category) {
		throw new Error(`Categoria desconhecida: ${name}`);
	}

	return `${base}/${category.slug}/`;
}