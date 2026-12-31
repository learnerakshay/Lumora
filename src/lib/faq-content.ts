// The one set of FAQ answers. /faq shows all of them; the landing page previews the ones marked `preview`.
import { foldText } from './fold-text';
import { PLAN_ACCESS_DAYS_DEFAULT } from './payments/config';
import { USAGE_WINDOW_HOURS } from './payments/pricing-presentation';

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  link?: { to: string; label: string };
  preview?: boolean;
  /** Other words people search for that the answer itself does not use. */
  keywords?: string;
}

export interface FaqGroup {
  id: string;
  title: string;
  entries: FaqEntry[];
}

export const FAQ_GROUPS: readonly FaqGroup[] = [
  {
    id: 'workspaces',
    title: 'Workspaces and sources',
    entries: [
      {
        id: 'what-is-a-workspace',
        question: 'What is a Workspace?',
        answer:
          'A Workspace is where you collect sources on a topic and chat about them. Each Workspace, and everything inside it, is private to your account.',
      },
      {
        id: 'source-types',
        question: 'What can I add to a Workspace?',
        answer: 'PDFs, websites, YouTube videos, VTT or transcript files, and plain text or Markdown notes.',
        preview: true,
      },
    ],
  },
  {
    id: 'chat',
    title: 'General and grounded answers',
    entries: [
      {
        id: 'general-and-grounded',
        question: 'What makes a grounded answer different?',
        answer:
          'A grounded answer is built from evidence retrieved from your Workspace sources and cites where each claim came from. A general answer comes from the model’s own knowledge and carries no citations. Both are labelled.',
        preview: true,
      },
      {
        id: 'why-general',
        question: 'Why did my question get a general answer even though I have sources?',
        answer:
          'Retrieval finds candidate passages, but Lumora only answers as grounded when what it found actually covers what you asked. If your sources don’t cover the topic, you get a general answer that says so instead of a confident-sounding guess.',
      },
      {
        id: 'citations',
        question: 'What do citations point to?',
        answer:
          'A page number for PDFs, a section for websites, or a timestamp for YouTube and VTT sources: the specific passage the answer was built from.',
      },
      {
        id: 'demo',
        question: 'Is the evidence demo on the home page live?',
        answer:
          'No. It runs in your browser on three authored sample passages and applies Lumora’s topic-coverage check to them. No model writes those answers. Start a Workspace to ask about your own sources.',
        link: { to: '/#grounding', label: 'Open the demo' },
        preview: true,
      },
    ],
  },
  {
    id: 'career-intelligence',
    title: 'Career Intelligence',
    entries: [
      {
        id: 'resume-flow',
        question: 'What does Career Intelligence do with my résumé?',
        answer:
          'You upload a résumé or paste its text. Lumora extracts your skills with the evidence for each, matches you against a handful of target roles, and produces a gap analysis in which every gap is tied to a specific role requirement.',
        link: { to: '/privacy#career-data', label: 'How résumé data is handled' },
      },
      {
        id: 'learning-path',
        question: 'How do I get a learning path?',
        answer:
          'From your gap analysis, select the gaps you want to close, up to six at a time. Lumora builds a staged plan (why each step matters, what to learn and how to prove it) with a career readiness report.',
      },
      {
        id: 'learning-workspace',
        question: 'Can I turn a learning path into a Workspace?',
        answer: 'Yes. A learning plan can create a dedicated, empty Learning Workspace that you fill with your own sources as you work through it.',
      },
    ],
  },
  {
    id: 'plans',
    title: 'Plans and payments',
    entries: [
      {
        id: 'free-plan',
        question: 'Can I explore Lumora without paying?',
        answer: `Yes. Every capability is available on the Free plan, within usage limits that free up again over a rolling ${USAGE_WINDOW_HOURS}-hour window.`,
        link: { to: '/pricing', label: 'Compare the limits' },
        preview: true,
      },
      {
        id: 'pricing',
        question: 'How does paid pricing work?',
        answer: `CORE and MAX are one-time purchases that give ${PLAN_ACCESS_DAYS_DEFAULT} days of access. They are not subscriptions: nothing renews by itself and no card is kept for later charges.`,
        link: { to: '/pricing', label: 'See prices and limits' },
      },
      {
        id: 'renew-early',
        question: 'If I renew early, do I lose my remaining days?',
        answer: `No. Renewing the same plan before it expires adds ${PLAN_ACCESS_DAYS_DEFAULT} days on top of the time you have left.`,
      },
      {
        id: 'upgrade',
        question: 'What happens if I upgrade from CORE to MAX?',
        // access.ts: the two plans keep their own end dates and run side by side; CORE days are not paused.
        answer: `MAX starts immediately, for ${PLAN_ACCESS_DAYS_DEFAULT} days. Your CORE access keeps its own end date and is not paused: if it runs past your MAX access, CORE takes over again until it ends.`,
      },
      {
        id: 'expiry',
        question: 'What happens when my access expires?',
        answer:
          'You drop back to Free limits, or to a lower plan you still have unexpired access to. Nothing is deleted; only the higher usage capacity ends until you renew.',
      },
      {
        id: 'refunds',
        question: 'Can I get a refund?',
        answer: 'Refund questions are reviewed case by case rather than under a fixed automatic policy. There is nothing to cancel: access simply ends unless you renew.',
        link: { to: '/terms#refunds', label: 'Read Refunds and Cancellation' },
        keywords: 'cancellation money back charged',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    entries: [
      {
        id: 'private',
        question: 'Is my Workspace content private?',
        answer:
          'Every Workspace, source and chat is scoped to your account and isolated from other users. The Privacy Policy lists what is processed and which providers are involved.',
        link: { to: '/privacy', label: 'Read the Privacy Policy' },
      },
    ],
  },
];

export const FAQ_PREVIEW = FAQ_GROUPS.flatMap((group) => group.entries).filter((entry) => entry.preview);

// "refunds" finds "refund": a trailing s is dropped, which only ever widens a substring match.
const searchWord = (word: string) => (word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word);

/** Keeps the groups and entries whose question, answer or keywords contain every word of the query. */
export function filterFaq(query: string): FaqGroup[] {
  const words = foldText(query).split(/\s+/).filter(Boolean).map(searchWord);
  if (!words.length) return [...FAQ_GROUPS];
  return FAQ_GROUPS.map((group) => ({
    ...group,
    entries: group.entries.filter((entry) => {
      const text = foldText(`${group.title} ${entry.question} ${entry.answer} ${entry.keywords ?? ''}`);
      return words.every((word) => text.includes(word));
    }),
  })).filter((group) => group.entries.length > 0);
}
