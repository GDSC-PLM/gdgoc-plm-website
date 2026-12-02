import { contactEmail, navigation } from "@/content/public-content";
import { siteConfig, type SocialLink } from "@/lib/site-config";
import type { CmsSnapshot } from "./server/schema";

export const defaultNavigation = navigation.map(item => ({
  ...item, href: item.href === "/#games" ? "/games" : item.href,
}));

const hero = {
  title: ["GDGoC", "PLM"],
  description: "A community of student developers, designers, and builders at PLM, where curiosity meets code.",
  status: "GOOGLE DEVELOPER GROUPS ON CAMPUS",
} as const;

const defaultFooter = [
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/blogs", label: "Blogs" },
  { href: "/zines", label: "Zines" },
  { href: "/haribots", label: "Haribots" },
  { href: "/faq", label: "FAQ" },
  { href: "/games", label: "Games" },
];

export const defaultSettingsDraft: CmsSnapshot = {
  title: "Site settings", slug: "site-settings",
  fields: {
    headlineFirst: hero.title[0], headlineSecond: hero.title[1],
    homeDescription: hero.description, homeStatus: hero.status,
    navigation: defaultNavigation.map(({ label, href }) => [label, href, "show"]),
    footerLinks: defaultFooter.map(({ label, href }) => [label, href]),
    socials: siteConfig.socialLinks.map(({ platform, href }) => [platform, href]),
  },
};

export function siteSettings(fields: CmsSnapshot["fields"]) {
  const line = (key: string, fallback = "") => typeof fields[key] === "string" ? fields[key] : fallback;
  const rows = (key: string) => {
    const value = fields[key];
    return Array.isArray(value) ? value.filter((row): row is string[] =>
      Array.isArray(row) && row.every(part => typeof part === "string")) : null;
  };
  const socialRows = rows("socials");
  return {
    navigation: rows("navigation")?.filter(row => row[2] === "show").map(([label, href]) => ({ label, href })) ?? defaultNavigation,
    footerLinks: rows("footerLinks")?.map(([label, href]) => ({ label, href })) ?? defaultFooter,
    socials: socialRows ? socialRows.flatMap(([key, href]): SocialLink[] => {
      const link = siteConfig.socialLinks.find(item => item.platform === key);
      return link ? [{ ...link, href }] : [];
    }) : siteConfig.socialLinks,
    contactEmail: line("contactEmail", contactEmail),
    contactText: line("contactText"),
    title: [line("headlineFirst", hero.title[0]), line("headlineSecond", hero.title[1])] as const,
    description: line("homeDescription", hero.description),
    status: line("homeStatus", hero.status),
  };
}

export type SiteSettings = ReturnType<typeof siteSettings>;
