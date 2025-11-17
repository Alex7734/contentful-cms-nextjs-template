"use client";

import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { getAllPosts, getPostAndMorePosts, getPreviewPostBySlug } from "../api";
import type { Post } from "../schemas";

export const postKeys = {
    all: ["posts"] as const,
    lists: () => [...postKeys.all, "list"] as const,
    list: (filters: { draftMode?: boolean }) =>
        [...postKeys.lists(), filters] as const,
    details: () => [...postKeys.all, "detail"] as const,
    detail: (slug: string, preview?: boolean) =>
        [...postKeys.details(), slug, preview] as const,
    preview: (slug: string | null) =>
        [...postKeys.all, "preview", slug] as const,
};

export function useAllPosts(
    isDraftMode: boolean = false,
    options?: Omit<
        UseQueryOptions<Post[], Error>,
        "queryKey" | "queryFn"
    >
) {
    return useQuery<Post[], Error>({
        queryKey: postKeys.list({ draftMode: isDraftMode }),
        queryFn: () => getAllPosts(isDraftMode),
        staleTime: 1000 * 60 * 5, // 5 minutes
        ...options,
    });
}

export function usePostAndMorePosts(
    slug: string,
    preview: boolean = false,
    options?: Omit<
        UseQueryOptions<{ post: Post | null; morePosts: Post[] }, Error>,
        "queryKey" | "queryFn"
    >
) {
    return useQuery<{ post: Post | null; morePosts: Post[] }, Error>({
        queryKey: postKeys.detail(slug, preview),
        queryFn: () => getPostAndMorePosts(slug, preview),
        enabled: !!slug,
        staleTime: 1000 * 60 * 5, // 5 minutes
        ...options,
    });
}

export function usePreviewPost(
    slug: string | null,
    options?: Omit<
        UseQueryOptions<Post | null, Error>,
        "queryKey" | "queryFn"
    >
) {
    return useQuery<Post | null, Error>({
        queryKey: postKeys.preview(slug),
        queryFn: () => getPreviewPostBySlug(slug),
        enabled: !!slug,
        staleTime: 0, // Always fresh for preview
        ...options,
    });
}

