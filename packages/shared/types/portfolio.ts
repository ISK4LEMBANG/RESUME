/* Types for portfolio.json */

export interface Site {
  title: string;
  accent: string;
  brand: string;
  logo: string;
  footer: string;
}

export interface ProfileLink {
  label: string;
  url: string;
  icon: string;
}

export interface Profile {
  name: string;
  role: string;
  summary: string;
  status?: string;
  links: ProfileLink[];
}

export interface TopologyNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface TopologyLink {
  from: string;
  to: string;
  hot?: boolean;
}

export interface TopologyData {
  nodes: TopologyNode[];
  links: TopologyLink[];
}

export interface Stat {
  label: string;
  value: string | number;
  icon: string;
}

export interface SectionHeader {
  title: string;
  icon: string;
}

export interface SkillItem {
  title: string;
  icon: string;
  tags?: string[];
}

export interface ProjectItem {
  title: string;
  icon: string;
  description: string;
  tags?: string[];
  link?: string;
  linkLabel?: string;
}

// Used by both "education" and "experience"
export interface TimelineItem {
  role: string;
  company: string;
  period: string;
  points?: string[];
}

export interface CertificationItem {
  name: string;
  image?: string;
  icon: string;
  issuer: string;
  year: string | number;
}

export interface Contact extends SectionHeader {
  text: string;
  url: string;
  button: string;
  buttonIcon: string;
  extraLinks?: ProfileLink[];
}

export interface PortfolioData {
  site: Site;
  profile: Profile;
  topology?: TopologyData;
  stats?: Stat[];
  skills: SectionHeader & { items: SkillItem[] };
  projects: SectionHeader & { items: ProjectItem[] };
  education: SectionHeader & { items: TimelineItem[] };
  certifications: SectionHeader & { items: CertificationItem[] };
  experience: SectionHeader & { items: TimelineItem[] };
  contact: Contact;
}

export type SectionKey =
  | 'skills'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'experience'
  | 'contact';