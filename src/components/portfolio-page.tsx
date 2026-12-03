import { ProfileHeader } from "~/components/profile-header";
import { RecordEntries } from "~/components/record-entries";
import { RichText } from "~/components/rich-text";
import { Section } from "~/components/section";
import { AwardsContent } from "~/components/sections/awards";
import { CertificatesContent } from "~/components/sections/certificates";
import { ProjectsContent } from "~/components/sections/projects";
import { SkillsContent } from "~/components/sections/skills";
import { SiteFooter } from "~/components/site-footer";
import { TimelineEntries } from "~/components/timeline-entries";
import { formatPeriod } from "~/lib/format-date";
import type { RenderedPortfolioData } from "~/lib/portfolio/types";

export function PortfolioPage(props: { data: RenderedPortfolioData }) {
  return (
    <>
      <div
        aria-hidden="true"
        class="pointer-events-none fixed inset-x-0 top-0 z-10 story:block hidden h-1 origin-left story:animate-progress bg-accent"
      />
      <ProfileHeader />
      <div class="relative z-1 pin:-mt-[100svh] rounded-t-sheet bg-canvas">
        <main class="page-column [counter-reset:chapter]">
          <Section id="about" title="소개" emoji="💡" result={props.data.about}>
            {(about) => <RichText variant="statement">{about.content}</RichText>}
          </Section>
          <Section id="projects" title="프로젝트" emoji="📦" result={props.data.projects} layout="wide">
            {(items) => <ProjectsContent items={items} />}
          </Section>
          <Section id="careers" title="경력" emoji="👔" result={props.data.careers}>
            {(items) => <TimelineEntries items={items} label={(item) => item.role} />}
          </Section>
          <Section id="skills" title="기술" emoji="🧰" result={props.data.skills}>
            {(items) => <SkillsContent items={items} />}
          </Section>
          <Section id="awards" title="수상" emoji="🏆" result={props.data.awards}>
            {(items) => <AwardsContent items={items} />}
          </Section>
          <Section id="experiences" title="경험" emoji="👥" result={props.data.experiences}>
            {(items) => <TimelineEntries items={items} label={(item) => item.role} />}
          </Section>
          <Section id="education" title="학력" emoji="🎒" result={props.data.education}>
            {(items) => <TimelineEntries items={items} label={(item) => item.department} />}
          </Section>
          <Section id="certificates" title="자격증" emoji="📜" result={props.data.certificates}>
            {(items) => <CertificatesContent items={items} />}
          </Section>
          <Section id="activities" title="활동" emoji="🎫" result={props.data.activities}>
            {(items) => (
              <RecordEntries
                items={items}
                subtitle={(item) => [item.role, ...item.hosts].filter(Boolean).join(" · ")}
                period={(item) => formatPeriod(item.startDate, item.endDate)}
              />
            )}
          </Section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
