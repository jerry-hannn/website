import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
	schema: z.object({
		title: z.string(),
		shortTitle: z.string(),
		tagline: z.string(),
		summary: z.string(),
		year: z.string(),
		order: z.number(),
		featured: z.boolean().default(true),
		status: z.enum(['Live', 'In Progress', 'In Development', 'Shipped', 'Archive']),
		category: z.string(),
		role: z.string().optional(),
		stack: z.array(z.string()),
		repoUrl: z.string().url().optional(),
		liveUrl: z.string().url().optional(),
		liveLabel: z.string().optional(),
		hasLiveStatus: z.boolean().default(false),
		visualKind: z.enum(['dkex', 'duet', 'taxcalc', 'catan']),
		/** Optional path in /public (e.g. "/images/projects/dkex.webp") to replace the bespoke SVG preview */
		screenshot: z.string().optional(),
		screenshotAlt: z.string().optional(),
		metrics: z
			.array(
				z.object({
					label: z.string(),
					value: z.string(),
				}),
			)
			.default([]),
		highlights: z.array(z.string()).default([]),
		techDetails: z
			.array(
				z.object({
					heading: z.string(),
					body: z.string().optional(),
					items: z.array(z.string()).default([]),
				}),
			)
			.default([]),
	}),
});

const writing = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		draft: z.boolean().default(true),
		tags: z.array(z.string()).default([]),
		readingTime: z.string().optional(),
	}),
});

export const collections = { projects, writing };
