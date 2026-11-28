import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories } from './data/categories';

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
			chapter: z.number().int().positive().optional(),

			tags: z.array(z.string()).default([]),

			originalUrl: z.string().url().optional(),
			legacyCategories: z.array(z.string()).default([]),
		}),
});

export const collections = { articles };