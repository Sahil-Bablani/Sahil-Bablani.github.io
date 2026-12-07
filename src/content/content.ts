/**
 * THE ROAD SO FAR: central content config.
 *
 * Everything a visitor reads (in-game story cards and the HTML portfolio) lives here.
 *
 * Placeholder conventions:
 *  - Text created with `TODO('...')` is a placeholder. It renders with a visible dashed
 *    "placeholder" style so it can never be mistaken for real content.
 *  - Links with `href: null` are placeholders. They render as disabled, clearly labelled
 *    items instead of dead buttons.
 *
 * Replace placeholders with real content and the UI picks it up automatically.
 */

export const PLACEHOLDER_PREFIX = 'TODO:';

/** Marks a string as placeholder content that the owner still needs to supply. */
export const TODO = (hint: string): string => `${PLACEHOLDER_PREFIX} ${hint}`;

export const isPlaceholder = (value: string | null | undefined): boolean =>
  value == null || value.trim() === '' || value.startsWith(PLACEHOLDER_PREFIX);

export interface LinkItem {
  label: string;
  /** null = not provided yet; rendered disabled and marked as a placeholder. */
  href: string | null;
}

export type ChapterId =
  | 'vancouver'
  | 'toronto'
  | 'long-island'
  | 'stony-brook'
  | 'boise'
  | 'seattle';

export interface StoryCard {
  kicker: string;
  title: string;
  body: string[];
  links?: LinkItem[];
}

export interface Chapter {
  id: ChapterId;
  number: number;
  location: string;
  title: string;
  /** Short mood/visual description, used on the route list. */
  mood: string;
  /** Whether this chapter is drivable in the current build. */
  playable: boolean;
  /** Story cards keyed by milestone id (see the stage data in src/game/stages). */
  milestones: Record<string, StoryCard>;
  completion: StoryCard;
}

export interface ExperienceItem {
  org: string;
  role: string;
  focus?: string;
  location: string;
  dates: string;
  summary: string;
  highlights: string[];
}

export interface ProjectItem {
  name: string;
  description: string;
  tech: string[];
  links: LinkItem[];
}

export interface EducationItem {
  school: string;
  location: string;
  detail: string;
  dates: string;
}

export interface SiteContent {
  title: string;
  tagline: string;
  ownerName: string;
  ending: string;
  chapters: Chapter[];
  portfolio: {
    about: { headline: string; paragraphs: string[] };
    experience: ExperienceItem[];
    projects: ProjectItem[];
    education: EducationItem[];
    resume: LinkItem;
    github: LinkItem;
    linkedin: LinkItem;
    contact: { blurb: string; email: LinkItem; extra: LinkItem[] };
  };
}

export const content: SiteContent = {
  title: 'THE ROAD SO FAR',
  tagline: 'A developer portfolio you can drive.',
  // Derived from the GitHub account name; confirm the preferred display name.
  ownerName: 'Sahil Bablani',
  ending: 'CURRENTLY LOADING... THE ROAD CONTINUES.',

  chapters: [
    {
      id: 'vancouver',
      number: 1,
      location: 'Vancouver, BC',
      title: 'Origins',
      mood: "Blue-purple dusk: BC Children's Hospital, a bridge into downtown, Robson Street, Stanley Park and the waterfront.",
      playable: true,
      milestones: {
        home: {
          kicker: 'CHECKPOINT 01 · ROBSON STREET',
          title: 'Home',
          body: [
            "The road started at BC Children's Hospital, crossed the bridge into downtown, and found home here on Robson Street, with family.",
            TODO('Optional: a sentence about family or growing up on Robson Street.'),
          ],
        },
      },
      completion: {
        kicker: 'CHAPTER 1 COMPLETE',
        title: 'Vancouver, BC · Origins',
        body: [
          "From BC Children's Hospital, over the bridge, home on Robson Street, through Stanley Park past the Brockton Point totem poles, and out to the water.",
        ],
      },
    },
    {
      id: 'toronto',
      number: 2,
      location: 'Toronto, ON',
      title: 'The Next Chapter',
      mood: 'CN Tower silhouette, dense city, purple and pink neon night.',
      playable: false,
      milestones: {},
      completion: { kicker: 'CHAPTER 2', title: 'Toronto, ON · The Next Chapter', body: [TODO('Toronto story.')] },
    },
    {
      id: 'long-island',
      number: 3,
      location: 'Suffolk County, Long Island, NY',
      title: 'Education',
      mood: 'Suburban roads, autumn foliage, daytime.',
      playable: false,
      milestones: {},
      completion: { kicker: 'CHAPTER 3', title: 'Suffolk County, Long Island, NY · Education', body: [TODO('Education story.')] },
    },
    {
      id: 'stony-brook',
      number: 4,
      location: 'Stony Brook University',
      title: 'The Detour',
      mood: 'Rain, glitch effects, “RECALCULATING ROUTE”.',
      playable: false,
      milestones: {},
      completion: {
        kicker: 'CHAPTER 4',
        title: 'Stony Brook University · The Detour',
        body: [TODO('Wording for this chapter is still undecided; keep it neutral until confirmed.')],
      },
    },
    {
      id: 'boise',
      number: 5,
      location: 'Boise, ID',
      title: 'Micron Internship',
      mood: 'Mountains and high desert, semiconductor fab, circuit motifs.',
      playable: false,
      milestones: {},
      completion: { kicker: 'CHAPTER 5', title: 'Boise, ID · Micron Internship', body: [TODO('Micron internship story.')] },
    },
    {
      id: 'seattle',
      number: 6,
      location: 'Seattle / Bellevue / Redmond',
      title: 'HPC at Microsoft',
      mood: 'Rainy freeways, skyline, server and HPC visuals.',
      playable: false,
      milestones: {},
      completion: { kicker: 'CHAPTER 6', title: 'Seattle / Bellevue / Redmond · HPC at Microsoft', body: [TODO('Microsoft HPC story.')] },
    },
  ],

  portfolio: {
    about: {
      headline: TODO('One-line introduction (e.g. what you build and care about).'),
      paragraphs: [
        TODO('A short bio paragraph.'),
        TODO('What you are focused on right now / what you are looking for.'),
      ],
    },
    experience: [
      {
        org: 'Microsoft',
        role: TODO('Role title'),
        focus: 'HPC',
        location: 'Seattle / Bellevue / Redmond',
        dates: TODO('Start – End'),
        summary: TODO('One-sentence summary of the HPC work.'),
        highlights: [TODO('Highlight or impact'), TODO('Highlight or impact')],
      },
      {
        org: 'Micron',
        role: TODO('Internship role title'),
        focus: 'Internship',
        location: 'Boise, ID',
        dates: TODO('Start – End'),
        summary: TODO('One-sentence summary of the internship.'),
        highlights: [TODO('Highlight or impact')],
      },
    ],
    projects: [
      {
        name: TODO('Project name'),
        description: TODO('What it does and why it matters.'),
        tech: [],
        links: [
          { label: 'Source', href: null },
          { label: 'Demo', href: null },
        ],
      },
      {
        name: TODO('Project name'),
        description: TODO('What it does and why it matters.'),
        tech: [],
        links: [{ label: 'Source', href: null }],
      },
      {
        name: 'THE ROAD SO FAR',
        description: 'This site: a retro pseudo-3D driving game built with React, TypeScript and Canvas 2D.',
        tech: ['TypeScript', 'React', 'Canvas 2D', 'Web Audio'],
        links: [{ label: 'Source', href: 'https://github.com/Sahil-Bablani/personal-website' }],
      },
    ],
    education: [
      {
        school: TODO('School / program name'),
        location: 'Suffolk County, Long Island, NY',
        detail: TODO('Degree, focus, or notable coursework.'),
        dates: TODO('Years'),
      },
    ],
    resume: { label: 'Résumé (PDF)', href: null },
    github: { label: 'github.com/Sahil-Bablani', href: 'https://github.com/Sahil-Bablani' },
    linkedin: { label: 'LinkedIn', href: null },
    contact: {
      blurb: TODO('A sentence inviting people to reach out (and about what).'),
      email: { label: 'Email', href: null },
      extra: [],
    },
  },
};

export const getChapter = (id: ChapterId): Chapter => {
  const chapter = content.chapters.find((c) => c.id === id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
};
