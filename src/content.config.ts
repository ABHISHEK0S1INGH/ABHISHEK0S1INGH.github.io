import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blogSchema = z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    // Text, but tolerate an unquoted YAML date (parsed as a Date) instead of failing the build.
    updatedDate: z.union([z.string(), z.date().transform((d) => d.toISOString().slice(0, 10))]).optional(),
    heroImage: z.string().optional(),
    badge: z.string().optional(),
    // Duplicates are merged rather than rejected, so a repeated tag cannot break the build.
    tags: z.array(z.string()).transform((items) => [...new Set(items)]).optional(),
});

const storeSchema = z.object({
    title: z.string(),
    description: z.string(),
    custom_link_label: z.string(),
    custom_link: z.string().optional(),
    updatedDate: z.coerce.date(),
    pricing: z.string().optional(),
    oldPricing: z.string().optional(),
    badge: z.string().optional(),
    checkoutUrl: z.string().optional(),
    heroImage: z.string().optional(),
});

export type BlogSchema = z.infer<typeof blogSchema>;
export type StoreSchema = z.infer<typeof storeSchema>;

const blogCollection = defineCollection({
    loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
    schema: blogSchema,
});
const storeCollection = defineCollection({
    loader: glob({ base: "./src/content/store", pattern: "**/*.{md,mdx}" }),
    schema: storeSchema,
});

export const collections = {
    'blog': blogCollection,
    'store': storeCollection
}
