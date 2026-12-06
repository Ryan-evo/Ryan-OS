import { mathStageReferences } from './math-stage-references.mjs';
import { distinctMathTasks, mathTier, mathTiers } from './math-tiers.mjs';
import {editQuestionLink} from './question-edit.mjs';
import { publicOnline, readResource, recordEvent, recordEvents } from './storage.mjs';
import { button, crumbs, definition, distinctQuestionTasks, el, formula, heading, href, images, link, message, modules,
  parentLink, questionLabel, rowLink, rows, section, subjectPath, textMath, values } from './ui.mjs';

const englishModule = module => ['word_bank', 'careful_reading', 'seven_choose_five'].includes(module);
const canSee = row => ['candidate', 'pending'].includes(row.state);
const countedText = (number, unit) => `${number.toLocaleString('zh-CN')} ${unit}`;
const extractRoute = s => (typeof s === 'string' && s.startsWith('#/') ? s : '');


function practicePath(module, type, id) {
  return `/practice/${module}/${type}/${encodeURIComponent(id)}`;
}

export function paperSource(row,prompt){
  if(row.source_bank!=='PE'||!row.paper_group_id)return undefined;
  // The checked PE source preserves the primary image alias and its own item ordinal.
  const image=prompt?.images?.[0];
  const page=/^PE:img-(\d+)$/.exec(image)?.[1];
  const ordinal=/-q(\d+)$/.exec(row.original_id)?.[1];
  if(!page||!ordinal)return undefined;
  return {image,page:Number(page),ordinal:Number(ordinal)};
}

export function stateText(state) {
  return {
    candidate: '候选自练', pending: '待归类', draft: '隔离 · 改编稿', isolated: '待审核', scope: '考纲边界归档',
  }[state] || '待审核';
}

function name(row) {
  return row.kind === 'question' && row.number != null ? `第 ${row.number} 题` :
    row.kind === 'question' ? questionLabel(row.question_type) : row.title;
}

function routeFor(row) {
  if (!canSee(row)) return practicePath(row.module, 'ledger', row.id);
  return row.passageId ? practicePath(row.module, 'passage', row.passageId) :
    practicePath(row.module, row.kind, row.id);
}

function passesScope(row, filter) {
  if (filter === 'outside-syllabus') return row.mathClassificationStatus === 'out_of_scope';
  if (filter === 'quality-hold') return row.mathClassificationStatus === 'in_scope' && row.state === 'pending';
  if(filter?.startsWith('past:'))return row.source_bank==='PE' && row.state==='candidate' && row.chapterId===filter.slice(5);
  if(filter?.startsWith('paper:'))return row.source_bank==='PE' && row.paper_group_id===filter.slice(6);
  if (filter?.startsWith('sourcebook:')) {
    return filter.slice('sourcebook:'.length) === JSON.stringify([row.source_bank,row.original_chapter || '原书章节待核']);
  }
  if (filter?.startsWith('bookchapter:')) {
    const [,unit,number] = filter.split(':');
    return row.unit === unit && Number(row.chapter?.match(/^第\s*(\d+)\s*章/)?.[1]) === Number(number);
  }
  if (filter?.startsWith('chapter:')) return Number(row.chapter?.match(/^第\s*(\d+)\s*章/)?.[1]) === Number(filter.slice(8));
  if (filter?.startsWith('huali.math.') && row.module === 'math') {
    return row.syllabusScopeIds?.includes(filter);
  }
  return !filter || filter === row.topicId || filter === row.stageId || filter === row.chapterId ||
    row.topicId?.startsWith(filter + '.') || filter === row.chapter || filter === row.unit;
}

function queryRows(catalog, module, filter, archived) {
  const english = englishModule(module);
  const mathScope = module === 'math' && filter?.startsWith('huali.math.');
  const matches = catalog.filter(row => passesScope(row, filter) &&
    (filter || !row.mathClassificationStatus || row.mathClassificationStatus === 'in_scope') &&
    (archived ? row.state === 'pending' : mathScope ? row.state === 'candidate' : canSee(row)) &&
    (english ? row.kind === 'passage' || archived && module !== 'seven_choose_five' : row.kind === 'question'));
  return module === 'math' && !archived && (!filter || mathScope) ? distinctQuestionTasks(matches) : matches;
}

function selects(name, choices, labelFor = x => x) {
  return el('select', { 'aria-label': name, name },
    el('option', { value: '' }, name), choices.map(value => el('option', { value }, labelFor(value))));
}

function listEntry(row, from, scope, archived, index) {
  const title = row.kind === 'passage' ? row.title : row.title === '待审核题目' ? row.title :
    row.kind === 'question' && !canSee(row) ? name(row) : row.title;
  const caption = [row.kind === 'question' && row.number != null ? name(row) : null,
    row.kind === 'question' && questionLabel(row.question_type), row.source,
    archived && stateText(row.state)].filter(Boolean).join(' · ');
  return rowLink(row.kind === 'question' && canSee(row) ? textMath(title, 'span') : title,
    routeFor(row), caption, undefined, { from, scope, archive: archived ? '1' : '', index });
}

export function questionList(catalog, module, filter, query, events) {
  const archive = query?.get('archive') === '1';
  const english = englishModule(module) && !archive;
  const initial = queryRows(catalog, module, filter, archive);
  if(filter.startsWith('paper:'))initial.sort((a,b)=>a.id.localeCompare(b.id));
  const from = location.hash;
  const done = new Set(events.filter(e => ['submit', 'submit-assisted'].includes(e.type)).map(e => e.target));
  const mistakes = new Set(events.filter(e=>e.type==='submit' && e.result==='incorrect').map(e=>e.target));
  const mistakenPassages = new Set(catalog.filter(r=>mistakes.has(r.id)).map(r=>r.passageId).filter(Boolean));
  const submittedPassages = new Set(catalog.filter(row => done.has(row.id)).map(row => row.passageId).filter(Boolean));
  const completed = row => row.kind === 'passage' ? submittedPassages.has(row.id) : done.has(row.id);
  const unique = key => [...new Set(initial.map(row => row[key]).filter(x => x != null && x !== '').map(String))].sort();
  const search = el('input', { type: 'search', placeholder: '搜索题目、来源或题号', 'aria-label': '搜索题目', name: 'search' });
  const source = english ? null : selects('全部题源', unique('source'));
  const type = selects('全部题型', unique('question_type'), questionLabel);
  const chapter = selects('全部章节', [...new Set(initial.map(row => row.chapterName || row.chapter).filter(Boolean))].sort());
  const topic = selects('全部知识点', [...new Set(initial.flatMap(row => [row.topicName, ...(row.tags || [])]).filter(Boolean))].sort());
  const difficulty = selects('全部难度', unique('difficulty'));
  const status = el('select', { 'aria-label': '完成状态', name: 'status' },
    el('option', { value: '' }, '全部状态'), el('option', { value: 'done' }, '已提交'),
    el('option', { value: 'todo' }, '未提交'), el('option',{value:'wrong'},'有错题记录'));
  const selectors = [source, chapter, topic, type, difficulty].filter(Boolean);
  const fields = english ? selectors : [search, ...selectors, status];
  const summary = el('span', { class: 'muted', 'aria-live': 'polite' });
  const results = el('div');
  const paging = el('div', { class: 'actions pager' });
  const start = !english && el('div', { class: 'head-actions' });
  const listName = `ryan-v4-list:${from}`;
  let page = 0;
  try {
    const saved = JSON.parse(sessionStorage.getItem(listName) || '{}');
    page = Number.isInteger(saved.page) ? saved.page : 0;
    for (const field of fields) if (saved[field.name]) field.value = saved[field.name];
  } catch {
    // The directory works without session storage.
  }
  function refresh() {
    const needle = search.value.trim().toLocaleLowerCase();
    const filtered = initial.filter(row => (!source?.value || row.source === source.value) &&
      (!chapter.value || (row.chapterName || row.chapter) === chapter.value) &&
      (!topic.value || row.topicName === topic.value || row.tags?.includes(topic.value)) &&
      (!type.value || row.question_type === type.value) && (!difficulty.value || String(row.difficulty) === difficulty.value) &&
      (!status.value || (status.value==='wrong' ? mistakes.has(row.id)||mistakenPassages.has(row.id) : completed(row)===(status.value==='done'))) &&
      (!needle || [row.id, row.source, row.title, row.number, row.chapter, ...(row.tags || [])]
        .some(value => String(value ?? '').toLocaleLowerCase().includes(needle))));
    const size = 20;
    const pages = Math.max(1, Math.ceil(filtered.length / size));
    page = Math.min(Math.max(page, 0), pages - 1);
    try {
      sessionStorage.setItem(listName, JSON.stringify({ page, ...Object.fromEntries(fields.map(f => [f.name, f.value])) }));
    } catch {
      // Storage can be unavailable in private browser contexts.
    }
    summary.textContent = countedText(filtered.length, archive ? '项' : initial[0]?.kind === 'passage' ? '篇文章' : '题');
    if(start) {
      const params = { from, scope: filter, archive: archive ? '1' : '' };
      const first = filtered.find(canSee);
      start.replaceChildren(first ? link(archive ? '打开首项' : '开始自练', routeFor(first),
        { ...params, index: filtered.indexOf(first) }, 'button primary') : '');
    }
    results.replaceChildren(rows(filtered.slice(page * size, (page + 1) * size).map((row, i) =>
      listEntry(row, from, filter, archive, page * size + i)), '这个筛选下没有条目。'));
    const previous = button('上一页', () => { page--; refresh(); results.scrollIntoView({ block: 'nearest' }); });
    const next = button('下一页', () => { page++; refresh(); results.scrollIntoView({ block: 'nearest' }); });
    previous.disabled = page <= 0;
    next.disabled = page >= pages - 1;
    paging.replaceChildren(previous, el('span', { class: 'muted' }, `${page + 1} / ${pages}`), next);
    paging.hidden = pages === 1;
    // The next-item button follows the exact directory order and filters in this browser session.
    queueOrder(from, filtered.map(x => x.id));
  }
  fields.forEach(field => field.addEventListener(field === search ? 'input' : 'change', () => { page = 0; refresh(); }));
  refresh();
  const visibleFields = fields.filter(field => field === search || field === status || field.options.length > 1);
  const filters = visibleFields.length > 0 && el('div', { class: 'filters' }, visibleFields);
  const list = [filters, el('div', { class: 'list-summary' }, summary), results, paging];
  const unitTitle = query?.get('title') || (filter && !filter.startsWith('huali.') ? filter : '');
  const trail = crumbs(['首页', '/'], [archive ? '待审核' : english ? '英语' : modules[module], archive ? '/archive' : subjectPath[module]],
    [unitTitle || (archive ? modules[module] : '自练目录')]);
  return el('div', {}, english ? el('div', {class:'math-directory-nav'}, parentLink('英语','/english'), trail) : trail,
    heading(unitTitle || modules[module], archive ? '私有审核索引' : english ? null : '选择题目或直接开始自练。', start), ...list);
}

function mathTopicRows(catalog, scope) {
  return distinctMathTasks(catalog.filter(row =>
    row.kind === 'question' && row.state === 'candidate' && row.syllabusScopeIds?.includes(scope)));
}

function mathTopicActivity(events) {
  const latestPractice = new Map(), latestGraded = new Map();
  function update(map, event) {
    if (!map.has(event.target) || map.get(event.target).at <= event.at) map.set(event.target,event);
  }
  for (const event of events) {
    if (!isRetryRoute(event.route) && ['draft','submit','submit-assisted'].includes(event.type)) update(latestPractice, event);
    if (event.type === 'submit' && ['correct', 'incorrect'].includes(event.result)) update(latestGraded, event);
  }
  return id => {
    const pending = latestPractice.get(id);
    if (pending?.type === 'draft' && pending.value?.trim() && pending.route?.startsWith('#/practice/math/')) return '有草稿';
    return latestGraded.get(id)?.result === 'incorrect' ? '待重练' : undefined;
  };
}

const focusedMathSources = new Map([
  ['ZY','张宇 1000 题'], ['LL','李林 880 题'],
  ['PE','上海插班生真题'], ['HUALI','华理真题'],
]);

// Shuffle each topic/tier reproducibly so a reload or a shared link keeps the same numbers.
function orderedMathBand(questions, scope, band) {
  const rank = id => {
    let hash = 2166136261;
    for (const char of `ryan-band-v1:${scope}:${band}:${id}`) {
      hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
    }
    hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d);
    hash = Math.imul(hash ^ (hash >>> 15), 0x846ca68b);
    return (hash ^ (hash >>> 16)) >>> 0;
  };
  return questions.map(q=>[rank(q.id),q]).sort((a,b)=>a[0]-b[0] ||
    (a[1].id < b[1].id ? -1 : a[1].id > b[1].id ? 1 : 0)).map(([,q])=>q);
}

function mathBandContext(query) {
  const from = extractRoute(query.get('from'));
  const [path, search] = from.split('?');
  if (!path.startsWith('#/math/') || path.slice(7).includes('/')) return null;
  const band = new URLSearchParams(search).get('band');
  if (band !== 'unreviewed' && !mathTiers.some(x=>x.id===band)) return null;
  const scope = query.get('scope');
  if (!scope || path !== '#/math/' + encodeURIComponent(scope)) return null;
  return {scope,band};
}

function focusedMathEntry(q, from, scope, position, status) {
  // Titles added in the source catalogue may name the solving method.
  // Display only identification metadata before the student attempts the problem.
  const number = position + 1;
  const info = [questionLabel(q.question_type), focusedMathSources.get(q.source_bank) || q.source].filter(Boolean).join(' · ');
  return rowLink(`第 ${number} 题`, routeFor(q), info, status(q.id), {from, scope, index:position});
}

export function mathTopicTiers(catalog, scope, query, events = []) {
  const questions = mathTopicRows(catalog, scope);
  const groups = new Map(mathTiers.map(({id}) => [id, []]));
  const unreviewed = [];
  for (const question of questions) {
    const entry = mathTier(question);
    (groups.get(entry.tier) || unreviewed).push(question);
  }
  const requested = query?.get('band');
  const selected = groups.has(requested) ? requested :
    mathTiers.find(({id}) => groups.get(id).length)?.id || mathTiers[0].id;
  const path = '/math/' + encodeURIComponent(scope);
  const from = href(path, {band:selected});
  const active = orderedMathBand(groups.get(selected), scope, selected);
  const status = mathTopicActivity(events);
  const controls = mathTiers.map(({id,label}) => el('a', {
    href:href(path,{band:id}), class:id===selected?'button primary':'button',
    ...(id===selected && {'aria-current':'true'}),
  }, label + ' · ' + groups.get(id).length));
  return section('分层练习',
    el('nav', {class:'actions', 'aria-label':'选择练习层级'}, controls),
    el('div', {'data-math-band':selected}, rows(active.map((q,i) => focusedMathEntry(q,from,scope,i,status)),
      '这一层暂没有题，可切换其他层级。')),
    unreviewed.length > 0 && el('details', {open:requested==='unreviewed'}, el('summary', {}, '待核难度 · '+unreviewed.length),
      rows(orderedMathBand(unreviewed, scope, 'unreviewed').map((q,i)=>focusedMathEntry(q,href(path,{band:'unreviewed'}),scope,i,status)))));
}

const activeQueues = new Map();
export function queueOrder(from, ids) {
  activeQueues.set(from, ids);
  try { sessionStorage.setItem(`ryan-v4-order:${from}`, JSON.stringify(ids)); } catch {}
}
function previousQueue(from) {
  if (activeQueues.has(from)) return activeQueues.get(from);
  try { return JSON.parse(sessionStorage.getItem(`ryan-v4-order:${from}`) || 'null'); } catch { return null; }
}
function isRetryRoute(route) {
  return new URLSearchParams(extractRoute(route).split('?').slice(1).join('?')).get('retry') === '1';
}

function openRetryEvents(events, targets) {
  // Keep only an unfinished retry, never the original answer or a completed retry.
  const open = new Map();
  const relevant = events.filter(event => targets.has(event.target) && isRetryRoute(event.route));
  for (const event of relevant.sort((a, b) => a.at.localeCompare(b.at))) {
    if (['submit', 'submit-assisted'].includes(event.type)) open.delete(event.target);
    if (event.type === 'draft' || event.type === 'view') {
      if (!open.has(event.target)) open.set(event.target, []);
      open.get(event.target).push(event);
    }
  }
  return [...open.values()].flat();
}

function adjacent(catalog, module, query, key, events) {
  const retry = query.get('retry') === '1';
  const from = extractRoute(query.get('from')) || (retry ? '#/mistakes' : '');
  const order = previousQueue(from);
  const byId = new Map(catalog.map(row => [row.id, row]));
  let list;
  if (retry && from === '#/mistakes') {
    const missed = events.filter(e => e.type === 'submit' && e.result === 'incorrect');
    const historical = [...missed].sort((a, b) => b.at.localeCompare(a.at)).map(e => e.target);
    const missedIds = new Set(historical);
    list = [...new Set(Array.isArray(order) ? order : historical)]
      .filter(id => missedIds.has(id)).map(id => byId.get(id))
      .filter(row => row && row.kind === 'question' && !row.passageId && row.submit && canSee(row));
  } else {
    const focused = module === 'math' && mathBandContext(query);
    if (focused) {
      const {scope, band} = focused;
      list = orderedMathBand(mathTopicRows(catalog, scope).filter(q =>
        (mathTier(q).tier || 'unreviewed') === band), scope, band);
    } else {
      list = Array.isArray(order) ? order.map(id => byId.get(id)).filter(Boolean) :
        queryRows(catalog, module, query.get('scope'), query.get('archive') === '1');
    }
  }
  const position = list.findIndex(row => row.id === key);
  return {from, retry, position,total:list.length,
    previous:position>0?list.slice(0,position).findLast(canSee):null,
    next:position>=0?list.slice(position+1).find(canSee):null};
}

async function savePracticeResult(write) {
  try {
    return await write;
  } catch (error) {
    if (!publicOnline || error.name !== 'QuotaExceededError') throw error;
  }
}

export async function renderPractice(ctx, module, kind, id, query) {
  const catalog = await ctx.catalog(module);
  const row = catalog.find(x => x.id === id);
  if (!row) return message('未找到此条目。请返回目录。', 'warn');
  const supplementalTopic = query.get('stageReference');
  if (module === 'math' && supplementalTopic) {
    const match = mathStageReferences(supplementalTopic, ctx.active?.hash, catalog)
      .find(item => item.id === id && item.type === 'bank');
    if (!match) return message('这道题不在当前知识点的只读补充中。', 'warn');
    const back = link('返回知识点', '/math/'+encodeURIComponent(supplementalTopic), {}, 'button');
    const prompt = await readResource(ctx.active, 'prompt', id);
    if (!prompt) return el('div', {}, back, message('题目资料暂不可用。', 'warn'));
    const result = el('div', {class:'answer-slot', 'aria-live':'polite'});
    const supplementalOptions = (prompt.options || []).map(o=>({...o,label:o.label || o.id}));
    return el('div', {class:'question-page'}, back, heading(match.label),
      el('article', {class:'study-card'}, message('分层补充 · 只读，不记录作答或正确率。'),
        textMath(prompt.stem), images(ctx.active,prompt.images,!prompt.figureRequired),
        supplementalOptions.map(o=>el('p',{},o.label+' · ',textMath(o.text,'span'))),
        button('查看复核解析',async()=> {
          try {
            const item = await readResource(ctx.active,'answer',id);
            result.replaceChildren(el('p',{},match.reason),reference(ctx,item,supplementalOptions));
          } catch(error) {
            result.replaceChildren(message('原题解析暂不可用，请重试。','warn'));
          }
        }), result));
  }
  const flow = adjacent(catalog, module, query, id, ctx.events);
  if (flow.retry) {
    const targets = new Set(kind === 'passage' ?
      catalog.filter(question => question.passageId === row.id).map(question => question.id) : [row.id]);
    ctx = {...ctx, events:openRetryEvents(ctx.events, targets)};
  }
  const archived = row.state !== 'candidate';
  const english = englishModule(module);
  const back = flow.from ? el('a', { href: flow.from, class: 'button' },
    flow.from === '#/mistakes' ? '返回错题回炉' : flow.from.startsWith('#/math/') ? '返回知识点' : '返回目录') :
    link('返回目录', `/questions/${module}`, { archive: archived ? '1' : '' }, 'button');
  const queueLink=(neighbor,label,style)=>flow.from!=='#/search' && neighbor &&
    link(label,routeFor(neighbor),{from:flow.from,scope:query.get('scope')||'',archive:query.get('archive')||'',
      retry:flow.retry?'1':undefined},style);
  const previous=queueLink(flow.previous,flow.retry?'上一道错题':row.kind==='passage'?'上一篇':'上一题','button');
  const next=queueLink(flow.next,flow.retry?'下一道错题':row.kind==='passage'?'下一篇':'下一题','button next-question');
  const focused = module === 'math' && flow.position >= 0 && mathBandContext(query);
  const title = focused ? `第 ${flow.position + 1} 题` : name(row);
  const trail = !focused && crumbs(['首页', '/'], [english ? '英语' : modules[module], subjectPath[module]],
    ...(english ? [[modules[module], `/questions/${module}`]] : []),
    [row.kind === 'passage' ? '文章与小题' : name(row)]);
  const parent = flow.from === '#/search' ? '搜题' : flow.from === '#/mistakes' ? '错题回炉' : modules[module];
  const base = english ? el('div',{class:'math-directory-nav'},parentLink(parent,
    flow.from ? flow.from.slice(1) : `/questions/${module}`, flow.from ? undefined : {archive:archived ? '1' : ''}),trail) : trail;
  const shortSource = focused && focusedMathSources.get(row.source_bank);
  const source = [shortSource || row.source, row.kind === 'question' && questionLabel(row.question_type),
    flow.position >= 0 && `${flow.position + 1} / ${flow.total}`].filter(Boolean).join(' · ');
  if (!canSee(row)) {
    return el('div', {}, base, heading(name(row), source), message(row.reason || '资料暂时隔离。', 'warn'),
      el('p', { class: 'muted' }, `档案编号 ${row.id}`), !english && el('div', { class: 'actions' }, back));
  }
  if (kind === 'passage' && row.kind === 'passage') {
    return el('div', {}, base, heading(row.title, source, !english && el('div', { class: 'head-actions' }, back)),
      await passageView(ctx, row, catalog, query.get('focus')),
      el('div', { class: 'actions end-actions' }, !english && back.cloneNode(true), previous, next));
  }
  if (row.passageId) {
    return el('div', {}, base, link('前往文章', practicePath(module, 'passage', row.passageId), { focus: row.id, from: flow.from, scope: query.get('scope') || '' }, 'button'));
  }
  const prompt = await readResource(ctx.active, 'prompt', id);
  if (!prompt) return el('div', {}, base, message('题目资料缺失。可在设置中检查离线资源。', 'warn'), back);
  const origin=paperSource(row,prompt);
  const paper=origin && link('定位真题原图','/past-papers/'+encodeURIComponent(row.paper_group_id),{focus:row.id},'button');
  return el('div', { class: 'question-page',
    ...(focused && {'data-math-topic':focused.scope,'data-math-tier':focused.band,'data-math-question-title':title}) },
    base, heading(title, source, el('div',{class:'actions'},paper,editQuestionLink(row))),
    archived && message(row.reason, 'warn'),
    questionCard(ctx, row, prompt, { previous, next, back: focused ? null : back }),
    shortSource && row.source && row.source !== shortSource &&
      el('details', {class:'question-origin'}, el('summary', {}, '题目来源'), el('p', {class:'muted'}, row.source)));
}

function score(item, selection) {
  return item?.gradeKey ? (item.gradeKey === selection ? 'correct' : 'incorrect') : undefined;
}

function gradeMessage(result) {
  return result === 'correct' ? '判分：正确' : result === 'incorrect' ? '判分：错误' : '已保存作答，请对照参考答案。';
}

export function reference(ctx, item, choicePool = []) {
  const region = el('div', { class: 'reference', 'aria-live': 'polite' });
  if (!item) {
    region.append(el('h3', {}, '参考答案'), message('当前没有已收录的参考答案。', 'warn'));
    return region;
  }
  if (item.status === 'draft') {
    region.append(el('h3', {}, '草稿答案 · 待核验'),
      textMath(item.label), message('AI 改编配套答案，仅供私有审核。', 'warn'));
  } else if (item.status === 'pending' || item.status === 'missing') {
    region.append(el('h3', {}, '参考答案缺失'),
      message(item.status === 'pending' ? '旧版本有待核验候选，当前没有已确认的来源参考。' :
        '当前资源没有已确认的来源参考。', 'warn'));
    if (item.status === 'pending' && item.candidate) {
      region.append(el('details', {}, el('summary', {}, '查看待核验候选'), textMath(item.candidate)));
    }
  } else if (item.status === 'proof') {
    region.append(el('h3', {}, '参考证明'), message('按证明步骤核对，此题无独立答案字段。'));
  } else {
    const selected = choicePool.find(x => x.label === item.label);
    const label = [item.label, item.word || (selected?.text)].filter(Boolean).join(' · ');
    region.append(el('h3', {}, item.status === 'source' ? '来源参考答案' : '参考答案'),
      textMath(item.text || label || '暂无独立答案。'));
  }
  if (item.source) region.append(el('p', { class: 'muted source-note' },
    '来源 · ', item.source, item.pages?.length ? ` · PDF ${item.pages.join('、')} 页` : ''));
  if (item.analysis?.some(Boolean)) {
    region.append(el('div', { class: 'answer-details' }, el('h3', {}, item.status === 'proof' ? '证明步骤' : '解析'),
      item.analysisOrigin && el('p', { class: 'muted source-note' }, item.analysisOrigin),
      item.analysis.map(x => textMath(x))));
  }
  if (item.quote) region.append(el('blockquote', {}, item.quote));
  if (item.evidenceId) region.append(button('回文章定位', () => {
    const paragraph = document.getElementById(item.evidenceId);
    paragraph?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    paragraph?.focus({ preventScroll: true });
  }, 'button'));
  region.append(...[definition('干扰项',item.distractors),definition('易错点',item.errors),images(ctx.active,item.images,true)].filter(Boolean));
  return region;
}

function radioOptions(prompt, id, selected) {
  const isMultiple = prompt.multiple;
  return el('fieldset', { class: 'option-list' }, el('legend', { class: 'sr-only' }, '选择答案'),
    prompt.options.map(option => el('label', { class: 'option' },
      el('input', { type: isMultiple ? 'checkbox' : 'radio', name: `answer-${id}`, value: option.label,
        checked: selected?.split(',').includes(option.label) }),
      el('span', { class: 'option-letter' }, option.label), textMath(option.text, 'span'))));
}

export function manualReview(ctx, attempt) {
  const prior = ctx.events.filter(e => e.type === 'review' && e.target === attempt.id)
    .sort((a,b) => b.at.localeCompare(a.at))[0];
  let previous;
  if (prior) {
    try { previous = JSON.parse(prior.value); } catch { /* Older free-text reviews remain in the backup. */ }
  }
  const score = el('input', {type:'number',min:0,max:10,step:'any',required:true,'aria-label':'得分（满分 10 分）'});
  score.value = previous?.score ?? '';
  const kind = el('select', {'aria-label':'评分来源'},el('option',{value:'self'},'自己评分'),el('option',{value:'external'},'录入批改结果'));
  kind.value = previous?.source === 'external' ? 'external' : 'self';
  const note = el('textarea',{maxlength:1000,rows:2,'aria-label':'批改反馈（可选）'});
  note.value = previous?.note || '';
  const status = el('p',{role:'status'},previous ? '已记录 '+score.value+' / 10 分。' : '');
  const save = button('保存评分',async()=>{
    if (!score.reportValidity()) return;
    save.disabled = true;
    try {
      const value = JSON.stringify({source:kind.value,score:score.valueAsNumber,note:note.value});
      const event = await recordEvent('review',attempt.id,value,attempt.route,attempt.revision);
      ctx.events.push(event);
      status.textContent = '已记录 '+score.value+' / 10 分。';
    } catch (error) { status.textContent=error.message; }
    finally { save.disabled=false; }
  });
  return el('details',{class:'manual-review'},el('summary',{},'人工评分'),el('p',{},'本次原始作答 · '+attempt.value),
    el('label',{},'评分来源',kind),el('label',{},'得分（满分 10 分）',score),
    el('label',{},'批改反馈（可选）',note),save,status);
}

function questionCard(ctx, row, prompt, { previous, next, back } = {}) {
  const route = location.hash;
  const relevant = ctx.events.filter(e => e.target === row.id && isRetryRoute(e.route) === isRetryRoute(route));
  const lastAttempt = relevant.filter(e=>['draft','submit','submit-assisted'].includes(e.type))
    .sort((a,b)=>b.at.localeCompare(a.at))[0];
  const lastSubmitAt = relevant.filter(e => ['submit','submit-assisted'].includes(e.type))
    .reduce((last, e) => last > e.at ? last : e.at, '');
  const priorSubmission = lastAttempt?.type === 'draft' ? lastAttempt.value : '';
  const card = el('article', { class: 'study-card', id: `q-${row.id}`, tabindex: '-1' });
  const validation = el('p', { class: 'muted form-status', role: 'status' });
  const answer = el('div', { class: 'answer-slot' });
  const saveStatus = el('p', { class: 'muted form-status', role: 'status' });
  let pending;
  const retry = button('重试获取解析', () => { if (pending) void reveal(pending.mode, pending.value); });
  retry.hidden = true;
  const choices = prompt.options?.length;
  const field = choices ? radioOptions({ ...prompt, multiple: row.question_type === 'multiple_choice' },
    row.id, priorSubmission) :
    el('textarea', { rows: 3, maxlength: 5000, 'aria-label': '你的答案', placeholder: '输入你的最终答案' },
      priorSubmission);
  const submit = el('button', { type: 'submit', class: 'button primary' }, '提交答案');
  const view = button('查看答案', () => reveal('view'));
  const actions = el('div', { class: 'actions' }, row.submit && submit, view, retry);
  const navigation = el('nav', { class: 'actions end-actions', 'aria-label': '题目导航' }, previous, next, back);
  const form = el('form', {}, row.submit && field, validation, saveStatus, actions);
  const requiredIds = prompt.images?.filter(id => id.includes(':crop:')) || [];
  const introImages = prompt.figureRequired ? (requiredIds.length ? requiredIds : prompt.images) : [];
  const availableSources = prompt.images?.filter(id => !introImages.includes(id));
  const questionPictures = images(ctx.active, introImages);
  card.append(el('div', { class: 'question-stem' }, textMath(prompt.stem)), questionPictures || '',
    images(ctx.active, availableSources, true) || '', form, answer, navigation);
  let busy = false;
  let explicitView = relevant.some(e => e.type === 'view' && e.at >= lastSubmitAt);
  let draftWrites = Promise.resolve();
  let lastDraft = priorSubmission;
  const fieldValue = () => choices ? [...field.querySelectorAll('input:checked')].map(i=>i.value).join(',') : field.value;
  function saveDraft() {
    const value = fieldValue();
    if (value === lastDraft) return;
    if (!busy && pending?.mode === 'submit') {
      pending = undefined;
      delete form.dataset.pendingAnswer;
      retry.hidden = true;
      saveStatus.textContent = '';
    }
    lastDraft = value;
    draftWrites = draftWrites.then(()=>recordEvent('draft',row.id,value,route)).then(()=>{
      if (!busy && value===lastDraft) validation.textContent='草稿已保存。';
    }).catch(error=>{ if (!busy) validation.textContent='草稿保存失败。'+error.message; });
  }
  field.addEventListener('input',saveDraft);
  field.addEventListener('change',saveDraft);
  async function reveal(mode, value = '') {
    if (busy) return;
    busy = true;
    pending = {mode, value};
    form.dataset.pendingAnswer = 'true';
    submit.disabled = true;
    view.disabled = true;
    retry.hidden = true;
    const controls = choices ? [...field.querySelectorAll('input')] : [field];
    const locked = controls.filter(control => !control.disabled);
    for (const control of locked) control.disabled = true;
    validation.dataset.outcome = '';
    validation.textContent = '正在获取解析…';
    saveStatus.textContent = mode === 'submit' ? '本次提交尚未保存。' : '';
    try {
      const item = await readResource(ctx.active, 'answer', row.id);
      const result = mode === 'submit' ? score(item, value) : undefined;
      const assisted = explicitView;
      if (mode === 'view') explicitView = true;
      validation.textContent = mode === 'submit' ?
        (item?.gradeBasis === 'reference' ? (result === 'correct' ? '与参考答案一致' : '与参考答案不同') :
          result ? gradeMessage(result) : '请对照参考答案。') +
        (assisted ? ' 本次为查看参考后提交。' : '') : '已显示参考答案。';
      validation.dataset.outcome = mode === 'submit' && item?.gradeBasis !== 'reference' && result ? result : '';
      answer.replaceChildren(mode === 'submit' ? el('p', {}, '你的答案 · '+value) : '', reference(ctx, item, prompt.options));
      pending = undefined;
      let attempt;
      saveStatus.textContent = '正在保存本次记录…';
      try {
        if (mode === 'submit') await draftWrites;
        const type = mode === 'submit' && assisted ? 'submit-assisted' : mode;
        attempt = await recordEvent(type, row.id, value, route, item?.revision,
          item?.gradeBasis === 'reference' ? undefined : result);
        if (attempt) ctx.events.push(attempt);
        if (mode === 'submit') explicitView = false;
        saveStatus.textContent = mode === 'submit' ? '本次作答已保存。' : '已记录为查看答案。';
      } catch (error) {
        saveStatus.textContent = error.name === 'QuotaExceededError' ? '本机存储空间不足，本次结果未保存。' :
          '本次结果未保存。请检查浏览器存储。';
      }
      if (mode === 'submit' && attempt && item?.text && (row.module === 'economics_definition' || !choices)) {
        answer.append(manualReview(ctx,attempt));
        const selfStatus = el('p', { role: 'status', class: 'muted' });
        answer.append(el('div', { class: 'actions' },
          ...['符合参考', '继续复习'].map(label => button(label, async () => {
            await recordEvent('self', row.id, label, route, item.revision);
            selfStatus.textContent = '自评已保存。';
          })), selfStatus));
      }
    } catch (err) {
      validation.textContent = pending ? '暂时无法获取解析。' + err.message : '暂时无法显示完整解析。';
      if (pending) {
        if (mode === 'submit') saveStatus.textContent = '作答仍在输入框，本次提交尚未保存。';
        retry.hidden = false;
      }
    } finally {
      busy = false;
      if (!pending) delete form.dataset.pendingAnswer;
      for (const control of locked) control.disabled = false;
      submit.disabled = false;
      view.disabled = false;
    }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const value = choices ? Array.from(field.querySelectorAll('input:checked'), input => input.value).join(',') :
      field.value.trim();
    if (!value) {
      validation.textContent = '请先输入或选择答案。';
      (choices ? field.querySelector('input') : field).focus();
      return;
    }
    await reveal('submit', value);
  });
  return card;
}

export function passageParagraphs(passage, fillBlank) {
  return passage.paragraphs.map(paragraph => {
    if (!fillBlank) return el('p', { id: paragraph.id, tabindex: '-1' }, paragraph.text);
    const pieces = paragraph.text.split(/\[\[(?:BLANK:)?(\d+)\]\]/);
    return el('p', { id: paragraph.id, tabindex: '-1' },
      pieces.map((piece, i) => i % 2 ? fillBlank(Number(piece)) : piece));
  });
}

async function passageView(ctx, meta, catalog, focus) {
  const p = await readResource(ctx.active, 'passage', meta.id);
  if (!p) return message('文章资料暂不可用。', 'warn');
  const byId = new Map(catalog.map(q => [q.id, q]));
  const qs = p.questions.map(id => byId.get(id)).filter(Boolean);
  const isDraft = meta.state === 'draft';
  const article = el('section', { class: 'article-reading', lang: 'en', 'aria-label': '文章原文', id: 'passage-text' });
  if (p.source_title) article.append(el('p', { class: 'source-note muted' }, p.source_title));
  if (meta.module !== 'careful_reading') {
    const study = await fillPassage(ctx, meta, p, qs, article, focus);
    return el('div', { class: 'passage-grid' },
      isDraft && message('七选五当前暂停正式训练。此文是 AI 改编稿，仅在私有待审核区显示。', 'warn'),
      article, study);
  }
  article.append(...passageParagraphs(p));
  const questions = el('section', { class: 'reading-questions', 'aria-label': '阅读小题' });
  for (const q of qs) {
    const stem = await readResource(ctx.active, 'prompt', q.id);
    questions.append(el('h2', { class: 'small-title' }, name(q)),
      stem ? el('div',{},editQuestionLink(q),questionCard(ctx, q, stem)) : message('此小题暂时隔离。', 'warn'));
  }
  if (focus) setTimeout(() => document.getElementById(`q-${focus}`)?.focus(), 50);
  return el('div', { class: 'passage-grid' }, article, questions);
}

async function fillPassage(ctx, meta, passage, questions, article, focus) {
  const isDraft = meta.state === 'draft';
  const route = location.hash;
  const viewed = new Set(ctx.events.filter(e => e.type === 'view').map(e => e.target));
  const assigned = new Map();
  const questionById = new Map(questions.map(q=>[q.id,q]));
  const savedChoices = ctx.events.filter(e=>questionById.has(e.target) && ['draft','submit','submit-assisted'].includes(e.type));
  for (const entry of savedChoices.sort((a,b)=>a.at.localeCompare(b.at))) {
    const number=questionById.get(entry.target).number;
    assigned.delete(number);
    if (passage.options.some(o=>o.label===entry.value)) {
      for(const [other,value] of assigned) if(value===entry.value) assigned.delete(other);
      assigned.set(number,entry.value);
    }
  }
  const activeQs = questions.filter(q => canSee(q));
  let selected = questionById.get(focus)?.number ?? activeQs[0]?.number;
  const pool = el('div', { class: isDraft ? 'sentence-pool' : 'word-pool', 'aria-label': '选项' });
  const feedback = el('p', { role: 'status', class: 'muted form-status' });
  const answerArea = el('div', { class: 'blank-answers' });
  const blankButtons = new Map();
  const card = el('section', { class: 'reading-questions' }, el('h2', {}, isDraft ? '句子选项' : '词库'));
  const option = value => passage.options.find(x => x.label === value);
  const choiceFor = n => questions.find(q => q.number === n);
  const blankNumber = n => `第 ${n} 空`;
  const selectedTitle = el('p', { class: 'small-title', 'aria-live': 'polite' });
  const personalEdit=el('div');
  function choose(n) {
    selected = n;
    paint();
  }
  function blank(n) {
    const item = button(blankNumber(n), () => choose(n), 'blank');
    item.disabled = !canSee(choiceFor(n) || {});
    item.dataset.number = n;
    blankButtons.set(n, item);
    return item;
  }
  article.append(...passageParagraphs(passage, blank));
  function paint() {
    const edit=choiceFor(selected) && editQuestionLink(choiceFor(selected));
    personalEdit.replaceChildren(...(edit?[edit]:[]));
    selectedTitle.textContent = selected == null ? '文章小题' : `当前 · ${blankNumber(selected)}`;
    for (const [number, btn] of blankButtons) {
      const selectedOption = option(assigned.get(number));
      btn.textContent = btn.disabled ? `${number} 待审核` :
        (selectedOption ? `${number} ${isDraft ? selectedOption.label : selectedOption.text}` : String(number));
      btn.setAttribute('aria-label', btn.disabled ? `第 ${number} 空，待审核` :
        `第 ${number} 空${selectedOption ? '，' + selectedOption.label + ' ' + selectedOption.text : ''}`);
      btn.setAttribute('aria-pressed', String(number === selected));
    }
    for (const btn of pool.children) {
      const { label } = btn.dataset;
      const used = Array.from(assigned).find(([, value]) => value === label)?.[0];
      btn.disabled = selected == null || (used != null && used !== selected);
      btn.setAttribute('aria-pressed', String(used === selected && selected !== undefined));
      btn.classList.toggle('occupied', used != null);
      btn.title = used == null ? '' : `已用于第 ${used} 空`;
    }
  }
  let saving=Promise.resolve();
  function saveSelection(value) {
    const q=choiceFor(selected);
    if (!q) return;
    if(value) assigned.set(selected,value); else assigned.delete(selected);
    paint();
    if(isDraft) return;
    saving=saving.then(()=>recordEvent('draft',q.id,value,route)).then(()=>{
      feedback.textContent='选词草稿已保存。';
    }).catch(error=>{feedback.textContent='草稿保存失败。'+error.message;});
  }
  for (const o of passage.options) {
    const b = button([el('span', { class: 'option-letter' }, o.label), o.text], () => {
      saveSelection(assigned.get(selected)===o.label?'':o.label);
    }, 'pool-option');
    b.dataset.label = o.label;
    pool.append(b);
  }
  let showing = false;
  async function show(target, mode) {
    if (showing) return;
    showing = true;
    const toShow = mode === 'all' ? activeQs : target ? [target] : [];
    if (!toShow.length || (mode === 'submit' && !assigned.get(target.number)) ||
        (mode === 'all' && toShow.some(q => !assigned.has(q.number)))) {
      feedback.textContent = !toShow.length ? '没有可打开的小题。' :
        mode === 'all' ? '请先为每个可作答空选择答案。' : '请先为当前空选择一个选项。';
      showing = false;
      return;
    }
    try {
      await saving;
      const submitted = mode === 'submit' || mode === 'all';
      const refs = await Promise.all(toShow.map(q => readResource(ctx.active, 'answer', q.id)));
      let saved = true;
      if (!isDraft) {
        saved = Boolean(await savePracticeResult(recordEvents(toShow.map((q, i) => ({
          type: submitted ? viewed.has(q.id) ? 'submit-assisted' : 'submit' : 'view',
          target: q.id, value: submitted ? assigned.get(q.number) : '', route, revision: refs[i]?.revision,
          result: submitted ? score(refs[i], assigned.get(q.number)) : undefined,
        })))));
        if (!submitted) for (const q of toShow) viewed.add(q.id);
      }
      for (const [i, q] of toShow.entries()) {
        answerArea.querySelector(`[data-number="${q.number}"]`)?.remove();
        const result = submitted ? score(refs[i], assigned.get(q.number)) : undefined;
        answerArea.append(el('div', { 'data-number': q.number }, el('h3', {}, blankNumber(q.number)),
          submitted && el('p', { class: 'small-title', role: 'status' }, gradeMessage(result)),
          reference(ctx, refs[i], passage.options)));
      }
      feedback.textContent = !saved ? '本机存储空间不足，本次结果未保存。' :
        mode === 'view' ? '已记录为查看答案。' : '答案已保存，可逐空查看判分与解析。';
    } catch (error) {
      feedback.textContent = '操作失败。' + error.message;
    } finally {
      showing = false;
    }
  }
  paint();
  card.append(selectedTitle,personalEdit,pool,el('div', { class: 'actions' },
    !isDraft && button('提交当前空', () => show(choiceFor(selected), 'submit'), 'button primary'),
    !isDraft && button('提交整篇', () => show(null, 'all')),
    button(isDraft ? '查看当前草稿答案' : '查看当前答案', () => show(choiceFor(selected), 'view')),
    button('清除当前选择', () => saveSelection(''))), feedback, answerArea);
  return card;
}

export async function renderFormula(ctx, id, drill, from, deckId) {
  const key = drill || id;
  const prompt = await readResource(ctx.active, 'formula-prompt', key);
  const navigation = crumbs(['首页', '/'], ['高等数学', '/math'], ['公式卡', '/formulas'], [drill ? '专项' : '卡片']);
  if (!prompt) return el('div', {}, navigation, message('公式资料暂不可用。', 'warn'));
  const result = el('div', { class: 'formula-back', 'aria-live': 'polite' });
  const controls = el('div', { class: 'actions' });
  const flip = button(drill ? '查看参考' : '翻看公式', async () => {
    flip.disabled = true;
    try {
      const card = await readResource(ctx.active, 'formula-answer', key);
      if (!card) {
        result.append(message('没有已收录的参考。', 'warn'));
        return;
      }
      const latex = card.latex || card.canonical_answer;
      const confirmations = el('p', { role: 'status', class: 'muted' });
      const links = [];
      if (card.drills?.length) {
        for (const entry of card.drills) {
          const item = await readResource(ctx.active, 'formula-prompt', entry);
          if (item?.prompt) links.push(rowLink(item.prompt,
            `/formula/${encodeURIComponent(id)}/${encodeURIComponent(entry)}`, '专项自练'));
        }
      }
      result.replaceChildren(el('div', { class: 'reference' }, el('h2', {}, '参考'),
        latex && formula(latex, true),
        definition('适用条件', card.applicability_conditions || card.condition_requirements),
        definition('符号', card.symbol_definitions),
        definition('解法', card.explanation || card.derivation_summary),
        definition('易错点', card.common_errors),
        card.examples?.length && el('details', {}, el('summary', {}, '例题与步骤'), card.examples.map(x =>
          el('div', { class: 'detail-field' }, textMath(x.prompt), definition('步骤', x.steps), definition('参考答案', x.answer)))),
        card.confusions?.length && el('details', {}, el('summary', {}, '易混公式'), card.confusions.map(x =>
          definition(x.name, x.comparison))),
        el('div', { class: 'actions' }, ['熟练', '模糊', '忘记'].map(label => button(label, async () => {
          await recordEvent('formula', key, label, location.hash, card.version);
          confirmations.textContent = '已保存 · ' + label;
          if (deckId) {
            const deck = ctx.events.find(e=>e.type==='deck' && e.target===deckId);
            if (!deck) return;
            const keys = JSON.parse(deck.value);
            const next = keys[keys.indexOf(key)+1];
            location.hash=next ? href('/formula/'+encodeURIComponent(next),{deck:deckId}) : href('/formulas',{done:deckId});
          }
        })), confirmations)),
      links.length ? section('专项自练', rows(links)) : '');
    } catch (error) {
      result.replaceChildren(message(error.message, 'warn'));
      flip.disabled = false;
    }
  }, 'button primary');
  controls.append(flip);
  if (drill) controls.append(link('返回公式卡', `/formula/${encodeURIComponent(id)}`, {}, 'button'));
  else if (extractRoute(from)) controls.append(el('a', { href: from, class: 'button' }, '返回目录'));
  return el('div', {}, navigation, heading(drill ? '公式专项' : '公式卡', '候选资料 · 可选自评'),
    el('article', { class: 'study-card' }, textMath(prompt.prompt),
      prompt.prompt_latex && formula(prompt.prompt_latex, true), controls, result));
}

export function formulaList(catalog, topic, events, finished) {
  const set = catalog.filter(x => !topic || x.topics.includes(topic));
  const input = el('input', { type: 'search', 'aria-label': '搜索公式', placeholder: '搜索公式名称' });
  const list = el('div');
  function draw() {
    const matches = set.filter(x => x.title.includes(input.value.trim()));
    list.replaceChildren(rows(matches.map(x => rowLink(x.title, `/formula/${encodeURIComponent(x.id)}`,
      undefined, undefined, { from: location.hash })), '没有匹配的公式。'));
  }
  input.addEventListener('input', draw);
  draw();
  const last=new Map([...events].filter(e=>e.type==='formula').sort((a,b)=>a.at.localeCompare(b.at)).map(e=>[e.target,e.value]));
  const round = el('div',{class:'actions'});
  for(const [caption, rating] of [['复习全部',''],['只练模糊','模糊'],['只练忘记','忘记']]){
    const keys=set.filter(c=>!rating || last.get(c.id)===rating).map(c=>c.id);
    const begin=button(caption+' · '+keys.length,async()=>{
      const id=crypto.randomUUID();
      await recordEvent('deck',id,JSON.stringify(keys),'#/formulas');
      location.hash=href('/formula/'+encodeURIComponent(keys[0]),{deck:id});
    });
    begin.disabled=!keys.length;round.append(begin);
  }
  const completed=finished && events.filter(e=>e.type==='formula' && new URLSearchParams(e.route.split('?')[1]).get('deck')===finished);
  return el('div', {}, heading('公式卡', `${set.length} 张候选公式卡`, null, 'h2'), round,
    completed && message(['熟练','模糊','忘记'].map(v=>v+' '+completed.filter(e=>e.value===v).length).join(' · ')),
    el('div', { class: 'filters' }, input), list);
}

export function archiveDirectory(catalogs) {
  return el('div', {}, heading('待审核', '待归类、来源待核验及考纲边界的私有索引。'),
    rows(Object.entries(catalogs).map(([module, rowsForModule]) => {
      const count = rowsForModule.filter(x => x.state !== 'candidate' && x.kind === 'question').length;
      return rowLink(modules[module], `/questions/${module}`,
        module === 'seven_choose_five' ? '50 篇 AI 改编稿 · 暂停正式训练' : '查看待审核索引',
        countedText(count, '题'), { archive: '1' });
    })));
}
