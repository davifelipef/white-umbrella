import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { CategoryName } from '../data/categories';

export type Article = CollectionEntry<'articles'>;

export async function getPublishedArticles(): Promise<Article[]> {
	const articles = await getCollection(
		'articles',
		({ data }) => !data.draft
	);

	return articles.sort(
		(a, b) =>
			b.data.pubDate.getTime() -
			a.data.pubDate.getTime()
	);
}

export function getFeaturedArticle(
	articles: Article[]
): Article | undefined {
	return articles.find(
		(article) => article.data.featured
	) ?? articles[0];
}

export function getReadingTime(content: string): number {
	const words = content.trim().split(/\s+/).filter(Boolean).length;
	const wordsPerMinute = 200;

	return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export function getArticleUrl(article: Article): string {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');

	return `${base}/publicacoes/${article.id}/`;
}

export async function getArticlesByCategory(
	category: CategoryName
): Promise<Article[]> {

	const articles = await getPublishedArticles();

	return articles.filter(
		(article) => article.data.category === category
	);
}