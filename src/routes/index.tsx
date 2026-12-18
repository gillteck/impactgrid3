import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  MonitorCog,
  Megaphone,
  SearchCheck,
  ChartNoAxesCombined,
  GraduationCap,
  Layers3,
  Lightbulb,
  Workflow,
  MapPinned,
  ChartLine,
  Handshake,
  Leaf,
} from "lucide-react";
import { HeroCarousel } from "@/components/hero-carousel";
import { RollingNumber } from "@/components/rolling-number";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';
import { CallToAction } from "@/components/site-shell";
import { images, audiences, pageHead } from "@/lib/brand";
import { articlesQuery, homeSlidesQuery, servicesQuery } from "@/lib/content-queries";

export const Route = createFileRoute("/")({
  head: ({ matches }) =>
    managedHead(matches, '/',
      "Turning Strategy Into Sustainable Impact",
      "Impact Grid provides strategic communication, digital media marketing, professional training, management consultancy, market research and data analytics in Kampala, Uganda.",
      images.strategy,
    ),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(homeSlidesQuery),
      context.queryClient.ensureQueryData(servicesQuery),
      context.queryClient.ensureQueryData(articlesQuery),
    ]);
  },
  component: Home,
});

const serviceIcons = [
  Megaphone,
  MonitorCog,
  GraduationCap,
  BriefcaseBusiness,
  SearchCheck,
  ChartNoAxesCombined,
];
const values = [
  { icon: Layers3, title: "Integrated expertise", text: "Advisors, researchers and technologists working on the same problem, together." },
  { icon: Lightbulb, title: "Strategic thinking", text: "Good decisions start with good questions and honest evidence." },
  { icon: Workflow, title: "Practical implementation", text: "We help you do the work, not just write the report." },
  { icon: MonitorCog, title: "Technology with purpose", text: "Tools your people will actually use." },
  { icon: MapPinned, title: "Context responsive", text: "What works in one place may not work in another. We start with yours." },
  { icon: ChartLine, title: "Measurable outcomes", text: "We agree on what success looks like, then we track it." },
  { icon: Handshake, title: "Lasting partnerships", text: "Many of our clients come back. We like it that way." },
];
const steps = [
  { title: "Understand", text: "We listen first and find out what the real problem is." },
  { title: "Design", text: "We bring in the right people and plan something that fits." },
  { title: "Implement", text: "We work next to your team to put the plan into practice." },
  { title: "Measure", text: "We check what changed, learn from it and adjust." },
];

function Home() {
  useCmsPageReady();
  const { data: services } = useSuspenseQuery(servicesQuery);
  const { data: articles } = useSuspenseQuery(articlesQuery);
  return (
    <>
      <HeroCarousel />
      <div className="container-wide specialty-strip corporate-strip">
        <span>STRATEGY</span><i>✦</i><span>DIGITAL INNOVATION</span><i>✦</i>
        <span>RESEARCH AND DATA</span><i>✦</i><span>SUSTAINABLE IMPACT</span>
      </div>

      <section className="container-wide section-space intro-grid corporate-intro">
        <div className="corporate-image-stack">
          <img className="intro-photo" src={images.strategy} alt="Impact Grid strategy and professional collaboration" loading="lazy" width={1600} height={1000} />
          <div className="image-statement"><Leaf /><span>Strategy connected to implementation.</span></div>
        </div>
        <div className="intro-copy">
          <div className="eyebrow">A multidisciplinary solutions partner</div>
          <h2 className="section-title">Turning strategy into sustainable impact.</h2>
          <p>We work with organisations, businesses, development institutions and entrepreneurs on the problems that hold them back, and we stay until the work is done well.</p>
          <p>That might mean a clearer strategy, a better system, solid research or a team trained to carry things forward. Usually it is a mix.</p>
          <Link to="/about" className="text-link">DISCOVER IMPACT GRID <ArrowUpRight /></Link>
        </div>
      </section>

      <section className="light-section section-space">
        <div className="container-wide">
          <div className="section-heading">
            <div><div className="eyebrow">Our core areas of expertise</div><h2 className="section-title">Integrated solutions for complex challenges.</h2></div>
            <Link to="/services" className="text-link">EXPLORE ALL SERVICES <ArrowUpRight /></Link>
          </div>
          <div className="expertise-grid">
            {services.map((service, i) => {
              const Icon = serviceIcons[i] ?? BriefcaseBusiness;
              return (
                <Link to="/services/$slug" params={{ slug: service.slug }} className="expertise-card" key={service.id}>
                  <div className="expertise-top"><Icon /><RollingNumber value={i + 1} /></div>
                  <h3>{service.title}</h3><p>{service.short_description}</p>
                  <span className="text-link">EXPLORE SERVICE <ArrowUpRight /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-wide section-space">
        <div className="difference-grid corporate-difference">
          <div><div className="eyebrow">Why Impact Grid</div><h2 className="section-title">Expertise that stays focused on results.</h2><p className="section-support">We put the right people on the job, pay attention to your situation and hold ourselves to the results.</p></div>
          <div className="values-grid corporate-values">
            {values.map((value) => <div className="value-item" key={value.title}><value.icon /><h3>{value.title}</h3><p>{value.text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="approach-section section-space">
        <div className="container-wide">
          <div className="section-heading"><div><div className="eyebrow">Our integrated approach</div><h2 className="section-title">From understanding to measurable impact.</h2></div></div>
          <div className="approach corporate-approach">
            {steps.map((step, i) => <div key={step.title}><span className="step-num">0{i + 1}</span><h3>{step.title}</h3><p>{step.text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="container-wide section-space">
        <div className="section-heading"><div><div className="eyebrow">Who we serve</div><h2 className="section-title">Supporting organisations at every stage.</h2></div><Link to="/who-we-serve" className="text-link">WHO WE WORK WITH <ArrowUpRight /></Link></div>
        <div className="audience-preview">
          {audiences.map((audience, i) => <div key={audience.title}><span>{String(i + 1).padStart(2, "0")}</span><h3>{audience.title}</h3></div>)}
        </div>
      </section>

      <section className="light-section section-space">
        <div className="container-wide">
          <div className="section-heading"><div><div className="eyebrow">Insights and knowledge</div><h2 className="section-title">Perspectives for better decisions.</h2></div><Link to="/insights" className="text-link">VIEW ALL INSIGHTS <ArrowUpRight /></Link></div>
          <div className="article-grid">
            {articles.slice(0, 3).map((article) => <article className="article-card" key={article.id}><Link to="/insights/$slug" params={{ slug: article.slug }}><img src={article.image_url} alt={article.title} loading="lazy" /><div className="article-meta">{article.category}</div><h2>{article.title}</h2><p>{article.excerpt}</p><span className="text-link">READ INSIGHT <ArrowUpRight /></span></Link></article>)}
          </div>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
