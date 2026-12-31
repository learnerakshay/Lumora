import React, { useEffect, useState, type FormEvent } from 'react';
import { Check, SendHorizontal } from 'lucide-react';
import { ALL_SOURCE_IDS, PASSAGES, PRESETS, runSample, SOURCES, type LabResult, type Passage, type SourceId } from './evidenceDemo';

/** Other sections open the lab on a particular passage with this event. */
export const OPEN_EVIDENCE = 'mn:evidence';

const sourceOf = (passage: Passage) => SOURCES.find((source) => source.id === passage.sourceId)!;

function describe(result: LabResult) {
  switch (result.status) {
    case 'no-sources':
      return 'No sources selected.';
    case 'no-topic':
      return 'That question has no topic to check.';
    case 'insufficient':
      return 'Not supported by the selected sample sources. No citations.';
    case 'grounded':
      return `Supported, with ${result.citations.length} citation${result.citations.length === 1 ? '' : 's'}.`;
  }
}

export function EvidenceLab() {
  const [selected, setSelected] = useState<readonly SourceId[]>(ALL_SOURCE_IDS);
  const [draft, setDraft] = useState('');
  const [question, setQuestion] = useState<string>(PRESETS[0].question);
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const result = runSample(question, selected);
  const citations = result.status === 'grounded' ? result.citations : [];
  // A citation that is no longer part of the answer falls back to the first one.
  const active = citations.find((passage) => passage.id === picked) ?? citations[0];
  const preset = PRESETS.find((entry) => entry.question === question);
  const generalAnswer = preset && 'generalAnswer' in preset ? preset.generalAnswer : undefined;

  const show = (nextQuestion: string, nextSelected: readonly SourceId[]) => {
    setQuestion(nextQuestion);
    setSelected(nextSelected);
    setError('');
    setAnnouncement(describe(runSample(nextQuestion, nextSelected)));
  };

  useEffect(() => {
    const open = (event: Event) => {
      setPicked((event as CustomEvent<string>).detail);
      setDraft('');
      show(PRESETS[0].question, ALL_SOURCE_IDS);
    };
    window.addEventListener(OPEN_EVIDENCE, open);
    return () => window.removeEventListener(OPEN_EVIDENCE, open);
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const asked = draft.trim().replace(/\s+/g, ' ');
    if (!asked) {
      setError('Type a question first.');
      return;
    }
    show(asked, selected);
  };

  const toggle = (id: SourceId) =>
    show(question, selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id]);

  const reset = () => {
    setDraft('');
    setPicked(null);
    show(PRESETS[0].question, ALL_SOURCE_IDS);
  };

  const cite = (passage: Passage) => {
    setPicked(passage.id);
    setAnnouncement(`Showing ${sourceOf(passage).name}, ${passage.where}.`);
  };

  const steps = [
    { label: 'Retrieve', state: result.status === 'no-sources' ? 'idle' : 'done' },
    { label: 'Check evidence', state: result.status === 'grounded' ? 'done' : result.status === 'insufficient' ? 'missed' : 'idle' },
    { label: 'Show passages', state: result.status === 'grounded' ? 'done' : 'idle' },
  ];
  const topics = result.status === 'grounded' || result.status === 'insufficient' ? result.topics : [];

  return (
    <div className="mn-lab">
      <div className="mn-lab__shell">
        <div className="mn-lab__bar">
          <span>
            <img src="/brand/lumora-orbit-mark.svg" alt="" width={22} height={22} />
            Evidence lab
          </span>
          <span className="mn-lab__note">Interactive local demo · sample sources</span>
        </div>

        <div className="mn-lab__grid">
          <div className="mn-lab__sources">
            <h3>Workspace sources</h3>
            <div role="group" aria-label="Sample sources">
              {SOURCES.map((source) => {
                const on = selected.includes(source.id);
                return (
                  <button
                    key={source.id}
                    type="button"
                    aria-pressed={on}
                    data-cited={active?.sourceId === source.id || undefined}
                    style={{ '--accent': source.accent } as React.CSSProperties}
                    onClick={() => toggle(source.id)}
                  >
                    <span className="mn-lab__badge" aria-hidden="true">{source.badge}</span>
                    <span>
                      {source.name}
                      <small>{PASSAGES.find((passage) => passage.sourceId === source.id)!.where}</small>
                    </span>
                    <span className="mn-lab__tick" aria-hidden="true">{on && <Check size={12} strokeWidth={3} />}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mn-lab__main">
            <div className="mn-lab__prompt">
              <h3>Ask your Workspace</h3>
              <span>Try an example or write your own</span>
            </div>
            <div className="mn-lab__presets" role="group" aria-label="Example questions">
              {PRESETS.map((entry) => (
                <button
                  key={entry.label}
                  type="button"
                  aria-pressed={question === entry.question}
                  onClick={() => {
                    setDraft(entry.question);
                    setPicked(null);
                    show(entry.question, selected);
                  }}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <form className="mn-lab__form" onSubmit={submit} noValidate>
              <label htmlFor="mn-lab-question" className="sr-only">Ask a question about the sample sources</label>
              <input
                id="mn-lab-question"
                value={draft}
                maxLength={200}
                autoComplete="off"
                enterKeyHint="send"
                placeholder="Ask about these sources"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'mn-lab-error' : undefined}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError('');
                }}
              />
              <button type="submit" aria-label="Ask">
                <SendHorizontal size={18} aria-hidden="true" />
              </button>
            </form>
            {error && <p id="mn-lab-error" className="mn-lab__error" role="alert">{error}</p>}
            <ul className="mn-lab__steps">
              {steps.map((step) => (
                <li key={step.label} data-state={step.state}>
                  {step.label}
                  <span className="sr-only">{step.state === 'done' ? ', done' : step.state === 'missed' ? ', not met' : ', not reached'}</span>
                </li>
              ))}
            </ul>

            <p className="mn-lab__question">{question}</p>

            {result.status === 'grounded' && (
              <>
                <span className="mn-lab__verdict">Sample evidence found</span>
                <h4>{result.citations[0].heading}</h4>
                {result.citations.map((passage, index) => (
                  <div key={passage.id} className="mn-lab__claim" style={{ '--accent': sourceOf(passage).accent } as React.CSSProperties}>
                    <p>
                      {passage.claim}{' '}
                      <button
                        type="button"
                        aria-pressed={active?.id === passage.id}
                        aria-label={`Citation ${index + 1}: ${sourceOf(passage).name}, ${passage.where}`}
                        onClick={() => cite(passage)}
                      >
                        <span aria-hidden="true">{index + 1}</span>
                      </button>
                    </p>
                    {/* Narrow screens read the excerpt right here instead of in the side panel. */}
                    {active?.id === passage.id && (
                      <blockquote>
                        <span>{sourceOf(passage).name}, {passage.where}</span>
                        {passage.text}
                      </blockquote>
                    )}
                  </div>
                ))}
              </>
            )}

            {result.status === 'insufficient' && (
              <>
                <span className="mn-lab__verdict mn-lab__verdict--general">
                  {generalAnswer ? 'Sample general answer, no source evidence' : 'Not enough source evidence'}
                </span>
                <h4>{generalAnswer ?? 'These sample sources do not cover that.'}</h4>
                <p className="mn-lab__explain">
                  {generalAnswer
                    ? 'Written in advance for this sample, not generated. In a Workspace, a question your sources don’t cover gets a general-knowledge answer, labelled as general, with no citations.'
                    : 'In a Workspace, Lumora would answer from general knowledge and label it that way, with no citations. This sample does not generate answers.'}
                </p>
              </>
            )}

            {result.status === 'no-topic' && (
              <p className="mn-lab__explain">Name a topic, such as retrieval or citations. This sample checks the topic words in your question.</p>
            )}
            {result.status === 'no-sources' && <p className="mn-lab__explain">Select at least one source to ask about.</p>}

            {topics.length > 0 && (
              <ul className="mn-lab__topics" aria-label="Topics checked against the selected passages">
                {topics.map((topic) => (
                  <li key={topic.word} data-covered={topic.covered}>
                    {topic.word}
                    <span>{topic.covered ? 'covered' : 'missing'}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mn-lab__fine">Three authored passages, checked with Lumora’s topic-coverage rule. No model writes these answers.</p>
          </div>

          <div className="mn-lab__excerpt">
            <p>Source excerpt</p>
            {active ? (
              <div key={active.id} style={{ '--accent': sourceOf(active).accent } as React.CSSProperties}>
                <h4>{sourceOf(active).name}</h4>
                <span>{active.where}, original sample</span>
                <blockquote>{active.text}</blockquote>
              </div>
            ) : (
              <div>
                <h4>No supporting passage</h4>
                <span>Nothing is cited when the evidence falls short.</span>
              </div>
            )}
          </div>
        </div>

        <p className="sr-only" role="status">{announcement}</p>
      </div>
      <div className="mn-lab__foot">
        <span>Sample Workspace. No external AI call or uploads.</span>
        <button type="button" onClick={reset}>Reset demo</button>
      </div>
    </div>
  );
}
