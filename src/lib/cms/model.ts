import { z } from "zod";

export const safeUrl = z
  .string()
  .max(2000)
  .refine(
    (v) =>
      v === "" ||
      /^\/(?!\/)/.test(v) ||
      /^https:\/\//i.test(v) ||
      /^mailto:[^\s]+$/i.test(v) ||
      /^tel:[+\d\s]+$/.test(v),
    "Use an HTTPS address or a website path.",
  );
export const stylesSchema = z
  .object({
    fontSize: z.number().min(8).max(200).optional(),
    fontWeight: z.enum(["400", "500", "600", "700", "800"]).optional(),
    fontFamily: z.enum(["inherit", "Manrope", "Inter", "Georgia", "Arial"]).optional(),
    textAlign: z.enum(["left", "center", "right"]).optional(),
    color: z.enum(["foreground", "primary", "accent", "ink", "muted-foreground"]).optional(),
    background: z
      .enum(["transparent", "background", "primary", "accent", "paper", "card"])
      .optional(),
    padding: z.number().min(0).max(240).optional(),
    margin: z.number().min(0).max(240).optional(),
    gap: z.number().min(0).max(120).optional(),
    height: z.number().min(20).max(1600).optional(),
    width: z.number().min(5).max(100).optional(),
    borderRadius: z.number().min(0).max(120).optional(),
    borderWidth: z.number().min(0).max(20).optional(),
    columns: z.number().int().min(1).max(6).optional(),
    objectFit: z.enum(["cover", "contain"]).optional(),
    display: z.enum(["block", "flex", "grid", "none"]).optional(),
  })
  .strict();
export type ElementStyles = z.infer<typeof stylesSchema>;
export const responsiveSchema = z.object({
  desktop: stylesSchema.optional(),
  tablet: stylesSchema.optional(),
  mobile: stylesSchema.optional(),
});
export const overrideSchema = z
  .object({
    text: z.string().max(20000).optional(),
    src: safeUrl.optional(),
    href: safeUrl.optional(),
    alt: z.string().max(500).optional(),
    hidden: z.boolean().optional(),
    styles: responsiveSchema.optional(),
  })
  .strict();
export type ElementOverride = z.infer<typeof overrideSchema>;
export const blockTypes = [
  "section",
  "columns",
  "heading",
  "paragraph",
  "image",
  "video",
  "button",
  "divider",
  "spacer",
  "quote",
  "list",
  "accordion",
  "gallery",
  "card",
  "form",
  "tabs",
  "carousel",
  "richtext",
  "breadcrumbs",
  "search",
  "newsletter",
  "statistic",
  "logo",
  "testimonial",
  "service",
  "team",
  "project",
  "article",
] as const;
export type BlockType = (typeof blockTypes)[number];
export type Block = {
  id: string;
  type: BlockType;
  text: string;
  src: string;
  href: string;
  alt: string;
  hidden: boolean;
  styles: z.infer<typeof responsiveSchema>;
  children: Block[];
  componentId?: string | undefined;
  className?: string | undefined;
};
export const blockSchema: z.ZodType<Block> = z.lazy(() =>
  z.object({
    id: z.string().max(100),
    type: z.enum(blockTypes),
    text: z.string().max(20000),
    src: safeUrl,
    href: safeUrl,
    alt: z.string().max(500),
    hidden: z.boolean(),
    styles: responsiveSchema,
    children: z.array(blockSchema).max(100),
    componentId: z.string().max(100).optional(),
    className: z
      .string()
      .max(1000)
      .regex(/^[a-zA-Z0-9_\-\s/:.\[\]()%]*$/)
      .optional(),
  }),
);
export const documentSchema = z.object({
  overrides: z.record(z.string().max(300), overrideSchema),
  order: z.array(z.string().max(300)).max(300),
  blocks: z.array(blockSchema).max(300),
  placements: z
    .record(
      z.string().max(300),
      z.object({ parent: z.string().max(300), before: z.string().max(300).default("") }),
    )
    .default({}),
});
export type PageDocument = z.infer<typeof documentSchema>;
export const emptyDocument = (): PageDocument => ({
  overrides: {},
  order: [],
  blocks: [],
  placements: {},
});
export function parseDocument(value: unknown): PageDocument {
  const parsed = documentSchema.safeParse(value);
  return parsed.success ? parsed.data : emptyDocument();
}
export const pagePathSchema = z
  .string()
  .max(250)
  .regex(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/?)*$/, "Use a simple website path.")
  .refine((p) => !/^\/(admin|api)(\/|$)/.test(p), "This address is reserved.");
export const menuItemSchema = z.object({
  id: z.string().max(100),
  label: z.string().min(1).max(100),
  href: safeUrl,
  parent: z.string().max(100).default(""),
});
export const settingsSchema = z.object({
  headingFont: z.enum(["Manrope", "Inter", "Georgia", "Arial"]).default("Manrope"),
  bodyFont: z.enum(["Inter", "Manrope", "Georgia", "Arial"]).default("Inter"),
  contentWidth: z.number().min(800).max(1800).default(1320),
  sectionSpacing: z.number().min(24).max(160).default(100),
  logoWidth: z.number().min(70).max(220).default(116),
  stickyHeader: z.boolean().default(true),
  email: z.string().max(255).default(""),
  phone: z.string().max(40).default(""),
  whatsapp: z.string().max(40).default(""),
  instagram: safeUrl.default(""),
  linkedin: safeUrl.default(""),
  x: safeUrl.default(""),
  copyright: z.string().max(300).default(""),
  navigation: z.array(menuItemSchema).max(100).default([]),
  footerText: z.string().max(1000).default(""),
  headerPatches: z.record(z.string(), overrideSchema).default({}),
  footerPatches: z.record(z.string(), overrideSchema).default({}),
});
export type SiteSettings = z.infer<typeof settingsSchema>;
export type CmsPage = {
  id: string;
  path: string;
  title: string;
  description: string;
  native: boolean;
  document: PageDocument;
  updated_at: string;
  archived: boolean;
  published: boolean;
};
export function makeBlock(type: BlockType): Block {
  return {
    id: crypto.randomUUID(),
    type,
    text:
      type === "heading"
        ? "New heading"
        : type === "button"
          ? "Contact our team"
          : type === "paragraph"
            ? "Add your content here."
            : type === "quote"
              ? "Your quotation"
              : type === "card"
                ? "New card"
                : type === "accordion"
                  ? "Frequently asked question\nAdd the answer here."
                  : "",
    src: "",
    href: type === "button" ? "/contact" : "",
    alt: "",
    hidden: false,
    styles: {
      desktop:
        type === "columns"
          ? { columns: 2, gap: 24, padding: 32 }
          : type === "section"
            ? { padding: 48 }
            : {},
    },
    children:
      type === "columns" || type === "tabs" ? [makeBlock("section"), makeBlock("section")] : [],
  };
}
export function findBlock(blocks: Block[], id: string): Block | undefined {
  for (const b of blocks) {
    if (b.id === id) return b;
    const child = findBlock(b.children, id);
    if (child) return child;
  }
  return undefined;
}
export function updateBlock(blocks: Block[], id: string, patch: Partial<Block>): Block[] {
  return blocks.map((b) =>
    b.id === id ? { ...b, ...patch } : { ...b, children: updateBlock(b.children, id, patch) },
  );
}
export function removeBlock(blocks: Block[], id: string): Block[] {
  return blocks
    .filter((b) => b.id !== id)
    .map((b) => ({ ...b, children: removeBlock(b.children, id) }));
}
export function cloneBlock(b: Block): Block {
  return { ...structuredClone(b), id: crypto.randomUUID(), children: b.children.map(cloneBlock) };
}
export function moveBlock(blocks: Block[], id: string, parent: string): Block[] {
  const block = findBlock(blocks, id);
  if (!block || id === parent || findBlock(block.children, parent)) return blocks;
  const target = findBlock(blocks, parent);
  if (!target || !["section", "columns", "gallery", "card"].includes(target.type)) return blocks;
  const removed = removeBlock(blocks, id);
  const destination = findBlock(removed, parent);
  return destination
    ? updateBlock(removed, parent, { children: [...destination.children, block] })
    : blocks;
}
export const LOGIN_ATTEMPT_LIMIT = 5;
export const LOGIN_LOCKOUT_MINUTES = 15;
export const SESSION_HOURS = 8;
