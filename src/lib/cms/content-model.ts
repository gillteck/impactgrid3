import { z } from "zod";
import { safeUrl } from "./model";
const text = z.string().max(30000);
const name = z.string().min(1).max(200);
const order = z.number().int().min(0).max(10000);
const slug = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const strings = z.array(z.string().max(2000)).max(100);
export const contentSchemas = {
  services: z.object({
    id: z.uuid(),
    title: name,
    slug,
    category: z.enum(["professional", "photography"]),
    short_description: text,
    full_description: text,
    hero_image: safeUrl,
    gallery_images: z.array(safeUrl),
    offerings: strings,
    target_clients: strings,
    approach: z.array(z.object({ title: name, text })),
    faqs: z.array(z.object({ q: name, a: text })),
    related_services: strings,
    seo_title: text,
    seo_description: text,
    is_featured: z.boolean(),
    is_published: z.boolean(),
    display_order: order,
  }),
  home_slides: z.object({
    id: z.uuid(),
    eyebrow: text,
    title: name,
    highlight: text,
    description: text,
    image_url: safeUrl,
    display_order: order,
    is_published: z.boolean(),
  }),
  team_members: z.object({
    id: z.uuid(),
    name,
    specialty: name,
    role: text,
    bio: text,
    photo: safeUrl,
    display_order: order,
    is_published: z.boolean(),
  }),
  articles: z.object({
    id: z.uuid(),
    slug,
    title: name,
    excerpt: text,
    body: text,
    category: name,
    author: name,
    reading_minutes: z.number().int().min(1).max(120),
    image_url: safeUrl,
    published: z.boolean(),
    published_at: z.string().nullable(),
  }),
  portfolio_projects: z.object({
    id: z.uuid(),
    title: name,
    category: name,
    description: text,
    image_url: safeUrl,
    video_url: safeUrl,
    published: z.boolean(),
    sort_order: order,
  }),
};
export const contentKindSchema = z.enum([
  "services",
  "home_slides",
  "team_members",
  "articles",
  "portfolio_projects",
]);
export type ContentKind = z.infer<typeof contentKindSchema>;
export const contentDefaults: Record<ContentKind, Record<string, unknown>> = {
  services: {
    title: "New service",
    slug: "new-service",
    category: "professional",
    short_description: "",
    full_description: "",
    hero_image: "",
    gallery_images: [],
    offerings: [],
    target_clients: [],
    approach: [],
    faqs: [],
    related_services: [],
    seo_title: "",
    seo_description: "",
    is_featured: false,
    is_published: false,
    display_order: 10,
  },
  home_slides: {
    eyebrow: "",
    title: "New slide",
    highlight: "",
    description: "",
    image_url: "",
    display_order: 10,
    is_published: false,
  },
  team_members: {
    name: "New team member",
    specialty: "Specialty",
    role: "",
    bio: "",
    photo: "",
    display_order: 10,
    is_published: false,
  },
  articles: {
    title: "New article",
    slug: "new-article",
    excerpt: "",
    body: "",
    category: "Insights",
    author: "Impact Grid",
    reading_minutes: 3,
    image_url: "",
    published: false,
    published_at: null,
  },
  portfolio_projects: {
    title: "New project",
    category: "Projects",
    description: "",
    image_url: "",
    video_url: "",
    published: false,
    sort_order: 10,
  },
};
