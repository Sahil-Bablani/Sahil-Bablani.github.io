/**
 * THE ROAD SO FAR: central content config.
 *
 * Everything a visitor reads (in-game story cards and the HTML portfolio) lives here.
 *
 * Conventions:
 *  - Optional fields (dates, summary, highlights, résumé…) can simply be left out; the UI
 *    renders nothing for them (no empty labels or dashes).
 *  - Links with `href: null` are hidden entirely, so there are never dead buttons.
 *  - `TODO('...')` marks unfinished text while editing. It renders with a visible dashed
 *    style, and a test fails if any TODO is left in this file.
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
  /**
   * Optional in-game HUD beat, by chapter progress (0–1): `alert` flashes from `from`,
   * then the GPS shows `gps` from `recalc` until `to`.
   */
  detour?: { from: number; recalc: number; to: number; alert: string; gps: string };
}

export interface ExperienceItem {
  org: string;
  role: string;
  focus?: string;
  location?: string;
  dates?: string;
  summary?: string;
  highlights?: string[];
}

export interface ProjectItem {
  name: string;
  description: string;
  tech: string[];
  links: LinkItem[];
}

export interface EducationItem {
  school: string;
  location?: string;
  detail: string;
  dates?: string;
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
    /** Omit (or set href: null) to hide the résumé link. */
    resume?: LinkItem;
    github: LinkItem;
    linkedin: LinkItem;
    contact: { blurb: string; email: LinkItem; extra: LinkItem[] };
  };
}

export const content: SiteContent = {
  title: 'THE ROAD SO FAR',
  tagline: 'A developer portfolio you can drive.',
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
            "My parents started our family's story here, in their first apartment on Robson Street.",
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
      mood: 'Dark blue-green night along the lake, glass condos, the CN Tower on the skyline, light snow.',
      playable: true,
      milestones: {
        'next-chapter': {
          kicker: 'CHECKPOINT 02 · TORONTO',
          title: 'The Next Chapter',
          body: [
            'Next stop: Toronto, Ontario.',
            'Toronto is where most of my family calls home — my grandparents and extended family. I spent my earliest years here, until I was about six, before the road turned toward Long Island.',
          ],
        },
      },
      completion: {
        kicker: 'CHAPTER 2 COMPLETE',
        title: 'Toronto, ON · The Next Chapter',
        body: ['Along the lake, past the towers and the CN Tower, and on to the next chapter.'],
      },
    },
    {
      id: 'long-island',
      number: 3,
      location: 'Suffolk County, Long Island, NY',
      title: 'Education',
      mood: 'Warm, old-America golden hour: colonial towns, autumn maples, Stony Brook University, then the dunes out to the Montauk Lighthouse.',
      playable: true,
      milestones: {
        'stony-brook': {
          kicker: 'CHECKPOINT 03 · STONY BROOK',
          title: 'Stony Brook University',
          body: [
            'Not every road goes where you planned. Recalculating…',
            'I left Stony Brook, kept heading east, and later finished my B.S. in Computer Science at Western Governors University.',
          ],
        },
      },
      detour: { from: 0.34, recalc: 0.395, to: 0.5, alert: 'ACCESS DENIED', gps: 'RECALCULATING ROUTE' },
      completion: {
        kicker: 'CHAPTER 3 COMPLETE',
        title: 'Suffolk County, Long Island, NY · Education',
        body: ['Through Suffolk County, past Stony Brook, and all the way out east to the Montauk Lighthouse.'],
      },
    },
    {
      id: 'boise',
      number: 4,
      location: 'Boise, ID',
      title: 'Micron Internship',
      mood: 'Warm, wide-open inland West: downtown Boise, up Capitol Blvd, a left turn, and out under a big sky to Micron.',
      playable: true,
      milestones: {
        micron: {
          kicker: 'CHECKPOINT 04 · MICRON',
          title: 'Micron Internship',
          body: [
            'From downtown Boise up Capitol Blvd, then the left turn out to the Micron headquarters.',
            'Software Engineer intern, May – August 2023.',
          ],
        },
      },
      completion: {
        kicker: 'CHAPTER 4 COMPLETE',
        title: 'Boise, ID · Micron Internship',
        body: ['Downtown, up Capitol Blvd, the left turn, and out to Micron.'],
      },
    },
    {
      id: 'seattle',
      number: 5,
      location: 'Seattle / Bellevue / Redmond',
      title: 'High-Performance Computing',
      mood: 'Rainy Pacific Northwest night: the skyline, a floating bridge, Bellevue towers and evergreens, ending at Studio B in Redmond.',
      playable: true,
      milestones: {
        'studio-b': {
          kicker: 'CHECKPOINT 05 · REDMOND',
          title: 'Studio B',
          body: [
            'Seattle, across the water to Bellevue, and on to Redmond: the offices at Studio B.',
            "Software Engineer on Azure's GPU platform team, building AI-powered tools that keep a global GPU fleet healthy."
          ],
        },
      },
      completion: {
        kicker: 'THE ROAD SO FAR',
        title: 'Seattle / Bellevue / Redmond · High-Performance Computing',
        body: [
          "Vancouver, Toronto, Long Island, Boise, and now Studio B in Redmond. That's the road so far.",
        ],
      },
    },
  ],

  portfolio: {
    about: {
      headline: 'Software Engineer at Microsoft — High-Performance Computing, GPU Platform',
      paragraphs: [
        "I'm endlessly curious about what happens between a prompt and a response, and I spend my time learning how LLMs are trained, served and scaled.",
        "Right now I'm focused on large-scale distributed inference systems.",
      ],
    },
    experience: [
      {
        org: 'Microsoft',
        role: 'Software Engineer',
        focus: 'High-Performance Computing, GPU Platform',
        location: 'Seattle / Bellevue / Redmond',
        dates: 'Jan 2024 – Present',
        summary:
          "On Azure's GPU platform team, I build AI-powered tools that keep a global GPU fleet healthy, automating on-call, maintenance and platform upkeep so engineers can focus on what matters.",
      },
      {
        org: 'Micron',
        role: 'Software Engineer',
        focus: 'Internship',
        location: 'Boise, ID',
        dates: 'May 2023 – Aug 2023',
      },
    ],
    projects: [
      {
        name: 'THE ROAD SO FAR',
        description: 'This site: a retro pseudo-3D driving game built with React, TypeScript and Canvas 2D.',
        tech: ['TypeScript', 'React', 'Canvas 2D', 'Web Audio'],
        links: [{ label: 'Source', href: 'https://github.com/Sahil-Bablani/Sahil-Bablani.github.io' }],
      },
    ],
    education: [
      {
        school: 'Western Governors University',
        detail: 'B.S. Computer Science',
      },
      {
        school: 'Stony Brook University',
        location: 'Stony Brook, NY',
        detail: 'Computer Science coursework',
        dates: '2019 – 2021',
      },
    ],
    github: { label: 'github.com/Sahil-Bablani', href: 'https://github.com/Sahil-Bablani' },
    linkedin: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sahil-bablani/' },
    contact: {
      blurb: 'Always happy to talk about LLM inference, GPU infrastructure, or high-performance computing. Reach out anytime.',
      email: { label: 'sahil.bablani@hotmail.com', href: 'mailto:sahil.bablani@hotmail.com' },
      extra: [],
    },
  },
};

export const getChapter = (id: ChapterId): Chapter => {
  const chapter = content.chapters.find((c) => c.id === id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
};
