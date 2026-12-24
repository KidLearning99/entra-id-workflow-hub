import { ALL_WORKFLOWS } from '../data/allWorkflows.js';

// Scenarios that belong to a numbered series ("App lifecycle 3 of 9: ..."),
// gathered across every runbook and sorted by part number.
const partNumber = (title) => {
  const m = /(\d+)\s+of\s+(\d+)/.exec(title || '');
  return m ? Number(m[1]) : 999;
};

const BY_SERIES = (() => {
  const map = new Map();
  for (const wf of ALL_WORKFLOWS) {
    (wf.enterpriseScenarios || []).forEach((sc, index) => {
      if (!sc.series) return;
      if (!map.has(sc.series)) map.set(sc.series, []);
      map.get(sc.series).push({ sc, index, workflowId: wf.id, num: partNumber(sc.title) });
    });
  }
  for (const list of map.values()) list.sort((a, b) => a.num - b.num);
  return map;
})();

export const SERIES_NAMES = [...BY_SERIES.keys()];
export const seriesParts = (name) => BY_SERIES.get(name) || [];
export const shortPartTitle = (title) => {
  const t = (title || '').replace(/^.*?\d+\s+of\s+\d+:\s*/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
