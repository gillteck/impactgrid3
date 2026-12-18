type Group = { title: string; prefixes: string[] };

// Group labels describe the pillar; all offering copy stays content managed.
const groups: Record<string, Group[]> = {
  "strategic-communications": [
    { title: "Multimedia", prefixes: ["Photography", "Videography", "Digital and social", "Multimedia"] },
    { title: "Strategic Communication", prefixes: ["Strategic communication", "Corporate communications", "Brand strategy"] },
    { title: "Public Relations", prefixes: ["Public relations", "Stakeholder engagement"] },
  ],
  "digital-media-marketing": [
    { title: "Digital Strategy and Campaigns", prefixes: ["Digital marketing strategy", "Campaign planning", "Digital campaign reporting"] },
    { title: "Social Media and Content", prefixes: ["Social media", "Content planning", "Email marketing", "Website and landing"] },
    { title: "Search and Paid Advertising", prefixes: ["Search engine", "Paid digital"] },
  ],
  "professional-capacity-building": [
    { title: "Professional and Digital Skills", prefixes: ["Professional skills", "Technical and digital"] },
    { title: "Leadership and Team Development", prefixes: ["Leadership", "Team workshops", "Coaching"] },
    { title: "Institutional Capacity and Learning Support", prefixes: ["Institutional", "Training needs", "Learning materials"] },
  ],
  "management-business-advisory": [
    { title: "Strategy and Business Development", prefixes: ["Business strategy", "Business development", "Management consulting"] },
    { title: "Organisational Development and Governance", prefixes: ["Organisational review", "Governance", "Human resource", "Change management"] },
    { title: "Performance and Project Delivery", prefixes: ["Project and programme", "Performance management", "Process improvement"] },
  ],
  "research-development": [
    { title: "Market Research", prefixes: ["Market and consumer", "Feasibility", "Policy", "Data collection"] },
    { title: "Innovation and Product Testing", prefixes: ["Innovation research"] },
    { title: "Monitoring, Evaluation and Learning", prefixes: ["Monitoring", "Programme evaluations", "Learning and insight"] },
  ],
  "data-analytics-intelligence": [
    { title: "Data Management and Quality", prefixes: ["Data strategy", "Data collection"] },
    { title: "Analytics and Decision Support", prefixes: ["Statistical", "Business intelligence", "Evidence based"] },
    { title: "Dashboards and Performance Reporting", prefixes: ["Data visualisation", "Reporting systems", "Monitoring data"] },
  ],
};

export function serviceBreakdown(slug: string, offerings: string[]) {
  const definitions = groups[slug];
  if (!definitions) return [];
  const result = definitions.map(({ title }) => ({ title, offerings: [] as string[] }));
  const other: string[] = [];
  for (const offering of offerings) {
    const index = definitions.findIndex(({ prefixes }) =>
      prefixes.some((prefix) => offering.toLowerCase().startsWith(prefix.toLowerCase())),
    );
    const group = result[index];
    if (group) group.offerings.push(offering);
    else other.push(offering);
  }
  if (other.length) result.push({ title: "Additional Support", offerings: other });
  return result.filter((group) => group.offerings.length > 0);
}

export function offeringParts(offering: string) {
  const separator = offering.indexOf(":");
  return separator < 0
    ? { title: offering, description: "" }
    : { title: offering.slice(0, separator), description: offering.slice(separator + 1).trim() };
}