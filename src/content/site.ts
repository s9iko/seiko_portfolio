/**
 * All page copy lives here. The text is placeholder from the design reference.
 * A link with an empty href renders but goes nowhere until you fill it in.
 */
import type { IconName } from "@/components/ui/Icon";

export type SocialLink = { label: string; icon: IconName; href: string };

export type ExperienceEntry = {
  organization: string;
  role: string;
  period: string;
  /** Use "\n" for a line break inside a bullet. */
  details: string[];
};

export type Project = {
  title: string;
  description: string;
  href: string;
  /** Path under /public, e.g. "/images/project-1.png". Omit for the placeholder. */
  image?: string;
};

export const site = {
  firstName: "Vaughn",
  lastName: "Torreno",
  role: "Full Stack Developer",
  location: "Asia / Manila",
  photo: "/images/profile.jpg",
  /** Put the PDF in /public and set this to e.g. "/resume.pdf". */
  resumeHref: "",
  allProjectsHref: "",
  intro: [
    "Hey! I’m Vaughn (or just Von), a full-stack dev and designer who loves turning ideas into reality.",
    "I focus on building web applications that don’t just look good on a screen, but get put to real use every day. My goal is always the same: keep it simple, make it reliable, and create an experience people actually enjoy.",
  ],
  projectsIntro:
    "Here are some of the projects I’ve built, from personal ideas to academic and professional work.",
  contactIntro:
    "Feel free to reach out — I’m always open to new opportunities and conversations",
};

const email: SocialLink = { label: "Email", icon: "mail", href: "" }; // "mailto:..."
const github: SocialLink = { label: "GitHub", icon: "github", href: "" };
const linkedin: SocialLink = { label: "LinkedIn", icon: "linkedin", href: "" };
const facebook: SocialLink = { label: "Facebook", icon: "facebook", href: "" };
const instagram: SocialLink = { label: "Instagram", icon: "instagram", href: "" };
const tiktok: SocialLink = { label: "TikTok", icon: "tiktok", href: "" };

export const socialLinks = [github, linkedin, facebook, instagram, tiktok];
export const contactLinks = [email, github, linkedin, facebook, instagram];

export const experience: ExperienceEntry[] = [
  {
    organization: "Analog Devices",
    role: "Intern",
    period: "March - June 2026",
    details: [
      "Developed and deployed a full-stack internal Project Tracker system enabling engineering teams to efficiently manage project lifecycles, requests, and workflows.",
      "Gathered requirements directly from engineers and translated feedback into system enhancements.",
      "Refined an existing ticketing system by implementing enhancements and refinements based on feedback.",
    ],
  },
  {
    organization: "De La Salle University - Dasmarinas",
    role: "Student",
    period: "2022 - 2026",
    details: [
      "Bachelor of Science in Information Technology\nDean’s Lister | GPA 3.60 / 4.00",
    ],
  },
];

const lorem =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

export const projects: Project[] = [
  { title: "Project 1", description: lorem, href: "" },
  { title: "Project 2", description: lorem, href: "" },
  { title: "Project 3", description: lorem, href: "" },
  { title: "Project 4", description: lorem, href: "" },
];
