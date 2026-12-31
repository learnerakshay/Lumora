// The sample Workspace behind the Evidence Lab: three authored passages and no model. Whether they cover a
// question is decided by the same topic-coverage gate Lumora runs on retrieved passages.
import { assessWorkspaceEvidenceSufficiency, distinctiveTopicQueries } from '../../../lib/chat/grounding-router';

export const SOURCES = [
  { id: 'research', name: 'Research.pdf', badge: 'P', accent: '#f4aa90' },
  { id: 'guide', name: 'Retrieval guide', badge: 'W', accent: '#79cfff' },
  { id: 'notes', name: 'Learning notes', badge: 'N', accent: '#b8a1ff' },
] as const;

export type SourceId = (typeof SOURCES)[number]['id'];
export const ALL_SOURCE_IDS: readonly SourceId[] = SOURCES.map((source) => source.id);

export interface Passage {
  id: string;
  sourceId: SourceId;
  where: string;
  heading: string;
  /** What the sample answer says, on the strength of this passage. */
  claim: string;
  text: string;
}

export const PASSAGES: readonly Passage[] = [
  {
    id: 'research-p3',
    sourceId: 'research',
    where: 'Page 3',
    heading: 'Retrieve first. Verify second.',
    claim: 'Retrieval ranks candidate passages, then a separate check decides whether they cover your question.',
    text: 'Retrieval supports an answer by ranking candidate passages from your sources. A separate check then decides whether those passages cover the topics in the question. If they do not, the answer is not labelled grounded.',
  },
  {
    id: 'guide-s2',
    sourceId: 'guide',
    where: 'Section 2',
    heading: 'Check the evidence behind a citation.',
    claim: 'A citation is attached only when it points at a passage that was actually retrieved.',
    text: 'Citations support an answer only when retrieval returned the passage. Each one is checked against a real source and its page, section or timestamp before it is shown.',
  },
  {
    id: 'notes-n1',
    sourceId: 'notes',
    where: 'Note 1',
    heading: 'Split first, then retrieve.',
    claim: 'Long material is split into passages first, so only the relevant parts are pulled in.',
    text: 'Long documents are split into smaller passages before indexing, so a question can retrieve only the parts that relate to it instead of the whole file.',
  },
];

export const PRESETS = [
  { label: 'How does retrieval work?', question: 'How does retrieval support an answer?' },
  { label: 'How are citations checked?', question: 'How are citations checked?' },
  { label: 'Ask beyond sources', question: 'What is the capital of France?', generalAnswer: 'Paris.' },
] as const;

export interface Topic {
  word: string;
  covered: boolean;
}

export type LabResult =
  | { status: 'no-sources' }
  | { status: 'no-topic' }
  | { status: 'insufficient'; topics: Topic[] }
  | { status: 'grounded'; topics: Topic[]; citations: Passage[] };

const covers = (topic: string, passages: readonly Passage[]) =>
  assessWorkspaceEvidenceSufficiency(
    topic,
    passages.map((passage) => ({
      content: passage.text,
      sourceTitle: SOURCES.find((source) => source.id === passage.sourceId)!.name,
    })),
  ).sufficient;

export function runSample(question: string, selected: readonly SourceId[]): LabResult {
  const passages = PASSAGES.filter((passage) => selected.includes(passage.sourceId));
  if (passages.length === 0) return { status: 'no-sources' };

  // The product would lean on semantic retrieval for a question with no topic words. This sample has none.
  const queries = distinctiveTopicQueries(question);
  if (queries.length === 0) return { status: 'no-topic' };

  const topics = queries.map((word) => ({ word, covered: covers(word, passages) }));
  if (topics.some((topic) => !topic.covered)) return { status: 'insufficient', topics };

  // Cite only passages that pass the gate on their own for at least one of the topics.
  const citations = passages.filter((passage) => queries.some((word) => covers(word, [passage]))).slice(0, 2);
  return { status: 'grounded', topics, citations };
}
