import { ProfileHeader } from "~/components/profile-header";
import { RichText } from "~/components/rich-text";
import { Section } from "~/components/section";
import { ActivitiesContent } from "~/components/sections/activities";
import { AwardsContent } from "~/components/sections/awards";
import { CertificatesContent } from "~/components/sections/certificates";
import { ProjectsContent } from "~/components/sections/projects";
import { SkillsContent } from "~/components/sections/skills";
import { SiteFooter } from "~/components/site-footer";
import { TimelineEntries } from "~/components/timeline-entries";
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
        <main class="page-column">
          <Section id="about" title="소개" englishTitle="About" result={props.data.about}>
            {(about) => <RichText variant="statement">{about.content}</RichText>}
          </Section>
          <Section id="projects" title="프로젝트" englishTitle="Projects" result={props.data.projects} layout="wide">
            {(items) => <ProjectsContent items={items} />}
          </Section>
          <Section id="careers" title="경력" englishTitle="Work Experience" result={props.data.careers}>
            {(items) => <TimelineEntries items={items} label={(item) => item.role} />}
          </Section>
          <Section id="skills" title="기술" englishTitle="Skills" result={props.data.skills}>
            {(items) => <SkillsContent items={items} />}
          </Section>
          <Section id="awards" title="수상" englishTitle="Awards" result={props.data.awards}>
            {(items) => <AwardsContent items={items} />}
          </Section>
          <Section id="experiences" title="경험" englishTitle="Experience" result={props.data.experiences}>
            {(items) => <TimelineEntries items={items} label={(item) => item.role} />}
          </Section>
          <Section id="education" title="학력" englishTitle="Education" result={props.data.education}>
            {(items) => <TimelineEntries items={items} label={(item) => item.department} />}
          </Section>
          <Section id="certificates" title="자격증" englishTitle="Certifications" result={props.data.certificates}>
            {(items) => <CertificatesContent items={items} />}
          </Section>
          <Section id="activities" title="활동" englishTitle="Activities" result={props.data.activities}>
            {(items) => <ActivitiesContent items={items} />}
          </Section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
