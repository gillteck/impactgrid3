import { createServerFn } from "@tanstack/react-start";
import { socialPostSchema } from "./social";

export const getSocialPosts = createServerFn({ method: "GET" }).handler(async () => {
  const security = await import("./cms/security.server");
  await security.requireAdmin();
  const social = await import("./social.server");
  return social.listSocialPosts();
});

export const publishSocialPost = createServerFn({ method: "POST" })
  .inputValidator(socialPostSchema)
  .handler(async ({ data }) => {
    const security = await import("./cms/security.server");
    await security.requireAdmin();
    const social = await import("./social.server");
    const result = await social.publishSocialPost(data);
    await security.log("Published Insight and social post", data.title);
    return result;
  });
