import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { blogPostsQuery } from "@/lib/blog-queries";
import { formatBlogDate, type BlogPostSummary } from "@/lib/blog-types";

function PostMeta({ post }: { post: BlogPostSummary }) {
  return (
    <p className="font-body text-xs text-muted-foreground">
      <span className="font-medium uppercase tracking-[0.14em] text-primary">
        {post.category}
      </span>
      <span className="mx-2" aria-hidden="true">
        ·
      </span>
      <time dateTime={post.publishedAt}>
        {formatBlogDate(post.publishedAt)}
      </time>
      <span className="mx-2" aria-hidden="true">
        ·
      </span>
      {post.readingMinutes} min read
    </p>
  );
}

export default function Blog() {
  const { data: posts } = useSuspenseQuery(blogPostsQuery());
  const [lead, ...rest] = posts;

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute left-[10%] top-[5%] h-[480px] w-[480px] rounded-full bg-primary/[0.05] blur-[110px]" />
        <div className="absolute bottom-[10%] right-[5%] h-[380px] w-[380px] rounded-full bg-accent/[0.04] blur-[100px]" />
      </div>
      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-5xl px-6 pb-8 pt-10 md:pt-16">
        <header className="max-w-2xl">
          <p className="font-body text-xs font-medium uppercase tracking-[0.18em] text-primary">
            The Dreamiric Blog
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">
            Understand your <span className="text-dream">dreams</span>, one
            night at a time
          </h1>
          <p className="mt-5 font-body text-base leading-relaxed text-muted-foreground md:text-lg">
            Practical guides to remembering, recording and reading your dreams.
            Every article names the published research it relies on.
          </p>
        </header>

        {lead ? (
          <Link
            to="/blog/$slug"
            params={{ slug: lead.slug }}
            className="group mt-12 block rounded-3xl border border-border/50 bg-card/70 p-7 transition-colors hover:border-primary/40 md:p-10"
          >
            <PostMeta post={lead} />
            <h2 className="mt-4 font-display text-2xl font-semibold leading-snug md:text-4xl">
              {lead.title}
            </h2>
            <p className="mt-4 max-w-2xl font-body text-base leading-relaxed text-muted-foreground">
              {lead.description}
            </p>
            <span className="mt-6 inline-flex items-center gap-2 font-body text-sm font-medium text-primary">
              Read the article
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ) : (
          <p className="mt-12 font-body text-muted-foreground">
            The first articles are on their way.
          </p>
        )}

        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {rest.map((post) => (
            <li key={post.slug}>
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group flex h-full flex-col rounded-2xl border border-border/50 bg-card/50 p-6 transition-colors hover:border-primary/40"
              >
                <PostMeta post={post} />
                <h2 className="mt-3 font-display text-xl font-semibold leading-snug">
                  {post.title}
                </h2>
                <p className="mt-3 flex-1 font-body text-sm leading-relaxed text-muted-foreground">
                  {post.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 font-body text-sm font-medium text-primary">
                  Read
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
