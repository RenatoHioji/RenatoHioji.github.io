export type Language = 'en' | 'pt';

export type SkillCategory =
  | 'languages'
  | 'frameworks'
  | 'data'
  | 'cloud'
  | 'architecture';

export interface MetricItem {
  value: string;
  delta: string;
  label: string;
  detail: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  level: string;
  highlight?: boolean;
  summary: string;
  evidence: string[];
  relatedCaseId?: string;
}

export interface CaseStudyItem {
  id: string;
  tag: string;
  metricBadge: string;
  title: string;
  company: string;
  repoUrl?: string;
  challenge: string;
  pipeline: string[];
  actions: string[];
  outcomes: string[];
  reflection?: string;
  stack: string[];
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  period: string;
  badge: string;
}

export interface PortfolioContent {
  nav: {
    impact: string;
    skills: string;
    cases: string;
    experience: string;
    credentials: string;
    contact: string;
    downloadCv: string;
    cvPath: string;
  };
  hero: {
    availability: string;
    roleBadge: string;
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    metrics: MetricItem[];
  };
  skillsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAll: string;
    proofLabel: string;
    linkedCaseLabel: string;
    categories: { id: SkillCategory; label: string }[];
    skills: SkillItem[];
  };
  casesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    challengeLabel: string;
    architectureLabel: string;
    impactLabel: string;
    reflectionLabel: string;
    repoButton: string;
    cases: CaseStudyItem[];
  };
  experienceSection: {
    eyebrow: string;
    title: string;
    roles: ExperienceItem[];
  };
  credentialsSection: {
    eyebrow: string;
    title: string;
    education: {
      degree: string;
      institution: string;
      period: string;
    };
    certifications: CertificationItem[];
  };
  contactSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    copyEmail: string;
    copied: string;
  };
}
