import { z } from "zod";

export const AssetSchema = z.object({
    url: z.string().url(),
    description: z.string().optional(),
});

export const AuthorSchema = z.object({
    name: z.string(),
    picture: z.object({
        url: z.string().url(),
    }).optional(),
});

export const RichTextContentSchema = z.object({
    json: z.record(z.unknown()),
});

export const PostSchema = z.object({
    slug: z.string(),
    title: z.string(),
    coverImage: AssetSchema,
    date: z.string(),
    author: AuthorSchema.optional(),
    excerpt: z.string(),
    content: RichTextContentSchema,
});

export const EntryCollectionResponseSchema = z.object({
    data: z.object({
        entryCollection: z.object({
            items: z.array(z.union([PostSchema, z.null(), z.record(z.unknown())])),
        }),
    }),
});

export type Post = z.infer<typeof PostSchema>;
export type Author = z.infer<typeof AuthorSchema>;
export type Asset = z.infer<typeof AssetSchema>;
export type RichTextContent = z.infer<typeof RichTextContentSchema>;

