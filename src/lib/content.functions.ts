import { createServerFn } from "@tanstack/react-start";
import { inquirySchema, onlyPublished } from "./inquiry";
import { createPublicClient } from "./supabase-config";

function publicClient() {
  return createPublicClient();
}

const localImageFolders: Record<string, string> = {
  "strategy-meeting.jpg": "/images/01-brand-and-company",
  "professional-collaboration.jpg": "/images/01-brand-and-company",
  "digital-innovation.jpg": "/images/04-insights",
  "research-intelligence.jpg": "/images/04-insights",
};

const heroImages: Record<string, string> = {
  "hero-multimedia-uganda.jpg": "/images/02-homepage-and-service-covers/hero-multimedia-uganda.jpg",
  "hero-digital-media-uganda.jpg": "/images/02-homepage-and-service-covers/hero-digital-media-uganda.jpg",
  "hero-professional-training-uganda.jpg": "/images/02-homepage-and-service-covers/hero-professional-training-uganda.jpg",
  "hero-management-consultancy-uganda.jpg": "/images/02-homepage-and-service-covers/hero-management-consultancy-uganda.jpg",
  "hero-market-research-uganda.jpg": "/images/02-homepage-and-service-covers/hero-market-research-uganda.jpg",
  "hero-data-analytics-uganda.jpg": "/images/02-homepage-and-service-covers/hero-data-analytics-uganda.jpg",
};

function localImageUrl(url: unknown): unknown {
  if (typeof url !== "string") return url;
  const filename = url.split("/").pop();
  if (!filename) return url;
  if (heroImages[filename]) return heroImages[filename];
  const folder = localImageFolders[filename];
  return folder ? `${folder}/${filename}` : url;
}

export const getHomeSlides = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("home_slides")
    .select("*")
    .eq("is_published", true)
    .order("display_order");
  if (error) throw new Error("The homepage could not be loaded.");
  return onlyPublished(data).map((slide) => ({
    ...slide,
    image_url: localImageUrl(slide.image_url),
  }));
});

export const getArticles = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("articles")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw new Error("Articles could not be loaded.");
  return data.map((article) => ({
    ...article,
    image_url: localImageUrl(article.image_url),
  }));
});

export const getPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("portfolio_projects")
    .select("*")
    .eq("published", true)
    .order("sort_order");
  if (error) throw new Error("The portfolio could not be loaded.");
  return data;
});

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inquirySchema.parse(input))
  .handler(async ({ data }) => {
    const { error } = await publicClient().from("professional_inquiries").insert(data);
    if (error) throw new Error("Your enquiry could not be saved. Please try again.");
    return { saved: true };
  });

type Step = { title: string; text: string };
type Faq = { q: string; a: string };
const strings = (v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
const objects = <T extends object>(v: unknown, keys: (keyof T)[]) =>
  Array.isArray(v)
    ? (v.filter(
        (x) =>
          typeof x === "object" &&
          x !== null &&
          keys.every((k) => typeof (x as Record<string, unknown>)[k as string] === "string"),
      ) as T[])
    : [];

export const getServices = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("services")
    .select("*")
    .eq("is_published", true)
    .order("display_order");
  if (error) throw new Error("Services could not be loaded.");
  return onlyPublished(data).map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    category: s.category === "photography" ? ("photography" as const) : ("professional" as const),
    short_description: s.short_description,
    full_description: s.full_description,
    hero_image: localImageUrl(s.hero_image),
    gallery_images: s.gallery_images,
    offerings: strings(s.offerings),
    target_clients: strings(s.target_clients),
    approach: objects<Step>(s.approach, ["title", "text"]),
    faqs: objects<Faq>(s.faqs, ["q", "a"]),
    related_services: s.related_services,
    seo_title: s.seo_title,
    seo_description: s.seo_description,
    is_featured: s.is_featured,
  }));
});

export const getTeam = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("team_members")
    .select("*")
    .eq("is_published", true)
    .order("display_order");
  if (error) throw new Error("The team could not be loaded.");
  return onlyPublished(data);
});
