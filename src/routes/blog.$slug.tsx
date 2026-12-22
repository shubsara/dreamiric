import {
  createFileRoute,
  Link,
  notFound,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import BlogPost from "@/pages/BlogPost";
import { blogPostQuery, blogPostsQuery } from "@/lib/blog-queries";
import { blogFaqs } from "@/lib/blog-types";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    if (!/^[a-z0-9-]{1,120}$/.test(params.slug)) throw notFound();
    const [post] = await Promise.all([
      context.queryClient.ensureQueryData(blogPostQuery(params.slug)),
      context.queryClient.ensureQueryData(blogPostsQuery()),
    ]);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData: post }) => {
    if (!post) {
      return {
        meta: [
          { title: "Article not found | Dreamiric" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const url = `${SITE_URL}/blog/${post.slug}`;
    const title = `${post.title} | Dreamiric`;
    const faqs = blogFaqs(post.body);
    const isTeam = post.author === "Dreamiric Editorial Team";
    return {
      meta: [
        { title },
        { name: "description", content: post.description },
        { name: "author", content: post.author },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "article:published_time", content: post.publishedAt },
        { property: "article:modified_time", content: post.updatedAt },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: post.title },
        { name: "twitter:description", content: post.description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            articleSection: post.category,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            mainEntityOfPage: url,
            author: isTeam
              ? { "@type": "Organization", name: post.author, url: SITE_URL }
              : { "@type": "Person", name: post.author },
            publisher: {
              "@type": "Organization",
              name: "Dreamiric",
              url: SITE_URL,
            },
            citation: post.sources.map((source) => source.url),
          }),
        },
        ...(faqs.length > 0
          ? [
              {
                type: "application/ld+json",
                children: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: { "@type": "Answer", text: faq.answer },
                  })),
                }),
              },
            ]
          : []),
      ],
    };
  },
  component: BlogPostRoute,
  errorComponent: BlogPostError,
  notFoundComponent: BlogPostMissing,
});

function BlogPostRoute() {
  const { slug } = Route.useParams();
  return <BlogPost slug={slug} />;
}

function BlogPostMissing() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="mb-3 font-display text-3xl font-semibold">
          We couldn't find that article
        </h1>
        <p className="mb-6 text-muted-foreground">
          It may have moved. The rest of the blog is still here.
        </p>
        <Link
          to="/blog"
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          See all articles
        </Link>
      </div>
    </div>
  );
}

function BlogPostError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="mb-3 font-display text-3xl font-semibold">
          This article didn't load
        </h1>
        <p className="mb-6 text-muted-foreground">
          Something went wrong while opening it.
        </p>
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
