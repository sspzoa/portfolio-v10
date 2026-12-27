import { createAsync, type RouteDefinition } from "@solidjs/router";
import { Show } from "solid-js";
import { Awards } from "~/components/awards";
import { Closing } from "~/components/closing";
import { Hero } from "~/components/hero";
import { PageMetadata } from "~/components/page-metadata";
import { Records } from "~/components/records";
import { Scenes } from "~/components/scenes/scenes";
import { SiteFooter } from "~/components/site-footer";
import { Timetable } from "~/components/timetable";
import { Works } from "~/components/works";
import { todayInSeoul } from "~/lib/dates";
import { profile } from "~/lib/profile";
import { getHome } from "~/lib/queries";
import { profileStructuredDataJson, siteTitle, socialImage } from "~/lib/seo";

export const route = { preload: () => getHome() } satisfies RouteDefinition;

export default function Home() {
  const home = createAsync(() => getHome());
  return (
    <Show when={home()}>
      {(view) => (
        <>
          <PageMetadata
            title={siteTitle}
            description={profile.description}
            path="/"
            image={{ ...socialImage, url: view().socialImage, alt: `${profile.name} 포트폴리오` }}
            extendedFonts={view().extendedFonts}
          />
          <script type="application/ld+json" innerHTML={profileStructuredDataJson} />
          <Hero scenes={view().scenes} />
          <main>
            <Scenes scenes={view().scenes} />
            <Closing about={view().about} practices={view().practices} />
            <Works works={view().works} />
            <Timetable places={view().places} today={todayInSeoul()} />
            <Awards awards={view().awards} />
            <Records
              talks={view().talks}
              events={view().events}
              skills={view().skills}
              certificates={view().certificates}
            />
          </main>
          <SiteFooter />
        </>
      )}
    </Show>
  );
}
