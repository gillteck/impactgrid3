import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Check } from "lucide-react";
import { PageIntro, CallToAction } from "@/components/site-shell";
import { pageHead } from "@/lib/brand";
import { servicesQuery } from "@/lib/content-queries";
import { Button } from "@/components/ui/button";
import { RollingNumber } from "@/components/rolling-number";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';

export const Route = createFileRoute("/services/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQuery),
  head: ({ matches }) => managedHead(matches, '/services', "Professional Services and Solutions", "Explore strategic communication, digital media marketing, professional training, management consultancy, market research and data analytics in Uganda."),
  errorComponent: () => <PageIntro label="Services" title="Services are unavailable right now." description="Please refresh the page to try again." />,
  notFoundComponent: () => <PageIntro label="Services" title="Page not found." />,
  component: Services,
});

function Services() {
  useCmsPageReady();
  const { data: services } = useSuspenseQuery(servicesQuery);
  return (
    <>
      <PageIntro label="Services and solutions" title="Integrated expertise. Practical solutions." description="Pick one service or combine several. Either way, the goal is the same: turn your priorities into results you can see." />
      <section className="container-wide pb-24 corporate-service-list">
        {services.map((service, i) => (
          <article className="corporate-service-row" key={service.id}>
            <div className="corporate-service-image"><img src={service.hero_image} alt={service.title} loading={i < 2 ? "eager" : "lazy"} /><RollingNumber value={i + 1} /></div>
            <div className="corporate-service-copy"><div className="eyebrow">Professional solutions</div><h2>{service.title}</h2><p>{service.short_description}</p><ul>{service.offerings.slice(0, 3).map((offering) => <li key={offering}><Check />{offering}</li>)}</ul><div className="svc-actions"><Button variant="brand" asChild><Link to="/services/$slug" params={{ slug: service.slug }}>EXPLORE THIS SERVICE <ArrowUpRight /></Link></Button><Link className="text-link" to="/contact" search={{ service: service.title }}>MAKE AN ENQUIRY <ArrowUpRight /></Link></div></div>
          </article>
        ))}
      </section>
      <CallToAction />
    </>
  );
}
