// Owner selected these eight original-paper items to omit from the release UI.
// Keep the source files and stable numbering so existing archives remain recoverable.
const excludedOriginals = new Set([
  'exam-2016-1-19', 'exam-2017-1-19', 'exam-2017-3-19', 'exam-2020-3-17',
  'exam-2021-1-20', 'exam-2021-3-20', 'exam-2025-2-6', 'exam-2026-2-4',
]);

export function visibleLegacyQuestions(questions) {
  return questions.filter(q => !excludedOriginals.has(q.id));
}

export function visibleLegacyPaperIndex(index) {
  return index.map(paper => {
    if (Array.isArray(paper.questions)) {
      const questions = visibleLegacyQuestions(paper.questions);
      return {...paper,questions,count:questions.length};
    }
    const count = [...excludedOriginals].filter(id => id.startsWith('exam-'+paper.id+'-')).length;
    return {...paper,count:Math.max(0,paper.count-count)};
  }).filter(paper => paper.count > 0);
}

// Only reviewed decisions bundled in the same verified bank may enable grading.
// A missing, malformed, stale, or conflicting review leaves the original browsable.
export function legacyAuditRows(document, bankHash) {
  if (!bankHash || document?.version !== 1 || document.bankHash !== bankHash ||
      !Array.isArray(document.rows)) return new Map();
  const rows = new Map();
  const seen = new Set();
  for (const row of document.rows) {
    if (typeof row?.id !== 'string' || !/^exam-\d{4}-[123]-\d+$/.test(row.id)) continue;
    if (seen.has(row.id)) {
      rows.delete(row.id);
      continue;
    }
    seen.add(row.id);
    if (row.scope !== 'in_scope' || row.sourceVerified !== true || row.verdict !== 'accepted' ||
        row.quality !== 'verified' || row.independentReviews !== 2 ||
        !/^huali\.math\.c\d{2}\.s\d{2}\.t\d{2}(\.n\d{2})?$/.test(row.topicId) ||
        !['core','applied','stretch'].includes(row.tier)) continue;
    rows.set(row.id, row);
  }
  return rows;
}

export function legacyPracticePolicy(question, audited) {
  const decision = audited.get(question.id);
  if (!decision) return {practice:false, key:null, label:question.inside ? '待验收 · 只读' : '原卷归档'};
  if (!question.answer) return {practice:false, key:null, label:'缺参考答案 · 只读'};
  const key = typeof decision.key === 'string' && decision.key === question.key &&
    typeof question.answer === 'string' && decision.key === question.answer.trim() &&
    Object.hasOwn(question.options || {}, decision.key) ? decision.key : null;
  return {practice:true, key, label:key ? '已验收 · 可判分' : '已验收 · 对照答案'};
}

export function filterLegacyPapers(index, year, track) {
  return index.filter(p => (!year || String(p.year) === year) && (!track || p.track === track))
    .sort((a,b) => b.year - a.year || Number(a.id.split('-')[1]) - Number(b.id.split('-')[1]));
}
