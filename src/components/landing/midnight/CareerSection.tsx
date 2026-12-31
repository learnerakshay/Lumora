import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../AuthProvider';
import { CAREER_ROLES } from './careerSample';

const STAGES = ['Now', 'Next', 'Later'];

export function CareerSection() {
  const { isSignedIn } = useAuth();
  const [index, setIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const role = CAREER_ROLES[index];
  const total = role.skills.length;

  const choose = (next: number) => {
    setIndex(next);
    const chosen = CAREER_ROLES[next];
    setAnnouncement(`${chosen.title}: ${chosen.met} of ${chosen.skills.length} skills at the required level.`);
  };

  return (
    <section id="career-intelligence" className="mn-section mn-section--shaded mn-career" aria-labelledby="mn-career-title">
      <div className="mn-container mn-split">
        <div className="mn-reveal">
          <p className="mn-eyebrow">Career Intelligence</p>
          <h2 id="mn-career-title" className="mn-h2">
            Know where you stand. <br />
            <em className="mn-em">See what comes next.</em>
          </h2>
          <p className="mn-section-lead">
            Turn résumé evidence into role matching, specific skill gaps and a staged learning path. Give your next move
            a clear reason.
          </p>
          <Link to={isSignedIn ? '/skills' : '/sign-in?redirect=/skills'} className="mn-btn mn-btn--primary">Explore Career Intelligence</Link>
        </div>

        <div className="mn-fit mn-reveal">
          <div className="mn-fit__top">
            <h3>Role fit preview</h3>
            <span>Illustrative profile</span>
          </div>
          <div className="mn-fit__roles" role="group" aria-label="Example role">
            {CAREER_ROLES.map((entry, entryIndex) => (
              <button key={entry.roleId} type="button" aria-pressed={entryIndex === index} onClick={() => choose(entryIndex)}>
                {entry.title}
              </button>
            ))}
          </div>

          <div key={role.roleId} className="mn-fit__role">
            <div className="mn-fit__summary">
              <div>
                <h4>{role.title}</h4>
                <p>Example evidence from a sample résumé</p>
              </div>
              <p className="mn-fit__count">
                <strong>{role.met} of {total}</strong>
                at the required level
              </p>
            </div>
            <div className="mn-meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${role.met / total})` }} />
            </div>
            <ul className="mn-fit__skills">
              {role.skills.map((skill) => (
                <li key={skill.topic}>
                  <span>
                    {skill.label}
                    <small>{skill.note}</small>
                  </span>
                  <span data-met={skill.met}>
                    {skill.has}
                    {!skill.met && <small>{`${skill.gap!.toLowerCase()} gap, needs ${skill.needs}`}</small>}
                  </span>
                </li>
              ))}
            </ul>
            <ol className="mn-fit__path" aria-label="Suggested learning path">
              {role.path.map((step, stepIndex) => (
                <li key={step}>
                  <strong>{STAGES[stepIndex]}</strong>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <p className="sr-only" role="status">{announcement}</p>
        </div>
      </div>
    </section>
  );
}
