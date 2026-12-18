import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { teamQuery } from "@/lib/content-queries";
import { useRef } from "react";
import { useTeamMotion } from "@/hooks/use-team-motion";
import { teamInitials, withTeamSlugs } from "@/lib/team-profiles";

export { teamInitials };

export function TeamSection() {
  const { data: members } = useSuspenseQuery(teamQuery);
  const grid = useRef<HTMLDivElement>(null);
  useTeamMotion(grid);
  if (members.length === 0) return null;
  const entries = withTeamSlugs(members);
  return (
    <section className="container-wide section-space" id="team">
      <div className="team-head">
        <div>
          <div className="eyebrow">Sample team profiles</div>
          <h2 className="section-title">The people behind the work.</h2>
        </div>
        <p className="team-intro">
          These sample profiles show how each team member’s specialty will be presented. Replace them with your confirmed team details when ready.
        </p>
      </div>
      <div className="team-grid" ref={grid}>
        {entries.map(({ member, slug }, i) => (
          <Link
            className="team-card"
            key={member.id}
            to="/team/$slug"
            params={{ slug }}
            aria-label={`${member.name}, ${member.specialty}`}
          >
            <div className="team-media">
              {member.photo ? (
                <img className="team-photo" src={member.photo} alt={member.name} loading="lazy" />
              ) : (
                <div className="team-mark" aria-hidden="true">
                  {teamInitials(member.name)}
                </div>
              )}
              <span className="team-index">{String(i + 1).padStart(2, "0")}</span>
              <div className="team-overlay">
                <h3 className="team-name">{member.name}</h3>
                <p className="team-specialty">{member.specialty}</p>
              </div>
            </div>
            <div className="team-body">
              {member.role && <p className="team-role">{member.role}</p>}
              {member.bio && <p className="team-bio">{member.bio}</p>}
              <span className="team-card-more">
                VIEW PROFILE <ArrowUpRight aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
