import { createFileRoute } from "@tanstack/react-router";
import {
  Landmark,
  HeartHandshake,
  Globe2,
  Building2,
  BriefcaseBusiness,
  Rocket,
  GraduationCap,
  Compass,
  ClipboardCheck,
  BarChart3,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PageIntro, CallToAction } from "@/components/site-shell";
import { audiences, images, pageHead } from "@/lib/brand";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';

export const Route = createFileRoute("/who-we-serve")({
  head: ({ matches }) => managedHead(matches, '/who-we-serve', "Who We Serve", "Impact Grid supports government institutions, NGOs, development institutions, businesses, entrepreneurs and research institutions from Kampala, Uganda. See what we do for each group, how we work together and how an assignment starts.", images.collaboration),
  component: WhoWeServe,
});

const icons = [Landmark, HeartHandshake, Globe2, Building2, BriefcaseBusiness, Rocket, GraduationCap];

const needs = [
  {
    title: "Government institutions",
    work: [
      "Review of policies, programmes and service delivery plans",
      "Monitoring and evaluation support for public programmes",
      "Staff training and documentation of systems",
    ],
  },
  {
    title: "Non governmental organisations",
    work: [
      "Proposal, report and donor communication support",
      "Field research, surveys and data collection",
      "Communication materials for communities and funders",
    ],
  },
  {
    title: "Development institutions",
    work: [
      "Baseline, midline and endline studies",
      "Evaluation design and data systems",
      "Dashboards that track programme results",
    ],
  },
  {
    title: "Private sector businesses",
    work: [
      "Market research and customer insight",
      "Digital marketing, content and search visibility",
      "Review of processes and performance",
    ],
  },
  {
    title: "Corporate organisations",
    work: [
      "Internal and external communication plans",
      "Brand, public relations and multimedia support",
      "Leadership and team development programmes",
    ],
  },
  {
    title: "Entrepreneurs and startups",
    work: [
      "Business planning and funding readiness",
      "Website, social media and brand setup",
      "Simple systems for daily operations",
    ],
  },
  {
    title: "Research and academic institutions",
    work: [
      "Research partnerships and data analysis",
      "Survey design, fieldwork and data quality",
      "Training for research and analysis staff",
    ],
  },
];

const sectors = [
  { title: "Public sector and government", text: "Policy, service delivery and institutional systems." },
  { title: "Health", text: "Programme communication, research and data work." },
  { title: "Education and training", text: "Curriculum support, workshops and digital learning." },
  { title: "Agriculture and environment", text: "Field research, value chain studies and reporting." },
  { title: "Finance and business services", text: "Market insight, digital marketing and performance review." },
  { title: "Energy and infrastructure", text: "Stakeholder communication and project documentation." },
  { title: "Media and communications", text: "Content production, public relations and social media." },
  { title: "Non profit and development", text: "Evaluation, donor reporting and capacity building." },
];

const engagements = [
  {
    icon: Compass,
    title: "Advisory support",
    text: "Ongoing guidance on strategy, communication and digital work. Your team keeps the decisions, we bring the expertise.",
  },
  {
    icon: ClipboardCheck,
    title: "Project delivery",
    text: "We take a defined piece of work from planning to completion and hand over the results with documentation.",
  },
  {
    icon: GraduationCap,
    title: "Training and capacity building",
    text: "Workshops and coaching so your team can run the work themselves after we leave.",
  },
  {
    icon: BarChart3,
    title: "Research and data work",
    text: "Studies, surveys, analysis and dashboards that give you evidence you can act on.",
  },
];

const starts = [
  {
    title: "Conversation",
    text: "You tell us the problem, the people involved and the timeline you are working to.",
  },
  {
    title: "Scoping",
    text: "We review what you already have and propose the work, the sequence and the cost.",
  },
  {
    title: "Delivery",
    text: "We do the work with your team and share progress as it happens.",
  },
  {
    title: "Handover",
    text: "You receive the outputs, the documentation and the guidance to keep it running.",
  },
];

const questions = [
  {
    q: "Do you work outside Kampala?",
    a: "Yes. We are based in Kampala and work with organisations across Uganda. Fieldwork in other districts is planned into the schedule and the budget before we start.",
  },
  {
    q: "How long does an assignment take?",
    a: "It depends on the work. A short advisory task can take a few days, while a research study or a full communication campaign takes weeks or months. We give you an estimated timeline before we begin.",
  },
  {
    q: "Can you work on only part of a project?",
    a: "Yes. Many clients bring us in for one piece, such as research, training or digital marketing, and handle the rest themselves.",
  },
  {
    q: "How do you charge for work?",
    a: "We quote per assignment after scoping. The quote lists the work, the deliverables, the timeline and the cost, so you know what you are paying for.",
  },
  {
    q: "Do you support teams after the work is done?",
    a: "Yes. Handover includes documentation and guidance, and we can schedule follow up support where it is needed.",
  },
];

function WhoWeServe() {
  useCmsPageReady();
  return (
    <>
      <PageIntro label="Who we serve" title="Solutions shaped around your mission." description="From ministries to small startups, we work with people who want to get something important done." />
      <div className="container-wide"><img className="page-cover audience-cover" src={images.collaboration} alt="A professional learning and collaboration session" width={1600} height={1000} /></div>
      <section className="container-wide section-space">
        <div className="audience-grid">
          {audiences.map((audience, i) => {
            const Icon = icons[i] ?? Building2;
            return <article className="audience-card" key={audience.title}><div className="audience-icon"><Icon /></div><span className="service-number">{String(i + 1).padStart(2, "0")}</span><h2>{audience.title}</h2><p>{audience.description}</p></article>;
          })}
        </div>
      </section>
      <section className="light-section section-space">
        <div className="container-wide">
          <div className="section-heading"><div><div className="eyebrow">What we do for each group</div><h2 className="section-title">The work usually starts with one of these.</h2></div></div>
          <div className="audience-needs">
            {needs.map((item) => (
              <div className="audience-need" key={item.title}>
                <h3>{item.title}</h3>
                <ul>{item.work.map((task) => <li key={task}>{task}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-wide section-space">
        <div className="section-heading"><div><div className="eyebrow">Sectors we work in</div><h2 className="section-title">Fields we support most often.</h2></div></div>
        <div className="audience-preview sectors-preview">
          {sectors.map((sector, i) => (
            <div key={sector.title}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{sector.title}</h3>
              <p>{sector.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="light-section section-space">
        <div className="section-heading"><div><div className="eyebrow">Ways to work with us</div><h2 className="section-title">Choose the level of support you need.</h2></div></div>
        <div className="engagement-grid">
          {engagements.map((item, i) => (
            <article className="pillar-card" key={item.title}>
              <div className="pillar-top"><item.icon /><span>{String(i + 1).padStart(2, "0")}</span></div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="container-wide section-space pt-0">
        <div className="eyebrow">How an assignment starts</div>
        <h2 className="section-title">Four steps from first conversation to handover.</h2>
        <ol className="svc-steps">
          {starts.map((step, i) => (
            <li key={step.title}><span className="service-number">{String(i + 1).padStart(2, "0")}</span><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
      </section>
      <section className="light-section section-space">
        <div className="container-wide partnership-grid"><div><div className="eyebrow">How we partner</div><h2 className="section-title">Your context shapes our contribution.</h2></div><div className="editorial-copy"><p>Every organisation is different. We listen first, then bring the right people for your goals.</p><p>That can mean advice, research, technical work or training. Whatever we do, your team should be able to keep it going.</p></div></div>
      </section>
      <section className="container-wide section-space svc-faq">
        <div className="eyebrow">Common questions</div>
        <h2 className="section-title">Before you get in touch.</h2>
        <Accordion type="single" collapsible>
          {questions.map((item, i) => (
            <AccordionItem key={item.q} value={`q${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <CallToAction />
    </>
  );
}
