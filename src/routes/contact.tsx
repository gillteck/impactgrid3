import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, MapPin, LoaderCircle, CheckCircle2 } from "lucide-react";
import { PageIntro } from "@/components/site-shell";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pageHead, contact, whatsappUrl } from "@/lib/brand";
import { servicesQuery } from "@/lib/content-queries";
import { inquirySchema } from "@/lib/inquiry";
import { submitInquiry } from "@/lib/content.functions";
import { Button } from "@/components/ui/button";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';
import { useSiteSettings } from '@/components/managed-website';

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { service?: string } => typeof search["service"] === "string" ? { service: search["service"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQuery),
  errorComponent: () => <PageIntro label="Contact" title="The enquiry form could not be loaded." description="Please refresh the page to try again." />,
  notFoundComponent: () => <PageIntro label="Contact" title="Page not found." />,
  head: ({ matches }) => managedHead(matches, '/contact', "Contact Our Team", "Contact Impact Grid in Kampala for communication, digital marketing, training, management, research and data support."),
  component: Contact,
});

function Contact() {
  useCmsPageReady();
  const settings = useSiteSettings();
  const destinations = { ...contact, email: settings.email || contact.email, phone: settings.phone || contact.phone, whatsapp: settings.whatsapp || contact.whatsapp };
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const save = useServerFn(submitInquiry);
  const { data: services } = useSuspenseQuery(servicesQuery);
  const { service: chosen } = Route.useSearch();
  const preselected = services.some((service) => service.title === chosen) ? (chosen ?? "") : "";
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = inquirySchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your details.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      await save({ data: result.data });
      setStatus("success");
      form.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not save your enquiry. Please try again.");
      setStatus("error");
    }
  }
  return (
    <>
      <PageIntro label="Contact Impact Grid" title="Let’s Build Sustainable Impact Together." description="Tell us what you would like to achieve in communication, digital marketing, training, management, research or data." />
      <section className="container-wide section-space pt-0 contact-grid">
        <aside className="contact-info">
          <h2>Every meaningful partnership starts with a conversation.</h2>
          <p>Share your priorities, challenges or project idea. Our team will review your enquiry and consider the right combination of expertise.</p>
          <div className="contact-location"><MapPin className="text-accent" size={20} /><div><strong>Kampala, Uganda</strong><span>Headquarters</span></div></div>
          {destinations.email && <a className="text-link mt-6" href={`mailto:${destinations.email}`}>{destinations.email}<ArrowUpRight /></a>}
          {destinations.phone && <a className="text-link mt-6" href={`tel:${destinations.phone}`}>{destinations.phone}</a>}
          {destinations.whatsapp && <Button variant="cinematic" className="mt-8" asChild><a href={whatsappUrl(destinations.whatsapp)} target="_blank" rel="noopener noreferrer">Chat on WhatsApp <ArrowUpRight /></a></Button>}
          <div className="contact-principle"><div className="eyebrow">Our focus</div><p>Strategic Solutions. Digital Innovation. Measurable Impact.</p></div>
        </aside>
        <div>
          {status === "success" && <div role="status" className="form-message"><CheckCircle2 className="mb-3" /><h3>Thank you for contacting Impact Grid.</h3><p>Your enquiry has been received. The team will review your requirements and respond using the details you provided.</p><Button variant="cinematic" onClick={() => setStatus("idle")}>Send another enquiry <ArrowUpRight /></Button></div>}
          {status !== "success" && (
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-field"><label htmlFor="full_name">Name *</label><input id="full_name" name="full_name" autoComplete="name" placeholder="Your full name" required minLength={2} maxLength={100} /></div>
              <div className="form-field"><label htmlFor="organisation">Organisation <span className="text-muted-foreground">(optional)</span></label><input id="organisation" name="organisation" autoComplete="organization" placeholder="Company or organisation" maxLength={200} /></div>
              <div className="form-field"><label htmlFor="email">Email *</label><input id="email" type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={255} /></div>
              <div className="form-field"><label htmlFor="telephone">Telephone *</label><input id="telephone" name="telephone" type="tel" autoComplete="tel" placeholder="Your contact number" required minLength={7} maxLength={30} /></div>
              <div className="form-field span-full"><label htmlFor="subject">Subject *</label><input id="subject" name="subject" placeholder="What would you like to discuss?" required minLength={2} maxLength={200} /></div>
              <div className="form-field span-full"><label htmlFor="service_required">Area of support *</label><select id="service_required" name="service_required" defaultValue={preselected} required><option value="" disabled>Select a service</option>{services.map((service) => <option key={service.id}>{service.title}</option>)}</select></div>
              <div className="form-field span-full"><label htmlFor="details">Message *</label><textarea id="details" name="details" rows={6} placeholder="Tell us about your priorities, challenges or project" required minLength={10} maxLength={3000} /></div>
              {status === "error" && <p role="alert" className="span-full text-accent">{error}</p>}
              <div className="span-full flex flex-wrap gap-5 items-center"><Button variant="brand" size="lg" type="submit" disabled={status === "loading"}>{status === "loading" ? <><LoaderCircle className="animate-spin" />SENDING ENQUIRY</> : <>SEND ENQUIRY <ArrowUpRight /></>}</Button><span className="text-xs text-muted-foreground">Your details are kept private.</span></div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
