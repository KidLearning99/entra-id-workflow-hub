import { CA_LATEST_SCENARIOS } from './caScenarios.js';
import { SAML_LATEST_SCENARIOS } from './samlScenarios.js';
import { ENTRA_LATEST_SCENARIOS } from './entraScenarios.js';
import { DESK_LATEST_SCENARIOS } from './deskScenarios.js';
import { APP_LIFECYCLE_SCENARIOS } from './appLifecycleScenarios.js';

export const SCENARIO_LEVELS = [
  { id: 'simple', label: 'Simple', blurb: 'Everyday tasks a new admin can do safely' },
  { id: 'intermediate', label: 'Intermediate', blurb: 'Needs some planning or testing first' },
  { id: 'advanced', label: 'Advanced', blurb: 'High impact, plan and test carefully' },
];

function merge(...maps) {
  const out = {};
  for (const m of maps) for (const [id, list] of Object.entries(m)) out[id] = [...(out[id] || []), ...list];
  return out;
}

export const LATEST_SCENARIOS_BY_WORKFLOW = merge(CA_LATEST_SCENARIOS, SAML_LATEST_SCENARIOS, ENTRA_LATEST_SCENARIOS, DESK_LATEST_SCENARIOS, APP_LIFECYCLE_SCENARIOS);
