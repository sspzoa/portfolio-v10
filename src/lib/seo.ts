import { profile } from "~/lib/profile";

export const siteUrl = "https://sspzoa.io";
export const siteTitle = `${profile.name}, ${profile.role}`;

export function workPath(slug: string): string {
  return `/work/${slug}`;
}

export function captureTransition(slug: string, capture: string): string {
  return `capture-${slug}-${capture}`;
}

export function canonicalUrl(pathname: string): string {
  return `${siteUrl}${pathname.replace(/\/+$/, "").toLowerCase()}`;
}

export const socialImage = { width: 1200, height: 630 };
export const workSocialSize = { width: 1200, height: 675 };

const profileStructuredData = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${siteUrl}/#profile`,
  url: siteUrl,
  name: siteTitle,
  description: profile.description,
  inLanguage: "ko-KR",
  mainEntity: {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: profile.name,
    alternateName: profile.englishName,
    jobTitle: profile.role,
    description: profile.description,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    sameAs: profile.links.map(({ href }) => href),
  },
};

export const profileStructuredDataJson = JSON.stringify(profileStructuredData).replace(/</g, "\\u003c");
