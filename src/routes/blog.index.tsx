import {
  createFileRoute,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";
import Blog from "@/pages/Blog";
import { blogPostsQuery } from "@/lib/blog-queries";
import { SITE_URL } from "@/lib/site";

const TITLE =
  "Dream Blog: Guides to Remembering and Reading Your Dreams | Dreamiric";
const DESCRIPTION =
  "Research-backed guides on dream journaling, dream recall, recurring dreams, common dream symbols and Jungian dream analysis.";

export const Route = createFileRoute("/blog/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(blogPostsQuery()),
  head: ({ loaderData }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/blog` },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/blog` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "The Dreamiric Blog",
          url: `${SITE_URL}/blog`,
          description: DESCRIPTION,
          publisher: {
            "@type": "Organization",
            name: "Dreamiric",
            url: SITE_URL,
          },
          blogPost: (loaderData ?? []).map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: `${SITE_URL}/blog/${post.slug}`,
            datePublished: post.publishedAt,
          })),
        }),
      },
    ],
  }),
  component: Blog,
  errorComponent: BlogError,
  notFoundComponent: NotFound,
});

function BlogError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="mb-3 font-display text-3xl font-semibold">
          The blog didn't load
        </h1>
        <p className="mb-6 text-muted-foreground">
          Something went wrong while opening the articles.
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
