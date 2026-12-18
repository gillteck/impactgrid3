import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X, MapPin, ChevronDown, MessageCircle } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { servicesQuery } from "@/lib/content-queries";
import { Button } from "./ui/button";
import { images, contact, whatsappUrl } from "@/lib/brand";
import { useSiteSettings } from "./managed-website";
import { motion } from "@/lib/motion";
import { SocialLinks } from "./social-links";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/who-we-serve", label: "Who We Serve" },
  { to: "/insights", label: "Insights" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const settings = useSiteSettings();
  const [open, setOpen] = useState(false);
  const mobileNav = useRef<HTMLElement>(null);
  const toggleMenu = () => {
    const nav = mobileNav.current;
    if (!open || !nav || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(!open);
      return;
    }
    const closing = nav.animate(
      [{ opacity: 1, transform: "translateY(0)", clipPath: "inset(0)" },
        { opacity: 0, transform: "translateY(-8px)", clipPath: "inset(0 0 100% 0)" }],
      { duration: motion.button, easing: motion.easing, fill: "forwards" },
    );
    closing.onfinish = () => setOpen(false);
  };
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 60);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const { data: services = [] } = useSuspenseQuery(servicesQuery);
  return (
    <header className={`site-header ${scrolled && settings.stickyHeader ? "scrolled-header" : ""}`}>
      <div className="container-wide header-inner">
        <Link to="/" aria-label="Impact Grid home">
          <img className="logo-image" src={images.logo} alt="Impact Grid" />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {settings.navigation.length
            ? settings.navigation
                .filter((n) => !n.parent)
                .map((item) => (
                  <div className="nav-dropdown" key={item.id}>
                    <a
                      href={item.href}
                      className={`nav-link ${pathname === item.href ? "active" : ""}`}
                    >
                      {item.label}
                      {settings.navigation.some((n) => n.parent === item.id) && (
                        <ChevronDown size={13} />
                      )}
                    </a>
                    {settings.navigation.some((n) => n.parent === item.id) && (
                      <div className="nav-menu" role="menu">
                        {settings.navigation
                          .filter((n) => n.parent === item.id)
                          .map((child) => (
                            <a href={child.href} key={child.id} role="menuitem">
                              {child.label}
                            </a>
                          ))}
                      </div>
                    )}
                  </div>
                ))
            : links.map((link) =>
                link.to === "/services" ? (
                  <div className="nav-dropdown" key={link.to}>
                    <Link
                      to="/services"
                      className={`nav-link ${pathname.startsWith("/services") ? "active" : ""}`}
                      aria-haspopup="true"
                    >
                      Services <ChevronDown size={13} className="nav-chevron" />
                    </Link>
                    <div className="nav-menu nav-menu-corporate" role="menu">
                      {services.map((service) => (
                        <Link
                          key={service.slug}
                          to="/services/$slug"
                          params={{ slug: service.slug }}
                          role="menuitem"
                        >
                          {service.title}
                        </Link>
                      ))}
                      <Link to="/services" className="nav-menu-all">
                        VIEW ALL SERVICES <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`nav-link ${pathname === link.to ? "active" : ""}`}
                  >
                    {link.label}
                  </Link>
                ),
              )}
        </nav>
        <div className="header-actions">
          <SocialLinks />
          <Button variant="brand" asChild className="header-cta">
            <Link to="/contact">
              PARTNER WITH US <ArrowUpRight />
            </Link>
          </Button>
          <Button
            className="mobile-toggle"
            variant="ghost"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={toggleMenu}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav ref={mobileNav} className="mobile-nav" aria-label="Mobile navigation">
          {settings.navigation.length
            ? settings.navigation
                .filter((n) => !n.parent)
                .map((item) => (
                  <div key={item.id}>
                    <a className="nav-link" href={item.href}>
                      {item.label}
                    </a>
                    <div className="mobile-subnav">
                      {settings.navigation
                        .filter((n) => n.parent === item.id)
                        .map((child) => (
                          <a key={child.id} href={child.href}>
                            {child.label}
                          </a>
                        ))}
                    </div>
                  </div>
                ))
            : links.map((link) => (
                <div key={link.to}>
                  <Link to={link.to} className="nav-link">
                    {link.label}
                  </Link>
                  {link.to === "/services" && (
                    <div className="mobile-subnav">
                      {services.map((service) => (
                        <Link
                          key={service.slug}
                          to="/services/$slug"
                          params={{ slug: service.slug }}
                        >
                          {service.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          <SocialLinks className="mobile-socials" />
        </nav>
      )}
      <div className="site-scroll-progress" aria-hidden="true" />
    </header>
  );
}

export function WhatsAppContact() {
  const settings = useSiteSettings();
  return (
    <a
      className="whatsapp-quick-contact"
      href={whatsappUrl(settings.whatsapp || contact.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Quick contact on WhatsApp"
    >
      <MessageCircle size={24} aria-hidden="true" />
      <span>WhatsApp</span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

export function CallToAction() {
  return (
    <section className="cta-band">
      <div className="container-wide cta-inner">
        <div>
          <div className="cta-kicker">PARTNERSHIP AND COLLABORATION</div>
          <h2>Let’s Build Sustainable Impact Together.</h2>
          <p>
            Tell us what you are working on. We will tell you honestly how we can help.
          </p>
        </div>
        <div className="cta-actions">
          <Button variant="brand" size="lg" asChild>
            <Link to="/services">
              EXPLORE OUR SERVICES <ArrowUpRight />
            </Link>
          </Button>
          <Button variant="cinematic" size="lg" asChild>
            <Link to="/contact">
              CONTACT OUR TEAM <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const settings = useSiteSettings();
  const destinations = {
    ...contact,
    email: settings.email || contact.email,
    phone: settings.phone || contact.phone,
    whatsapp: settings.whatsapp || contact.whatsapp,
  };
  const { data: services = [] } = useSuspenseQuery(servicesQuery);
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-grid">
          <div>
            <Link to="/">
              <img className="footer-logo" src={images.logo} alt="Impact Grid" loading="lazy" />
            </Link>
            <p className="footer-tagline">Turning Strategy Into Sustainable Impact.</p>
            <p className="footer-about">
              {settings.footerText ||
                "Integrated professional solutions across communication, digital marketing, training, management, research and data. Headquartered in Kampala, Uganda."}
            </p>
          </div>
          <div>
            <h3 className="footer-heading">Explore</h3>
            <div className="footer-links">
              {links.map((link) => (
                <Link key={link.to} to={link.to}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h3 className="footer-heading">Our expertise</h3>
            <div className="footer-links">
              {services.slice(0, 6).map((service) => (
                <Link key={service.slug} to="/services/$slug" params={{ slug: service.slug }}>
                  {service.title}
                </Link>
              ))}
              <Link to="/services">View all services</Link>
            </div>
          </div>
          <div>
            <h3 className="footer-heading">Let’s connect</h3>
            <div className="footer-links">
              <span className="flex items-center gap-2">
                <MapPin size={14} /> Kampala, Uganda
              </span>
              {destinations.email && (
                <a href={`mailto:${destinations.email}`}>{destinations.email}</a>
              )}
              {destinations.phone && <a href={`tel:${destinations.phone}`}>{destinations.phone}</a>}
              {destinations.whatsapp && (
                <a href={whatsappUrl(destinations.whatsapp)} target="_blank" rel="noopener noreferrer">
                  WhatsApp <ArrowUpRight size={13} />
                </a>
              )}
              <Link to="/contact">
                Start a conversation <ArrowUpRight size={13} />
              </Link>
              {contact.instagram && <a href={contact.instagram}>Instagram</a>}
              {contact.facebook && <a href={contact.facebook}>Facebook</a>}
              {contact.linkedin && <a href={contact.linkedin}>LinkedIn</a>}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            {settings.copyright ||
              `© ${new Date().getFullYear()} Impact Grid. All rights reserved.`}
          </span>
          <span>Strategic Solutions. Digital Innovation. Measurable Impact.</span>
        </div>
      </div>
    </footer>
  );
}

export function PageIntro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="page-top container-wide">
      <div className="eyebrow">{label}</div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </section>
  );
}
