// Theory & Concepts (Tab 1) and Enterprise Scenarios (Tab 3) content, keyed by runbook id.
// Each module exports a plain object: { 'IDP-01': { theory: {...}, enterpriseScenarios: [...] }, ... }
// See README.md ("Theory & Enterprise Scenario Schema") for the field reference.
import { THEORY_CONDITIONAL_ACCESS } from './theoryConditionalAccess.js';
import { THEORY_RISKY_USERS } from './theoryRiskyUsers.js';
import { THEORY_RISKY_USERS_CORE } from './theoryRiskyUsersCore.js';
import { THEORY_EXTERNAL } from './theoryExternal.js';
import { THEORY_APPS } from './theoryApps.js';
import { THEORY_GROUPS_DEVICES } from './theoryGroupsDevices.js';
import { THEORY_PIM_AUDIT_SCORE } from './theoryPimAuditScore.js';
import { THEORY_AUTH_HYBRID } from './theoryAuthHybrid.js';
import { THEORY_GOVERNANCE } from './theoryGovernance.js';

export const THEORY_BY_WORKFLOW = {
  ...THEORY_CONDITIONAL_ACCESS,
  ...THEORY_RISKY_USERS,
  ...THEORY_RISKY_USERS_CORE,
  ...THEORY_EXTERNAL,
  ...THEORY_APPS,
  ...THEORY_GROUPS_DEVICES,
  ...THEORY_PIM_AUDIT_SCORE,
  ...THEORY_AUTH_HYBRID,
  ...THEORY_GOVERNANCE,
};
