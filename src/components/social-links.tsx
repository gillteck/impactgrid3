import { Instagram, Linkedin } from "lucide-react";
import { contact } from "@/lib/brand";
import { useSiteSettings } from "./managed-website";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.654l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.244 2.25h6.826l4.713 6.231 5.461-6.231Z" />
    </svg>
  );
}

export function SocialLinks({ className = "" }: { className?: string }) {
  const settings = useSiteSettings();
  const socials = [
    { name: "Instagram", href: settings.instagram || contact.instagram, fallback: "https://www.instagram.com/", icon: <Instagram size={17} strokeWidth={1.8} aria-hidden="true" /> },
    { name: "LinkedIn", href: settings.linkedin || contact.linkedin, fallback: "https://www.linkedin.com/", icon: <Linkedin size={17} strokeWidth={1.8} aria-hidden="true" /> },
    { name: "X", href: settings.x || contact.x, fallback: "https://x.com/", icon: <XIcon /> },
  ];
  return (
    <div className={`header-socials ${className}`} aria-label="Social media links">
      {socials.map(({ name, href, fallback, icon }) => (
        <a
          key={name}
          className="header-social-link"
          href={href || fallback}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={href ? `Impact Grid on ${name}` : `Visit ${name}`}
          title={href ? `Impact Grid on ${name}` : `Visit ${name}`}
        >
          {icon}
        </a>
      ))}
    </div>
  );
}
