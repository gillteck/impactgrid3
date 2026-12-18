export type TeamMemberRecord = {
  id: string;
  name: string;
  specialty: string;
  role: string;
  bio: string;
  photo: string;
  is_published: boolean;
  display_order: number;
};

export const teamInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
};

export function teamMemberSlug(name: string) {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "team-member";
}

export function withTeamSlugs<T extends Pick<TeamMemberRecord, "id" | "name">>(
  members: readonly T[],
) {
  const seen = new Set<string>();
  return members.map((member) => {
    const base = teamMemberSlug(member.name);
    let slug = base;
    if (seen.has(slug)) {
      const suffix = member.id.replace(/[^a-z0-9]/gi, "").slice(0, 6).toLowerCase();
      slug = suffix ? `${base}-${suffix}` : `${base}-${seen.size + 1}`;
    }
    seen.add(slug);
    return { member, slug };
  });
}

export function findTeamMemberBySlug<T extends Pick<TeamMemberRecord, "id" | "name">>(
  members: readonly T[],
  slug: string,
) {
  const normalized = slug.trim().toLowerCase();
  return withTeamSlugs(members).find((entry) => entry.slug === normalized);
}

export function isSampleTeamProfile(member: Pick<TeamMemberRecord, "role" | "bio">) {
  const role = member.role.trim().toLowerCase();
  const bio = member.bio.trim().toLowerCase();
  return role.includes("sample") || bio.startsWith("sample profile");
}

export function teamBioParagraphs(bio: string) {
  return bio
    .replace(/\\n/g, "\n")
    .split(/\r?\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function cleanMetaSentence(value: string, maxLength = 155) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const clipped = normalized.slice(0, maxLength);
  const boundary = clipped.lastIndexOf(" ");
  return (boundary > 60 ? clipped.slice(0, boundary) : clipped).replace(/[.,;:!?-]+$/, "") + ".";
}

export function teamProfileDescription(
  member: Pick<TeamMemberRecord, "name" | "specialty" | "role" | "bio">,
) {
  const parts = [member.name];
  if (member.role.trim() && !isSampleTeamProfile(member)) {
    parts.push(`${member.role.trim()}, ${member.specialty.trim()}`);
  } else if (member.specialty.trim()) {
    parts.push(member.specialty.trim());
  }
  const paragraphs = teamBioParagraphs(member.bio);
  const summary = paragraphs[0]
    ? `${parts.join(", ")}. ${paragraphs[0]}`
    : `${parts.join(", ")} at Impact Grid in Kampala, Uganda.`;
  return cleanMetaSentence(summary);
}
