import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeSkillGaps } from '../../../lib/skills/gap-analysis';
import { selectTargetRoles } from '../../../lib/skills/role-matching';
import type { ExtractedProfile, NormalizedSkill } from '../../../lib/skills/types';
import { CAREER_ROLES } from './careerSample';

test('the illustrative gaps and severities are the ones the product would report', () => {
  for (const role of CAREER_ROLES) {
    const skills = role.skills
      .filter((skill) => skill.observed !== 'NONE')
      .map((skill) => ({ skillId: skill.topic, label: skill.label, topic: skill.topic, evidenceLevel: skill.observed, evidenceRefs: [] })) as unknown as NormalizedSkill[];
    const target = selectTargetRoles(skills).find((entry) => entry.roleId === role.roleId);
    assert.ok(target, `${role.roleId} is a role the product would match for this sample`);

    const profile = { projects: [], experience: [], education: [], certifications: [], skills: [] } as unknown as ExtractedProfile;
    const reported = analyzeSkillGaps(profile, skills, [target])
      .gaps.filter((gap) => gap.category === 'technical-gap')
      .map((gap) => `${gap.topic}:${gap.severity}`)
      .sort();
    const shown = role.skills
      .filter((skill) => !skill.met)
      .map((skill) => `${skill.topic}:${skill.gap}`)
      .sort();
    assert.deepEqual(shown, reported);
  }
});

test('the count is a count of requirements met, never a percentage', () => {
  assert.deepEqual(CAREER_ROLES.map((role) => `${role.met} of ${role.skills.length}`), ['2 of 4', '2 of 5']);
});
