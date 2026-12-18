import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { SUPABASE_URL, supabaseFetch } from "./supabase-config";
import {
  captionFor,
  readingMinutes,
  slugify,
  type SocialPlatform,
  type SocialPostInput,
  type SocialPostView,
} from "./social";

let client: SupabaseClient | undefined;

function socialDb() {
  if (!client) {
    const key = process.env["NEW_SUPABASE_SECRET_KEY"];
    if (!key) throw new Error("The website database connection is not configured.");
    client = createClient(SUPABASE_URL, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: supabaseFetch(key) },
    });
  }
  return client;
}

export async function listSocialPosts(): Promise<SocialPostView[]> {
  const { data, error } = await socialDb()
    .from("social_posts")
    .select("*, social_post_deliveries(*)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Social publishing history could not be loaded.");
  return (data ?? []) as SocialPostView[];
}

function requestOrigin() {
  const host = getRequestHeader("x-forwarded-host") ?? getRequestHeader("host");
  if (!host) return "http://localhost:3000";
  const protocol = getRequestHeader("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}

async function providerError(network: string, response: Response) {
  const body = (await response.text()).slice(0, 1000);
  console.error(`${network} publishing failed [${response.status}]: ${body}`);
  return new Error(`${network} request failed [${response.status}]: ${body}`);
}

async function publishLinkedIn(input: SocialPostInput, articleUrl: string) {
  const accessToken = process.env["LINKEDIN_ACCESS_TOKEN"];
  const personUrn = process.env["LINKEDIN_PERSON_URN"];
  if (!accessToken || !personUrn)
    throw new Error("LinkedIn is not connected. Connect the company account to enable automatic posting.");
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
    "X-Restli-Protocol-Version": "2.0.0",
  };
  const response = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers,
    body: JSON.stringify({
      author: personUrn,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: `${input.caption}\n\n${articleUrl}` },
          shareMediaCategory: "ARTICLE",
          media: [
            {
              status: "READY",
              originalUrl: articleUrl,
              title: { text: input.title },
              description: { text: input.excerpt },
            },
          ],
        },
      },
      visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
    }),
  });
  if (!response.ok) throw await providerError("LinkedIn", response);
  const result = z.object({ id: z.string() }).parse(await response.json());
  return result.id;
}

async function publishInstagram(input: SocialPostInput, articleUrl: string, imageUrl: string) {
  const token = process.env["META_ACCESS_TOKEN"];
  const accountId = process.env["INSTAGRAM_ACCOUNT_ID"];
  if (!token || !accountId)
    throw new Error("Instagram is not connected. Connect a professional account to enable automatic posting.");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/x-www-form-urlencoded" };
  const containerResponse = await fetch(`https://graph.facebook.com/v24.0/${accountId}/media`, {
    method: "POST",
    headers,
    body: new URLSearchParams({ image_url: imageUrl, caption: `${input.caption}\n\n${articleUrl}` }),
  });
  if (!containerResponse.ok) throw await providerError("Instagram", containerResponse);
  const container = z.object({ id: z.string() }).parse(await containerResponse.json());
  const response = await fetch(`https://graph.facebook.com/v24.0/${accountId}/media_publish`, {
    method: "POST",
    headers,
    body: new URLSearchParams({ creation_id: container.id }),
  });
  if (!response.ok) throw await providerError("Instagram", response);
  const result = z.object({ id: z.string() }).parse(await response.json());
  return result.id;
}

async function publishX(input: SocialPostInput, articleUrl: string) {
  const token = process.env["X_USER_ACCESS_TOKEN"];
  if (!token)
    throw new Error("X is not connected. Connect the company account with posting permission to enable automatic posting.");
  const response = await fetch("https://api.x.com/2/tweets", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text: `${captionFor(input, "x")}\n\n${articleUrl}` }),
  });
  if (!response.ok) throw await providerError("X", response);
  const result = z.object({ data: z.object({ id: z.string() }) }).parse(await response.json());
  return result.data.id;
}

async function deliver(
  platform: SocialPlatform,
  input: SocialPostInput,
  articleUrl: string,
  imageUrl: string,
) {
  if (platform === "linkedin") return publishLinkedIn(input, articleUrl);
  if (platform === "instagram") return publishInstagram(input, articleUrl, imageUrl);
  return publishX(input, articleUrl);
}

export async function publishSocialPost(input: SocialPostInput) {
  const db = socialDb();
  const origin = requestOrigin();
  const baseSlug = slugify(input.title);
  const { data: existing } = await db.from("articles").select("id").eq("slug", baseSlug).maybeSingle();
  const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  const articleUrl = `${origin}/insights/${slug}`;
  const imageUrl = new URL(input.image_url, origin).toString();
  const articleId = crypto.randomUUID();
  const { error: articleError } = await db.from("articles").insert({
    id: articleId,
    slug,
    title: input.title,
    excerpt: input.excerpt,
    body: input.body,
    category: input.category,
    author: input.author,
    reading_minutes: readingMinutes(input.body),
    image_url: input.image_url,
    published: true,
    published_at: new Date().toISOString(),
  });
  if (articleError) throw new Error("The Insight could not be published. Check its title and content.");

  const { data: post, error: postError } = await db
    .from("social_posts")
    .insert({
      article_id: articleId,
      title: input.title,
      caption: input.caption,
      x_caption: input.x_caption,
      article_url: articleUrl,
      image_url: imageUrl,
      status: "pending",
    })
    .select("id")
    .single();
  if (postError || !post)
    throw new Error("The Insight was published, but its social delivery record could not be created.");
  const postId = post.id as string;
  const { error: pendingError } = await db.from("social_post_deliveries").insert(
    input.platforms.map((platform) => ({ post_id: postId, platform, status: "pending" })),
  );
  if (pendingError) throw new Error("The Insight was published, but social delivery could not be prepared.");

  const results: { platform: SocialPlatform; status: "published" | "failed"; external_id: string; error: string }[] = [];
  for (const platform of input.platforms) {
    let result: (typeof results)[number];
    try {
      const externalId = await deliver(platform, input, articleUrl, imageUrl);
      result = { platform, status: "published", external_id: externalId, error: "" };
    } catch (error) {
      result = {
        platform,
        status: "failed",
        external_id: "",
        error: (error instanceof Error ? error.message : "The network could not publish this post.").slice(0, 1000),
      };
    }
    await db
      .from("social_post_deliveries")
      .update({
        status: result.status,
        external_id: result.external_id,
        error: result.error,
        published_at: result.status === "published" ? new Date().toISOString() : null,
      })
      .eq("post_id", postId)
      .eq("platform", platform);
    results.push(result);
  }
  const publishedCount = results.filter((result) => result.status === "published").length;
  const status = publishedCount === results.length ? "published" : publishedCount ? "partial" : "failed";
  await db.from("social_posts").update({ status, updated_at: new Date().toISOString() }).eq("id", postId);
  return { article: { slug, title: input.title, url: articleUrl }, postId, status, deliveries: results };
}
