import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AppWindow, BookOpen, Captions, FileText, SquarePlay } from 'lucide-react';
import { useAuth } from '../components/AuthProvider';
import { Breadcrumbs, PublicLayout } from '../components/public/PublicLayout';

// Source colours and icons follow the landing page's source cards.
const SOURCES = [
  { label: 'PDF', Icon: FileText, accent: '#f4aa90' },
  { label: 'Web page', Icon: AppWindow, accent: '#79cfff' },
  { label: 'YouTube', Icon: SquarePlay, accent: '#79e5c7' },
  { label: 'VTT captions', Icon: Captions, accent: '#71e8df' },
  { label: 'Plain text', Icon: BookOpen, accent: '#b8a1ff' },
];

const CAREER_STEPS = [
  { title: 'Read the résumé', body: 'Upload it or paste its text. Skills are extracted together with the evidence for each.' },
  { title: 'Compare with target roles', body: 'Your profile is matched against roles with an explainable fit score.' },
  { title: 'Rank the gaps', body: 'Missing or weak skills are listed with their severity. You choose which to work on, up to six at a time.' },
  { title: 'Build the learning path', body: 'A staged plan says why each step matters, what to learn and how to prove it, with recommended resources.' },
  { title: 'Keep going in a Workspace', body: 'A plan can create an empty Learning Workspace that you fill with your own sources.' },
];

/** Draws a diagram's connectors once, when it comes into view. The boxes and their words are never hidden. */
function useDrawOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        list.classList.add('is-drawn');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, []);
  return ref;
}

export function AboutPage() {
  const { isSignedIn } = useAuth();
  const answerFlow = useDrawOnce<HTMLOListElement>();
  const careerFlow = useDrawOnce<HTMLOListElement>();

  return (
    <PublicLayout
      title="About Lumora — AI Knowledge Workspace"
      description="Lumora answers from your sources only when the evidence covers the question, and turns a résumé into an evidence-based learning path."
      path="/about"
    >
      <div className="lp-page">
        <Breadcrumbs trail={[{ label: 'About' }]} />

        <header className="lp-head">
          <h1 className="lp-h1">
            <span className="lp-thought">One Workspace.</span>{' '}
            <span className="lp-thought"><em className="mn-em">Two ways</em> to get sharper.</span>
          </h1>
          <p className="lp-lead">
            Lumora is an AI knowledge Workspace built around one rule: retrieval finds candidate evidence, but Lumora
            decides whether that evidence is enough before it answers. Bring in sources and ask cited questions, or bring
            in your résumé and see what a target role still asks of you.
          </p>
        </header>

        <section className="lp-chapter" aria-labelledby="about-knowledge">
          <div>
            <h2 id="about-knowledge" className="lp-h2">Knowledge Workspaces</h2>
            <p>
              A Workspace holds the sources for one topic and the conversation about them, and it belongs to your account
              only. Lumora splits each source into passages and indexes them, so a question can retrieve the parts that
              relate to it.
            </p>
            <p>
              Retrieving passages is not the same as having an answer. Before a reply is labelled grounded, the retrieved
              text has to cover what you asked. When it does not, you get a general answer that says so, with no citations.
            </p>
          </div>

          <ol ref={answerFlow} className="lp-flow" aria-label="How a question is answered">
            <li>
              <strong>You add sources</strong>
              <ul className="lp-sources" aria-label="Supported sources">
                {SOURCES.map(({ label, Icon, accent }) => (
                  <li key={label} style={{ '--accent': accent } as React.CSSProperties}>
                    <Icon size={15} aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </li>
            <li>
              <strong>You ask a question</strong>
              <p>Retrieval ranks the passages that look relevant.</p>
            </li>
            <li>
              <strong>Lumora checks the evidence</strong>
              <p>Do those passages cover the topics in the question?</p>
            </li>
            <li className="lp-branch">
              <div className="is-grounded">
                <strong>Yes: grounded answer</strong>
                <p>
                  Each claim points to its page, section or timestamp.
                  <span className="lp-cite" aria-hidden="true">1</span>
                </p>
              </div>
              <div className="is-general">
                <strong>No: general answer</strong>
                <p>Written from the model’s own knowledge, labelled, with no citations.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="lp-chapter lp-chapter--flip" aria-labelledby="about-career">
          <div>
            <h2 id="about-career" className="lp-h2">Career Intelligence</h2>
            <p>
              The second capability turns a résumé into a plan: where you are, what a target role expects, and the steps
              that close the distance.
            </p>
            <p>
              Every gap is tied to a role requirement and to the evidence, or lack of it, in your profile. It is a
              planning aid, not a prediction of hiring outcomes.
            </p>
            <Link to={isSignedIn ? '/skills' : '/sign-in?redirect=/skills'} className="mn-btn mn-btn--secondary">
              {isSignedIn ? 'Open Skill Intelligence' : 'Try Career Intelligence'}
            </Link>
          </div>

          <ol ref={careerFlow} className="lp-flow" aria-label="From résumé to learning path">
            {CAREER_STEPS.map((step) => (
              <li key={step.title}>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="lp-end">
          <h2 className="lp-h2">Start with something you’re already reading.</h2>
          <div className="lp-row">
            <Link to={isSignedIn ? '/workspaces' : '/sign-in'} className="mn-btn mn-btn--primary">Start your Workspace</Link>
            <Link to="/faq" className="mn-btn mn-btn--secondary">Read the FAQ</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
