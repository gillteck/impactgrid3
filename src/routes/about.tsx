import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, BrainCircuit, MonitorCog, SearchCheck, MessagesSquare, Workflow, Check } from "lucide-react";
import { CallToAction } from "@/components/site-shell";
import { TeamSection } from "@/components/team-section";
import { images, pageHead } from "@/lib/brand";
import { teamQuery } from "@/lib/content-queries";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(teamQuery),
  head: ({ matches }) => managedHead(matches, '/about', "About Impact Grid", "Meet Impact Grid, a multidisciplinary professional services and solutions company headquartered in Kampala, Uganda.", images.strategy),
  component: About,
});

const pillars = [
  { icon: BrainCircuit, title: "Strategic Thinking", text: "Working out what the problem is and what to do about it." },
  { icon: MonitorCog, title: "Technology and Innovation", text: "Using technology where it saves time and makes work better." },
  { icon: SearchCheck, title: "Research and Intelligence", text: "Getting the facts before making the call." },
  { icon: MessagesSquare, title: "Creativity and Communication", text: "Saying things clearly so the right people listen." },
  { icon: Workflow, title: "Practical Implementation", text: "Staying with you while the plan becomes real work." },
];
const commitments = ["Practical solutions", "Institutional strengthening", "Sustainable development", "Measurable results", "Long term partnerships"];

function About() {
  useCmsPageReady();
  return (
    <>
      <section className="about-hero">
        <img src={images.strategy} alt="Professionals collaborating in a strategy meeting" fetchPriority="high" width={1600} height={1000} />
        <div className="container-wide about-hero-inner">
          <nav aria-label="Breadcrumb" className="svc-crumbs"><Link to="/">Home</Link><ChevronRight size={12} /><span aria-current="page">About Us</span></nav>
          <div className="eyebrow">Who we are</div>
          <h1>About Impact Grid</h1>
          <p>Building Stronger Organisations. Delivering Sustainable Impact.</p>
        </div>
      </section>

      <section className="container-wide section-space editorial-grid about-editorial">
        <div><div className="eyebrow">About Impact Grid</div><h2 className="section-title">Clarity for complex challenges.</h2></div>
        <div className="editorial-copy">
          <p>Impact Grid is a professional services company based in Kampala, Uganda. We help organisations, businesses, development institutions and entrepreneurs solve hard problems and build the capacity to keep going on their own.</p>
          <p>Our work covers strategic communication and multimedia, digital media marketing, professional training, management consultancy, market research and data analytics.</p>
          <p>Every client is different, so we do not use a fixed template. We bring the skills that fit, help put the plan in place and check that it works.</p>
        </div>
      </section>

      <section className="philosophy-section">
        <div className="container-wide philosophy-inner"><div className="eyebrow">Our philosophy</div><blockquote>“We believe that sustainable impact is achieved when the right strategies are supported by the right people, systems, technologies and partnerships.”</blockquote></div>
      </section>

      <section className="light-section section-space">
        <div className="container-wide">
          <div className="section-heading"><div><div className="eyebrow">Our approach</div><h2 className="section-title">Different disciplines. One integrated purpose.</h2></div></div>
          <div className="pillar-grid">{pillars.map((pillar, i) => <article className="pillar-card" key={pillar.title}><div className="pillar-top"><pillar.icon /><span>0{i + 1}</span></div><h3>{pillar.title}</h3><p>{pillar.text}</p></article>)}</div>
        </div>
      </section>

      <section className="container-wide section-space commitment-grid">
        <div><div className="eyebrow">Our commitment</div><h2 className="section-title">Progress that organisations can sustain.</h2><p className="section-support">Our aim is simple: leave your organisation stronger than we found it.</p></div>
        <ul className="commitment-list">{commitments.map((item) => <li key={item}><Check />{item}</li>)}</ul>
      </section>

      <section className="container-wide mission-grid about-mission">
        <div><div className="eyebrow">Our vision</div><h3>A leading African brand.</h3><p className="text-muted-foreground">To become a leading African brand recognised for advancing organisational excellence, digital innovation, sustainable development and measurable impact.</p></div>
        <div><div className="eyebrow">Our mission</div><h3>Helping progress last.</h3><p className="text-muted-foreground">To give organisations, businesses and institutions the strategy, tools, research and skills they need to perform better and keep improving after we leave.</p></div>
      </section>
      <TeamSection />
      <CallToAction />
    </>
  );
}
