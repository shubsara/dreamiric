import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import Markdown, { type Components } from "react-markdown";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { GooglePlayBadge } from "@/components/GooglePlayBadge";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { blogPostQuery, blogPostsQuery } from "@/lib/blog-queries";
import { formatBlogDate } from "@/lib/blog-types";

const LINK_CLASS =
  "text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary";

/** Links inside an article: other articles and the sign-up page stay in the app, the rest open in a new tab. */
function ArticleLink({
  href,
  children,
}: {
  href?: string | undefined;
  children?: ReactNode;
}) {
  const blogSlug = href ? /^\/blog\/([a-z0-9-]+)$/.exec(href)?.[1] : undefined;
  if (blogSlug) {
    return (
      <Link to="/blog/$slug" params={{ slug: blogSlug }} className={LINK_CLASS}>
        {children}
      </Link>
    );
  }
  if (href === "/auth") {
    return (
      <Link to="/auth" className={LINK_CLASS}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {children}
    </a>
  );
}

const ARTICLE_PARTS: Components = {
  h2: ({ children }) => (
    <h2 className="mt-12 font-display text-2xl font-semibold leading-snug text-foreground md:text-3xl">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 font-display text-xl font-semibold text-foreground">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="mt-5 leading-[1.8]">{children}</p>,
  ul: ({ children }) => (
    <ul className="mt-5 list-disc space-y-2.5 pl-6 leading-[1.75] marker:text-primary">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-5 list-decimal space-y-2.5 pl-6 leading-[1.75] marker:font-medium marker:text-primary">
      {children}
    </ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  a: ({ href, children }) => <ArticleLink href={href}>{children}</ArticleLink>,
};

export default function BlogPost({ slug }: { slug: string }) {
  const { data: post } = useSuspenseQuery(blogPostQuery(slug));
  const { data: posts } = useSuspenseQuery(blogPostsQuery());
  if (!post) return null;
  const more = posts.filter((other) => other.slug !== post.slug).slice(0, 3);
  const edited = post.updatedAt.slice(0, 10) !== post.publishedAt.slice(0, 10);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute left-[15%] top-[5%] h-[460px] w-[460px] rounded-full bg-primary/[0.05] blur-[110px]" />
      </div>
      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-3xl px-6 pb-8 pt-8 md:pt-12">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          All articles
        </Link>

        <article className="mt-8">
          <header>
            <p className="font-body text-xs font-medium uppercase tracking-[0.18em] text-primary">
              {post.category}
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-[1.15] tracking-tight md:text-5xl">
              {post.title}
            </h1>
            <p className="mt-5 font-body text-lg leading-relaxed text-muted-foreground">
              {post.description}
            </p>
            <p className="mt-6 border-y border-border/40 py-4 font-body text-sm text-muted-foreground">
              By{" "}
              <span className="font-medium text-foreground">{post.author}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              Published{" "}
              <time dateTime={post.publishedAt}>
                {formatBlogDate(post.publishedAt)}
              </time>
              {edited ? (
                <>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  Updated{" "}
                  <time dateTime={post.updatedAt}>
                    {formatBlogDate(post.updatedAt)}
                  </time>
                </>
              ) : null}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              {post.readingMinutes} min read
            </p>
          </header>

          <div className="mt-8 font-body text-base text-foreground/85 md:text-[17px]">
            <Markdown components={ARTICLE_PARTS}>{post.body}</Markdown>
          </div>

          {post.sources.length > 0 ? (
            <section className="mt-14 rounded-2xl border border-border/50 bg-card/50 p-6 md:p-8">
              <h2 className="font-display text-xl font-semibold">Sources</h2>
              <p className="mt-2 font-body text-sm text-muted-foreground">
                The figures and findings in this article come from these
                publications.
              </p>
              <ol className="mt-4 list-decimal space-y-3 pl-5 font-body text-sm leading-relaxed text-muted-foreground marker:text-primary">
                {post.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground hover:underline"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <p className="mt-6 font-body text-xs leading-relaxed text-muted-foreground">
            This article is general information, not medical or psychological
            advice. Dreamiric's dream readings are written by AI as prompts for
            reflection. If dreams or sleep are causing you distress, please
            speak to a doctor or a qualified therapist.
          </p>
        </article>

        <aside className="mt-12 rounded-3xl border border-primary/25 bg-primary/[0.06] p-7 text-center md:p-10">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">
            Start your own dream journal
          </h2>
          <p className="mx-auto mt-3 max-w-md font-body text-sm leading-relaxed text-muted-foreground">
            Write or speak a dream when you wake, and see its symbols and
            feelings. Your first 10 dreams are free.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3 font-body text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Sparkles className="h-4 w-4" />
              Start free
            </Link>
            <GooglePlayBadge />
          </div>
        </aside>

        {more.length > 0 ? (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold">
              Keep reading
            </h2>
            <ul className="mt-5 divide-y divide-border/40 border-y border-border/40">
              {more.map((other) => (
                <li key={other.slug}>
                  <Link
                    to="/blog/$slug"
                    params={{ slug: other.slug }}
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4"
                  >
                    <span className="min-w-0">
                      <span className="block font-body text-xs uppercase tracking-[0.14em] text-primary">
                        {other.category}
                      </span>
                      <span className="mt-1 block font-display text-lg leading-snug text-foreground">
                        {other.title}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
