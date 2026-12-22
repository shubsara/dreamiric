export type BlogSource = { label: string; url: string };

export type BlogPostSummary = {
  slug: string;
  title: string;
  description: string;
  category: string;
  author: string;
  readingMinutes: number;
  publishedAt: string;
  updatedAt: string;
};

export type BlogPost = BlogPostSummary & {
  body: string;
  sources: BlogSource[];
};

export type BlogFaq = { question: string; answer: string };

const FAQ_HEADING = /^##\s+frequently asked questions\s*$/i;

/** Reads the question and answer pairs under an article's "Frequently asked questions" heading. */
export function blogFaqs(body: string): BlogFaq[] {
  const lines = body.split("\n");
  const start = lines.findIndex((line) => FAQ_HEADING.test(line.trim()));
  if (start === -1) return [];
  const faqs: BlogFaq[] = [];
  let question: string | null = null;
  let answer: string[] = [];
  const flush = () => {
    const text = answer.join(" ").trim();
    if (question && text) faqs.push({ question, answer: plainText(text) });
  };
  for (const raw of lines.slice(start + 1)) {
    const line = raw.trim();
    if (line.startsWith("## ")) break;
    if (line.startsWith("### ")) {
      flush();
      question = line.slice(4).trim();
      answer = [];
    } else if (line) {
      answer.push(line);
    }
  }
  flush();
  return faqs;
}

/** Strips Markdown links and emphasis so text can go into structured data. */
function plainText(markdown: string): string {
  return markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "");
}

export function formatBlogDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
