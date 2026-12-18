const legacyServiceRedirects: Record<string, string> = {
  "digital-transformation": "digital-media-marketing",
  "organisational-development": "management-business-advisory",
  "event-photography": "strategic-communications",
  videography: "strategic-communications",
};

export function servicePillarRedirect(slug: string) {
  return legacyServiceRedirects[slug];
}
