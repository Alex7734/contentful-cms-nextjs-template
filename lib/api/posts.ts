import { contentfulClient } from "./axios-client";
import { PostSchema, EntryCollectionResponseSchema, type Post } from "../schemas";
import { CONTENTFUL_POST_TYPE_ID, CONTENTFUL_AUTHOR_TYPE_ID } from "../constants";

const POST_GRAPHQL_FIELDS = `
  slug
  title
  coverImage {
    url
  }
  date
  author {
    ... on ${CONTENTFUL_AUTHOR_TYPE_ID} {
      name
      picture {
        url
      }
    }
  }
  excerpt
  content {
    json
  }
`;

async function fetchGraphQL(query: string, preview = false): Promise<any> {
  const response = await contentfulClient.post("", { query }, {
    _preview: preview,
    next: { tags: ["posts"] },
  } as any);
  return response.data;
}

function extractPostEntries(response: any): Post[] {
  const validated = EntryCollectionResponseSchema.parse(response);
  const items = validated.data.entryCollection.items;

  const posts: Post[] = [];
  for (const item of items) {
    if (item === null || !item.slug || !item.title) continue;
    try {
      posts.push(PostSchema.parse(item));
    } catch (error) {
      continue;
    }
  }

  return posts;
}

export async function getPreviewPostBySlug(slug: string | null): Promise<Post | null> {
  const response = await fetchGraphQL(
    `query {
      entryCollection(preview: true, limit: 20) {
        items {
          ... on ${CONTENTFUL_POST_TYPE_ID} {
            slug
            ${POST_GRAPHQL_FIELDS}
          }
        }
      }
    }`,
    true,
  );
  const posts = extractPostEntries(response);
  const post = posts.find((p) => p.slug === slug);
  return post ? PostSchema.parse(post) : null;
}

export async function getAllPosts(isDraftMode: boolean): Promise<Post[]> {
  const response = await fetchGraphQL(
    `query {
      entryCollection(preview: ${isDraftMode ? "true" : "false"}, limit: 20) {
        items {
          ... on ${CONTENTFUL_POST_TYPE_ID} {
            slug
            ${POST_GRAPHQL_FIELDS}
          }
        }
      }
    }`,
    isDraftMode,
  );
  const posts = extractPostEntries(response);
  return posts.sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return dateB - dateA;
  });
}

export async function getPostAndMorePosts(
  slug: string,
  preview: boolean,
): Promise<{ post: Post | null; morePosts: Post[] }> {
  const response = await fetchGraphQL(
    `query {
      entryCollection(preview: ${preview ? "true" : "false"}, limit: 20) {
        items {
          ... on ${CONTENTFUL_POST_TYPE_ID} {
            slug
            ${POST_GRAPHQL_FIELDS}
          }
        }
      }
    }`,
    preview,
  );

  const allPosts = extractPostEntries(response);
  const post = allPosts.find((p) => p.slug === slug) || null;
  const morePosts = allPosts
    .filter((p) => p.slug !== slug)
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    })
    .slice(0, 2);

  return {
    post: post ? PostSchema.parse(post) : null,
    morePosts: morePosts.map((p) => PostSchema.parse(p)),
  };
}

