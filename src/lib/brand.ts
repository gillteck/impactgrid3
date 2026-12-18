export const images = {
  strategy: "/images/01-brand-and-company/strategy-meeting.jpg",
  digital: "/images/04-insights/digital-innovation.jpg",
  research: "/images/04-insights/research-intelligence.jpg",
  collaboration: "/images/01-brand-and-company/professional-collaboration.jpg",
  logo: "/images/01-brand-and-company/impact-grid-official-logo.png",
};

export const contact = {
  email: "impactgrid256@gmail.com",
  phone: "+256789279607",
  whatsapp: "256789279607",
  instagram: "",
  facebook: "",
  linkedin: "",
  x: "",
};

export function whatsappUrl(number: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}

export const audiences = [
  {
    title: "Government institutions",
    description: "Help with policy, planning and the systems that public services depend on.",
  },
  {
    title: "Non governmental organisations",
    description: "Support for programmes, reporting and the teams that run them.",
  },
  {
    title: "Development institutions",
    description: "Research and delivery support for development programmes.",
  },
  {
    title: "Private sector businesses",
    description: "Advice, digital tools and market insight for companies that want to grow.",
  },
  {
    title: "Corporate organisations",
    description: "Help with performance, communication and change.",
  },
  {
    title: "Entrepreneurs and startups",
    description: "Straight advice on strategy, funding readiness and getting online.",
  },
  {
    title: "Research and academic institutions",
    description: "Research partnerships, data work and training.",
  },
];

export function pageHead(title: string, description: string, image?: string) {
  return {
    meta: [
      { title: `${title} | Impact Grid` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Impact Grid` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image?.startsWith('https://') ? [{ property: 'og:image', content: image }, { name: 'twitter:image', content: image }] : []),
    ],
  };
}
