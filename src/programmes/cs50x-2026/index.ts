import { bundledCourseSeed } from '@/seed';

import {
  validateProgrammeDefinition,
  type ProgrammeDefinition,
} from '../definition';
import { cs50AchievementCatalogue } from './achievements';
import { cs50ExternalResources } from './externalResources';
import {
  cs50CatalogueRules,
  cs50SubmissionWorkflow,
  cs50XpPolicy,
} from './policy';
import { cs50StudyGuides } from './studyGuides';
import { cs50Microlearning } from './microlearning';
import { cs50Terminology } from './terminology';

/**
 * The CS50x definition. Its definition key equals its catalogue identity
 * `cs50x-2026` for compatibility through C5 (C0 contract §2); that key is not
 * a persisted programme ownership identity. The catalogue is the existing
 * bundled seed, referenced in place. Validated at module load; an invalid
 * definition fails closed.
 */
export const cs50x2026Definition: ProgrammeDefinition =
  validateProgrammeDefinition({
    definitionKey: bundledCourseSeed.courseId,
    catalogueId: bundledCourseSeed.courseId,
    programmeId: 'cs50x',
    title: bundledCourseSeed.title,
    catalogue: bundledCourseSeed,
    policy: {
      catalogueRules: cs50CatalogueRules,
      xp: cs50XpPolicy,
      workflow: cs50SubmissionWorkflow,
      achievements: cs50AchievementCatalogue,
    },
    content: {
      language: 'en',
      externalResources: cs50ExternalResources,
      studyGuides: cs50StudyGuides,
      terminology: cs50Terminology,
      microlearning: cs50Microlearning,
    },
  });
