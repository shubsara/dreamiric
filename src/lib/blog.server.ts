import { createClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { BlogPost, BlogPostSummary, BlogSource } from "./blog-types";

const SUMMARY_COLUMNS =
  "slug, title, description, category, author, reading_minutes, published_at, updated_at";

type SummaryRow = Pick<
  Database["public"]["Tables"]["blog_posts"]["Row"],
  | "slug"
  | "title"
  | "description"
  | "category"
  | "author"
  | "reading_minutes"
  | "published_at"
  | "updated_at"
>;

/** Session-free client: the blog is public, so it reads with the publishable key under the public read rule. */
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key)
    throw new Error("The blog cannot reach its storage right now.");
  return createClient<Database>(url, key, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        // Opaque sb_ keys are not JWTs; send them as apikey only.
        if (
          key.startsWith("sb_") &&
          headers.get("Authorization") === `Bearer ${key}`
        )
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function toSummary(row: SummaryRow): BlogPostSummary {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    author: row.author,
    readingMinutes: row.reading_minutes,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

function toSources(value: Json): BlogSource[] {
  if (!Array.isArray(value)) return [];
  const sources: BlogSource[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const label = item["label"];
    const url = item["url"];
    if (
      typeof label === "string" &&
      typeof url === "string" &&
      url.startsWith("https://")
    ) {
      sources.push({ label, url });
    }
  }
  return sources;
}

/** Newest first. The list carries no article text, so it stays small as the blog grows. */
export async function fetchBlogPosts(
  limit: number,
): Promise<BlogPostSummary[]> {
  const { data, error } = await publicClient()
    .from("blog_posts")
    .select(SUMMARY_COLUMNS)
    .order("published_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(limit);
  if (error) throw new Error("The blog could not be loaded.");
  return data.map(toSummary);
}

export async function fetchBlogPost(slug: string): Promise<BlogPost | null> {
  const { data, error } = await publicClient()
    .from("blog_posts")
    .select(`${SUMMARY_COLUMNS}, body, sources`)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("This article could not be loaded.");
  if (!data) return null;
  return {
    ...toSummary(data),
    body: data.body,
    sources: toSources(data.sources),
  };
}
