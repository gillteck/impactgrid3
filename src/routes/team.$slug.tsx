import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import { CallToAction } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/brand";
import { managedHead } from "@/lib/cms/head";
import { useCmsPageReady } from "@/lib/cms/use-page-ready";
import { teamQuery } from "@/lib/content-queries";
import {
  findTeamMemberBySlug,
  isSampleTeamProfile,
  teamBioParagraphs,
  teamInitials,
  teamProfileDescription,
  withTeamSlugs,
} from "@/lib/team-profiles";

export const Route = createFileRoute("/team/$slug")({
  loader: async ({ context, params }) => {
    const members = await context.queryClient.ensureQueryData(teamQuery);
    const match = findTeamMemberBySlug(members, params.slug);
    if (!match) throw notFound();
    return {
      title: match.member.name,
      description: teamProfileDescription(match.member),
      image: match.member.photo || undefined,
    };
  },
  head: ({ loaderData, matches, params }) =>
    loaderData
      ? managedHead(
          matches,
          `/team/${params.slug}`,
          loaderData.title,
          loaderData.description,
          loaderData.image,
        )
      : pageHead(
          "Team profile unavailable",
          "This team profile is not available on Impact Grid.",
        ),
  errorComponent: () => (
    <section className="page-top container-wide team-profile-top">
      <Link className="text-link team-profile-back" to="/about" hash="team">
        <ArrowLeft aria-hidden="true" /> BACK TO THE TEAM
      </Link>
      <div className="eyebrow">Impact Grid team</div>
      <h1>This team profile could not be loaded.</h1>
      <p>Please refresh the page or return to the About Us team section.</p>
    </section>
  ),
  notFoundComponent: UnavailableTeamProfile,
  component: TeamProfilePage,
});

function UnavailableTeamProfile() {
  useCmsPageReady();
  return (
    <section className="page-top container-wide team-profile-top">
      <nav aria-label="Breadcrumb" className="svc-crumbs">
        <Link to="/">Home</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <Link to="/about">About Us</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <Link to="/about" hash="team">
          Team
        </Link>
        <ChevronRight size={12} aria-hidden="true" />
        <span aria-current="page">Unavailable</span>
      </nav>
      <Link className="text-link team-profile-back" to="/about" hash="team">
        <ArrowLeft aria-hidden="true" /> BACK TO THE TEAM
      </Link>
      <div className="eyebrow">Impact Grid team</div>
      <h1>This team profile is not available.</h1>
      <p>
        The profile you requested may have been updated or is not currently published. Return to the
        About Us team section to view available team members.
      </p>
      <div className="team-profile-actions">
        <Button variant="brand" size="lg" asChild>
          <Link to="/about" hash="team">
            BACK TO THE TEAM <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

function TeamProfilePage() {
  useCmsPageReady();
  const { slug } = Route.useParams();
  const { data: members } = useSuspenseQuery(teamQuery);
  const match = findTeamMemberBySlug(members, slug);
  if (!match) return <UnavailableTeamProfile />;

  const { member } = match;
  const role = member.role.trim();
  const specialty = member.specialty.trim();
  const paragraphs = teamBioParagraphs(member.bio);
  const sample = isSampleTeamProfile(member);
  const others = withTeamSlugs(members)
    .filter((entry) => entry.member.id !== member.id)
    .slice(0, 3);

  return (
    <>
      <section className="page-top container-wide team-profile-top">
        <nav aria-label="Breadcrumb" className="svc-crumbs">
          <Link to="/">Home</Link>
          <ChevronRight size={12} aria-hidden="true" />
          <Link to="/about">About Us</Link>
          <ChevronRight size={12} aria-hidden="true" />
          <Link to="/about" hash="team">
            Team
          </Link>
          <ChevronRight size={12} aria-hidden="true" />
          <span aria-current="page">{member.name}</span>
        </nav>
        <Link className="text-link team-profile-back" to="/about" hash="team">
          <ArrowLeft aria-hidden="true" /> BACK TO THE TEAM
        </Link>
        <div className="eyebrow">{sample ? "Sample team profile" : role || "Impact Grid team"}</div>
        <h1>{member.name}</h1>
        {specialty && (
          <div className="team-profile-meta-row">
            <span className="team-specialty team-profile-specialty">{specialty}</span>
            {!sample && role && <span className="team-profile-role-tag">{role}</span>}
          </div>
        )}
      </section>

      <section className="container-wide section-space">
        <div className="team-profile-layout">
          <div className="team-profile-portrait">
            {member.photo ? (
              <img
                className="team-profile-photo"
                src={member.photo}
                alt={member.name}
                fetchPriority="high"
              />
            ) : (
              <div
                className="team-profile-mark"
                role="img"
                aria-label={`${member.name} initials portrait`}
              >
                <span>{teamInitials(member.name)}</span>
              </div>
            )}
          </div>

          <div className="team-profile-content">
            {(specialty || role) && (
              <dl className="team-profile-details">
                {specialty && (
                  <div>
                    <dt>Specialty</dt>
                    <dd>{specialty}</dd>
                  </div>
                )}
                {role && (
                  <div>
                    <dt>Role</dt>
                    <dd>{role}</dd>
                  </div>
                )}
              </dl>
            )}

            {paragraphs.length > 0 && (
              <div className="team-profile-bio">
                <div className="eyebrow">Profile overview</div>
                <h2 className="section-title">About {member.name}.</h2>
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}

            {sample && (
              <aside className="team-profile-sample-note" aria-label="Sample profile notice">
                <strong>Sample profile</strong>
                <p>
                  This sample profile shows how an Impact Grid team member is presented. Update it
                  with confirmed team details in the admin panel when ready.
                </p>
              </aside>
            )}

            <div className="team-profile-actions">
              <Link className="text-link" to="/about" hash="team">
                <ArrowLeft aria-hidden="true" /> BACK TO THE TEAM
              </Link>
              <Button variant="brand" size="lg" asChild>
                <Link to="/contact">
                  CONTACT OUR TEAM <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="light-section section-space">
          <div className="container-wide">
            <div className="section-heading">
              <div>
                <div className="eyebrow">{sample ? "More sample profiles" : "Our team"}</div>
                <h2 className="section-title">More people at Impact Grid.</h2>
              </div>
              <Link className="text-link" to="/about" hash="team">
                BACK TO THE TEAM <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
            <div className="team-related-grid">
              {others.map((entry) => (
                <Link
                  key={entry.member.id}
                  to="/team/$slug"
                  params={{ slug: entry.slug }}
                  className="related-service-card team-related-card"
                >
                  <div className="team-related-top">
                    {entry.member.photo ? (
                      <img
                        className="team-related-avatar"
                        src={entry.member.photo}
                        alt={entry.member.name}
                        loading="lazy"
                      />
                    ) : (
                      <span className="team-related-initials" aria-hidden="true">
                        {teamInitials(entry.member.name)}
                      </span>
                    )}
                    <div>
                      <span className="service-number">{entry.member.specialty}</span>
                      <h3>{entry.member.name}</h3>
                    </div>
                  </div>
                  {entry.member.role && <p className="team-related-role">{entry.member.role}</p>}
                  <span className="text-link">
                    VIEW PROFILE <ArrowUpRight aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <CallToAction />
    </>
  );
}
