export interface SiteConfig {
  name: string
  title: string
  tagline: string
  description?: string
  bio: string
  email: string
  emailZoho?: string
  location: string
  availability: 'available' | 'busy' | 'open-to-offers'
  avatar?: string
  resume?: string
  github?: string
  linkedin?: string
  twitter?: string
  website?: string
  heroHeading?: string
  aboutManifesto?: string
}

export interface Certification {
  id: string
  name: string
  issuer: string
  issued?: string
  expires?: string
  credentialId?: string
  url?: string
}

export interface Project {
  kind?: 'project' | 'research'
  id: string
  title: string
  description: string
  tech?: string[]
  technologies?: string[]
  images: string[]
  /** Close-up used on cards and in the project list. */
  cardImage?: string
  /** The same app at phone size, shown on narrow screens so its words stay readable. */
  phoneImage?: string
  icon?: string
  links: {
    live?: string
    github?: string
    demo?: string
  }
  featured: boolean
  category: 'web' | 'mobile' | '3d' | 'ai' | 'fullstack' | 'iot' | 'testing' | 'other' | 'tools'
  tags?: string[]
  date?: string
  status?: 'completed' | 'in-progress' | 'planned'
  /** Short plain label for the project list, such as Released or Prototype. */
  stage?: string
  problem?: string
  responsibility?: string
  evidence?: string
  nextSteps?: string
  mediaCaption?: string
  /** Extra screens shown lower on the project page. */
  moreScreens?: { src: string; caption: string }[]
  mediaType?: 'concept' | 'prototype' | 'screenshot'
  sourceReviewedAt?: string
  /** A small results table, used by the research entry. */
  results?: { caption: string; columns: string[]; rows: string[][] }
}

export interface Skill {
  id: string
  name: string
  category: 'frontend' | 'backend' | 'tools' | 'soft-skills' | 'design' | 'testing' | 'devops'
  proficiency: number
  icon?: string
  color?: string
  description?: string
  yearsOfExperience?: number
  /** Where the skill is actually used. Topics still being studied belong in extras.learning, not here. */
  usage?: 'work' | 'projects'
  /** The jobs or projects that show it, in a few words. */
  usedIn?: string
}

export interface LearningStage {
  period: string
  title: string
  topics: string[]
  outcome: string
}

export interface Experience {
  id: string
  role: string
  company: string
  /** Company or product site. Makes the company name a link. */
  url?: string
  /** Used while `url` is down. */
  fallbackUrl?: string
  period: {
    start: string
    end?: string
    present?: boolean
  }
  description: string | string[]
  achievements?: string[]
  technologies: string[]
  location?: string
  type?: 'full-time' | 'part-time' | 'freelance' | 'internship' | 'contract'
}

export interface Education {
  id: string
  institution: string
  degree: string
  field: string
  period: {
    start: string
    end?: string
    present?: boolean
  }
  grade?: string
  location?: string
  achievements?: string[]
}

export interface SocialLink {
  id?: string
  platform: string
  url: string
  icon: string
  color?: string
  username?: string
}

export interface BlogPost {
  id: string
  title: string
  date: string
  readTime: string
  category: string
  excerpt: string
  content: string
  slug?: string
  coverImage?: string
  featured?: boolean
  tags?: string[]
  /** Drafts are hidden from the public blog, RSS feed and sitemap. */
  status?: 'draft' | 'published'
  /** ISO date of the last meaningful edit, shown on the article. */
  updated?: string
}

export interface Microblog {
  id: string
  text: string
  date: string
}
