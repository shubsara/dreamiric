import { queryOptions } from "@tanstack/react-query";
import { getBlogPost, listBlogPosts } from "./blog.functions";

const FIVE_MINUTES = 5 * 60 * 1000;

export const blogPostsQuery = () =>
  queryOptions({
    queryKey: ["blog", "posts"],
    queryFn: () => listBlogPosts(),
    staleTime: FIVE_MINUTES,
  });

export const blogPostQuery = (slug: string) =>
  queryOptions({
    queryKey: ["blog", "post", slug],
    queryFn: () => getBlogPost({ data: { slug } }),
    staleTime: FIVE_MINUTES,
  });
