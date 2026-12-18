import { z } from "zod";
import { safeUrl } from "@/lib/cms/model";

export const socialPlatforms = ["instagram", "linkedin", "x"] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];

export const socialPlatformLabels: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
};

export const socialPostSchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    excerpt: z.string().trim().min(20).max(1000),
    body: z.string().trim().min(50).max(30000),
    category: z.string().trim().min(1).max(200),
    author: z.string().trim().min(1).max(200),
    image_url: safeUrl.refine((value) => value.length > 0, "Choose an image for this post."),
    caption: z.string().trim().min(3).max(2200),
    x_caption: z.string().trim().max(255),
    platforms: z.array(z.enum(socialPlatforms)).min(1).max(3),
  })
  .superRefine((value, context) => {
    if (value.platforms.includes("x") && (value.x_caption || value.caption).length > 255) {
      context.addIssue({
        code: "custom",
        path: ["x_caption"],
        message: "Use 255 characters or fewer so the Insight link fits on X.",
      });
    }
  });

export type SocialPostInput = z.infer<typeof socialPostSchema>;

export type SocialDeliveryView = {
  id: string;
  post_id: string;
  platform: SocialPlatform;
  status: "pending" | "published" | "failed";
  external_id: string;
  error: string;
  published_at: string | null;
  created_at: string;
};

export type SocialPostView = {
  id: string;
  article_id: string | null;
  title: string;
  caption: string;
  x_caption: string;
  article_url: string;
  image_url: string;
  status: "pending" | "published" | "partial" | "failed";
  created_at: string;
  updated_at: string;
  social_post_deliveries: SocialDeliveryView[];
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180) || "impact-grid-insight";
}

export function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(120, Math.ceil(words / 200)));
}

export function captionFor(input: Pick<SocialPostInput, "caption" | "x_caption">, platform: SocialPlatform) {
  return platform === "x" ? input.x_caption || input.caption : input.caption;
}

export function manualShareUrl(platform: SocialPlatform, articleUrl: string, caption: string) {
  if (platform === "linkedin")
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`;
  if (platform === "x")
    return `https://x.com/intent/post?text=${encodeURIComponent(`${caption}\n\n${articleUrl}`)}`;
  return "https://www.instagram.com/";
}
