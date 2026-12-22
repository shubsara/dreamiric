import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchBlogPost, fetchBlogPosts } from "./blog.server";

/** Public: the blog index. Returns summaries only, newest first. */
export const listBlogPosts = createServerFn({ method: "GET" }).handler(
  async () => fetchBlogPosts(100),
);

/** Public: one article by its address name, or null when there is none. */
export const getBlogPost = createServerFn({ method: "GET" })
  .inputValidator((data) =>
    z
      .object({
        slug: z
          .string()
          .min(1)
          .max(120)
          .regex(/^[a-z0-9-]+$/),
      })
      .parse(data),
  )
  .handler(async ({ data }) => fetchBlogPost(data.slug));
