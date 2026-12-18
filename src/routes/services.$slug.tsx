import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Check, ChevronRight } from "lucide-react";
import { PageIntro } from "@/components/site-shell";
import { pageHead } from "@/lib/brand";
import { servicesQuery } from "@/lib/content-queries";
import { servicePillarRedirect } from "@/lib/service-redirects";
import { serviceBreakdown, offeringParts } from "@/lib/service-breakdown";
import { serviceBreakdownDetails } from "@/lib/service-breakdown-details";
import { Button } from "@/components/ui/button";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ context, params }) => {
    const all = await context.queryClient.ensureQueryData(servicesQuery);
    const service = all.find((s) => s.slug === params.slug);
    if (!service) {
      const pillar = servicePillarRedirect(params.slug);
      if (pillar) throw redirect({ to: "/services/$slug", params: { slug: pillar }, replace: true });
      throw notFound();
    }
    return { title: service.seo_title || service.title, description: service.seo_description || service.short_description, image: service.hero_image };
  },
  head: ({ loaderData, matches, params }) => loaderData ? managedHead(matches, `/services/${params.slug}`, loaderData.title, loaderData.description, loaderData.image) : pageHead('Service unavailable', 'This service is not available.'),
  errorComponent: () => <PageIntro label="Services" title="This service could not be loaded." description="Please refresh the page to try again." />,
  notFoundComponent: () => <section className="page-top container-wide"><div className="eyebrow">Services</div><h1>This service is not available.</h1><Link className="text-link" to="/services">VIEW ALL SERVICES <ArrowUpRight /></Link></section>,
  component: ServicePage,
});

function ServicePage() {
  useCmsPageReady();
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(servicesQuery);
  const service = data.find((item) => item.slug === slug);
  if (!service) return null;
  const related = data.filter((item) => item.slug !== service.slug).slice(0, 3);
  const enquire = { service: service.title };
  const breakdown = serviceBreakdown(service.slug, service.offerings);
  return (
    <>
      <section className="svc-hero">
        <img src={service.hero_image} alt={`${service.title} professional collaboration`} fetchPriority="high" />
        <div className="container-wide svc-hero-inner">
          <nav aria-label="Breadcrumb" className="svc-crumbs"><Link to="/">Home</Link><ChevronRight size={12} /><Link to="/services">Services</Link><ChevronRight size={12} /><span aria-current="page">{service.title}</span></nav>
          <h1>{service.title}</h1><p>{service.short_description}</p>
          <Button variant="brand" size="lg" asChild><Link to="/contact" search={enquire}>DISCUSS YOUR REQUIREMENTS <ArrowUpRight /></Link></Button>
        </div>
      </section>
      <section className="container-wide section-space editorial-grid">
        <div><div className="eyebrow">About this service</div><h2 className="section-title">Practical expertise. Focused on your outcomes.</h2></div>
        <div>
          <p className="svc-lead">{service.full_description}</p>
          <p className="svc-clients"><strong>Who we work with:</strong> Businesses, government institutions, NGOs, development partners, research institutions and growing teams.</p>
        </div>
      </section>
      {breakdown.length > 0 && <section className="light-section section-space" aria-label="Services within this pillar">
        <div className="container-wide">
          <div className="eyebrow">What we offer</div>
          <h2 className="section-title">Services within this pillar.</h2>
          <ol className="svc-breakdown">
            {breakdown.map((group, index) => {
              const detail = serviceBreakdownDetails[group.title];
              return <li key={group.title} className="svc-breakdown-item">
              {detail && <img className="svc-breakdown-photo" src={detail.image} alt={detail.alt} width={1536} height={960} loading="lazy" decoding="async" />}
              <div className="svc-breakdown-content">
              <div className="svc-breakdown-heading"><span className="service-number">{String(index + 1).padStart(2, "0")}</span><h3>{group.title}</h3></div>
              {detail && <p className="svc-breakdown-description">{detail.description}</p>}
              <ul className="svc-list svc-breakdown-list">{group.offerings.map((offering) => {
                const parts = offeringParts(offering);
                return <li key={offering}><Check aria-hidden="true" /><div><h4>{parts.title}</h4>{parts.description && <p>{parts.description}</p>}</div></li>;
              })}</ul>
              {detail && <div className="svc-breakdown-preparation"><h4>Planning your assignment</h4><p>{detail.preparation}</p></div>}
              </div>
            </li>;
            })}
          </ol>
        </div>
      </section>}
      <section className="light-section section-space">
        <div className={`container-wide ${breakdown.length ? "" : "svc-two"}`}>
          {breakdown.length === 0 && <div><div className="eyebrow">Key areas of support</div><ul className="svc-list">{service.offerings.map((offering) => <li key={offering}><Check />{offering}</li>)}</ul></div>}
          <div><div className="eyebrow">Benefits to your organisation</div><ul className="svc-list">{service.target_clients.map((benefit) => <li key={benefit}><Check />{benefit}</li>)}</ul></div>
        </div>
      </section>
      {service.approach.length > 0 && <section className="container-wide section-space"><div className="eyebrow">Our approach</div><h2 className="section-title">How we work with you.</h2><ol className="svc-steps">{service.approach.map((step, i) => <li key={step.title}><span className="service-number">{String(i + 1).padStart(2, "0")}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol></section>}
      {service.faqs.length > 0 && <section className="container-wide section-space pt-0 svc-faq"><div className="eyebrow">Frequently asked questions</div><Accordion type="single" collapsible>{service.faqs.map((faq, i) => <AccordionItem key={faq.q} value={`f${i}`}><AccordionTrigger>{faq.q}</AccordionTrigger><AccordionContent>{faq.a}</AccordionContent></AccordionItem>)}</Accordion></section>}
      <section className="cta-band"><div className="container-wide cta-inner"><div><div className="cta-kicker">START A CONVERSATION</div><h2>Let’s Build Sustainable Impact Together.</h2><p>Tell us about your priorities and we will explore the right professional support.</p></div><Button variant="brand" size="lg" asChild><Link to="/contact" search={enquire}>ENQUIRE ABOUT THIS SERVICE <ArrowUpRight /></Link></Button></div></section>
      <section className="container-wide section-space"><div className="section-heading"><div><div className="eyebrow">Connected expertise</div><h2 className="section-title">Explore related services.</h2></div></div><div className="related-service-grid">{related.map((item) => <Link key={item.id} to="/services/$slug" params={{ slug: item.slug }} className="related-service-card"><span className="service-number">{item.category === "professional" ? "PROFESSIONAL SOLUTIONS" : "SERVICE"}</span><h3>{item.title}</h3><p>{item.short_description}</p><span className="text-link">LEARN MORE <ArrowUpRight /></span></Link>)}</div></section>
    </>
  );
}
