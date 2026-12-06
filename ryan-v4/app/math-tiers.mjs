// Training bands preserve the original publisher/source labels verbatim in the bank.
export const mathTiers = Object.freeze([
  { id: 'core', label: '方法打底' },
  { id: 'applied', label: '标准应用' },
  { id: 'stretch', label: '综合突破' },
]);

const bySourceLabel = new Map([
  ['基础', 'core'], ['1', 'core'],
  ['中', 'applied'], ['中等', 'applied'], ['进阶', 'applied'], ['强化', 'applied'],
  ['2', 'applied'], ['3', 'applied'],
  ['较难', 'stretch'], ['综合', 'stretch'], ['拓展', 'stretch'], ['挑战', 'stretch'], ['4', 'stretch'],
]);

// The 60 unlabeled, candidate Huáli records from this booklet were assigned from
// their linked solution summaries, not from the exam year or question number.
// These are estimated training bands, not original exam difficulty labels.
const edition = 'HUALI:87ddb83d9abb:q';
const booklet = new Map([
  ['core', [5, 12, 20, 26, 28, 44, 48, 59, 61]],
  ['applied', [1, 2, 6, 8, 9, 10, 14, 16, 17, 21, 22, 24, 25, 29, 30, 32, 33, 34, 36, 37, 39, 41, 46, 47, 53, 58, 60, 62, 64, 65, 66, 67, 69]],
  ['stretch', [13, 15, 19, 31, 35, 38, 43, 45, 49, 50, 51, 54, 55, 56, 57, 63, 68, 71]],
].flatMap(([tier, ids]) => ids.map(id => [edition + String(id).padStart(3, '0'), tier])));

export function mathTier(row) {
  if (row.difficulty_basis === 'source_label') {
    const tier = bySourceLabel.get(String(row.difficulty).trim());
    if (tier) return { tier, basis: 'source_label' };
  }
  const tier = booklet.get(row.id);
  return { tier: tier || null, basis: tier ? 'solution_estimate' : 'unreviewed' };
}


// Select the same stable representative of duplicate-source records in every view.
export function distinctMathTasks(rows) {
  const tasks = new Map();
  for (const row of rows) {
    const key = row.mathTaskId || row.id;
    if (!tasks.has(key) || row.id === key) tasks.set(key, row);
  }
  return [...tasks.values()];
}
