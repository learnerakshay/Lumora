// An illustrative résumé read against two roles from Lumora's own catalog. Requirements, evidence levels and gap
// severities follow the product's rules; only what the sample person has done is invented, and it says so.
import { EVIDENCE_LEVEL_RANK } from '../../../lib/skills/evidence';
import { ROLE_CATALOG } from '../../../lib/skills/roles';
import type { EvidenceLevel, GapSeverity } from '../../../lib/skills/types';

type Observed = EvidenceLevel | 'NONE';

const SAMPLES: { roleId: string; evidence: Record<string, [Observed, string]>; path: [string, string, string] }[] = [
  {
    roleId: 'frontend-react-engineer',
    evidence: {
      javascript: ['APPLIED', 'Form handling in a course project'],
      react: ['SHIPPED', 'Deployed portfolio app'],
      typescript: ['MENTIONED', 'Listed under skills only'],
      nextjs: ['NONE', 'Not in the sample résumé'],
    },
    path: ['Use TypeScript in a project you can show.', 'Build one feature with Next.js.', 'Practise frontend system design.'],
  },
  {
    roleId: 'fullstack-engineer',
    evidence: {
      react: ['SHIPPED', 'Deployed portfolio app'],
      nodejs: ['APPLIED', 'REST API for a class project'],
      postgresql: ['NONE', 'Not in the sample résumé'],
      'full-stack': ['MENTIONED', 'Named as a goal in the summary'],
      authentication: ['MENTIONED', 'Listed under skills only'],
    },
    path: ['Back your API with a real PostgreSQL database.', 'Ship one app end to end and put it online.', 'Add sign-in and roles to that app.'],
  },
];

const LEVELS: Record<Observed, string> = { NONE: 'Not found', MENTIONED: 'Mentioned', APPLIED: 'Applied', SHIPPED: 'Shipped' };

// Same scoring as lib/skills/gap-analysis.ts (careerSample.test.ts holds the two together).
function severity(weight: number, required: EvidenceLevel, observed: Observed): GapSeverity {
  const score = weight * (EVIDENCE_LEVEL_RANK[required] - (observed === 'NONE' ? 0 : EVIDENCE_LEVEL_RANK[observed]));
  return score >= 6 ? 'HIGH' : score >= 3 ? 'MEDIUM' : 'LOW';
}

export const CAREER_ROLES = SAMPLES.map(({ roleId, evidence, path }) => {
  const role = ROLE_CATALOG.find((entry) => entry.roleId === roleId)!;
  const skills = role.requirements.map(({ topic, label, weight, minEvidenceLevel }) => {
    const [observed, note] = evidence[topic];
    const met = observed !== 'NONE' && EVIDENCE_LEVEL_RANK[observed] >= EVIDENCE_LEVEL_RANK[minEvidenceLevel];
    return {
      topic,
      label,
      observed,
      note,
      met,
      has: LEVELS[observed],
      needs: LEVELS[minEvidenceLevel],
      gap: met ? null : severity(weight, minEvidenceLevel, observed),
    };
  });
  return { roleId, title: role.title, skills, met: skills.filter((skill) => skill.met).length, path };
});
