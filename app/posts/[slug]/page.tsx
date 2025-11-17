import Link from "next/link";
import { draftMode } from "next/headers";

import MoreStories from "../../more-stories";
import Avatar from "../../avatar";
import Date from "../../date";
import CoverImage from "../../cover-image";

import { Markdown } from "@/lib/markdown";
import { getAllPosts, getPostAndMorePosts } from "@/lib/api";
import type { Post } from "@/lib/schemas";

export async function generateStaticParams() {
  const allPosts = await getAllPosts(false);

  return allPosts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function PostPage({
  params,
}: {
  params: { slug: string };
}) {
  const { isEnabled } = await draftMode();
  let post: Post | null = null;
  let morePosts: Post[] = [];

  try {
    const result = await getPostAndMorePosts(params.slug, isEnabled);
    post = result.post;
    morePosts = result.morePosts || [];
  } catch (error) {
    console.error("[PostPage] Error fetching post:", error);
  }

  if (!post) {
    return (
      <div className="container mx-auto px-5">
        <h2 className="mb-20 mt-8 text-2xl font-bold leading-tight tracking-tight md:text-4xl md:tracking-tighter">
          <Link href="/" className="hover:underline">
            Blog
          </Link>
          .
        </h2>
        <div className="text-center py-20">
          <h1 className="text-4xl font-bold mb-4">Post not found</h1>
          <p className="text-xl text-gray-600 mb-8">
            The post with slug &quot;{params.slug}&quot; could not be found.
          </p>
          <Link
            href="/"
            className="text-blue-600 hover:underline"
          >
            ← Back to blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-5">
      <h2 className="mb-20 mt-8 text-2xl font-bold leading-tight tracking-tight md:text-4xl md:tracking-tighter">
        <Link href="/" className="hover:underline">
          Blog
        </Link>
        .
      </h2>
      <article>
        <h1 className="mb-12 text-center text-6xl font-bold leading-tight tracking-tighter md:text-left md:text-7xl md:leading-none lg:text-8xl">
          {post.title}
        </h1>
        <div className="hidden md:mb-12 md:block">
          {post.author && (
            <Avatar name={post.author.name} picture={post.author.picture} />
          )}
        </div>
        <div className="mb-8 sm:mx-0 md:mb-16">
          <CoverImage title={post.title} url={post.coverImage.url} />
        </div>
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 block md:hidden">
            {post.author && (
              <Avatar name={post.author.name} picture={post.author.picture} />
            )}
          </div>
          <div className="mb-6 text-lg">
            <Date dateString={post.date} />
          </div>
        </div>

        <div className="mx-auto max-w-2xl">
          {post.content && <div className="prose">
            <Markdown content={{ json: post.content.json, links: { assets: { block: [] } } }} />
          </div>}
        </div>
      </article>
      <hr className="border-accent-2 mt-28 mb-24" />
      {morePosts.length > 0 && <MoreStories morePosts={morePosts} />}
    </div>
  );
}
