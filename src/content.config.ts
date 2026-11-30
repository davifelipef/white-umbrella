import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories } from './data/categories';

interface BookContentItem {
	title: string;
	article?: string;
	items?: BookContentItem[];
}

const bookContentItemSchema: z.ZodType<BookContentItem> = z.lazy(() =>
	z.object({
		title: z.string().min(1),
		article: z.string().min(1).optional(),
		items: z.array(bookContentItemSchema).min(1).optional(),
	})
);

const translationCreditSchema = z.object({
	from: z.string().min(1),
	to: z.string().min(1),
	translator: z.string().min(1),
});

const articles = defineCollection({
	loader: glob({
		base: './src/content/articles',
		pattern: '**/*.{md,mdx}',
	}),

	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),

			category: z.enum(
				categories.map((category) => category.name)
			),

			author: z.string(),
			translator: z.string().optional(),
			source: z.string().optional(),

			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),

			heroImage: image().optional(),
			remoteHeroImage: z.string().url().optional(),
			heroImageAlt: z.string().default(''),

			featured: z.boolean().default(false),
			draft: z.boolean().default(false),

			language: z.enum(['pt-BR', 'en']).default('pt-BR'),

			franchise: z.string().optional(),
			game: z.string().optional(),
			collection: z.string().optional(),
			book: z.string().optional(),
			chapter: z.number().int().positive().optional(),

			tags: z.array(z.string()).default([]),

			originalUrl: z.string().url().optional(),
			legacyCategories: z.array(z.string()).default([]),
		}),
});

const books = defineCollection({
	loader: glob({
		base: './src/content/books',
		pattern: '**/*.md',
	}),

	schema: ({ image }) =>
		z.object({
			title: z.string().min(1),
			originalTitle: z.string().optional(),
			description: z.string().min(1),

			franchise: z.string().min(1),
			games: z.array(z.string()).default([]),

			coverImage: image().optional(),
			coverImageAlt: z.string().default(''),

			translationCredits: z.array(
				translationCreditSchema
			).default([]),

			source: z.string().optional(),
			sourceUrl: z.string().url().optional(),

			contents: z.array(bookContentItemSchema).min(1),

			draft: z.boolean().default(false),
		}),
});

export const collections = { articles, books };