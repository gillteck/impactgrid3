import { pageHead } from "@/lib/brand";
export function managedHead(
  matches: readonly unknown[],
  path: string,
  title: string,
  description: string,
  image?: string,
) {
  let metadata: { title: string; description: string } | undefined;
  for (const match of matches) {
    if (typeof match !== "object" || match === null || !("loaderData" in match)) continue;
    const data: unknown = match.loaderData;
    if (
      typeof data !== "object" ||
      data === null ||
      !("pages" in data) ||
      !Array.isArray(data.pages)
    )
      continue;
    for (const row of data.pages as unknown[]) {
      if (typeof row !== "object" || row === null || !("path" in row) || row.path !== path)
        continue;
      if (
        "title" in row &&
        typeof row.title === "string" &&
        "description" in row &&
        typeof row.description === "string"
      )
        metadata = { title: row.title, description: row.description };
    }
  }
  return pageHead(metadata?.title || title, metadata?.description || description, image);
}
