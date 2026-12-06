import { mathTiers } from './math-tiers.mjs';
import { readResource } from './storage.mjs';
import { legacyExamShelf } from './legacy-exams.mjs';
import { mathTopicTiers } from './practice.mjs';
import { mathStageReferences } from './math-stage-references.mjs';
import { button, crumbs, definition, el, formula, heading, href, kindNames, link, message, modules, rowLink, rows,
  section, textMath, values } from './ui.mjs';

const encode = encodeURIComponent;
const formatNumber = value => value.toLocaleString('zh-CN');
const mathBanks = { ZY: '张宇 1000 题', LL: '李林 880 题', PE: '上海插班生历年真题', HUALI: '华东理工大学插班生真题' };

function start(module, scope, title) {
  return link('开始自练', `/questions/${module}`, { scope, title }, 'button primary');
}

function mathList(title, items, descriptor, path) {
  return section(title, rows(items.map(x =>
    rowLink(x.title, `${path}/${encode(x.id)}`, descriptor(x), `${formatNumber(x.count)} 题`))));
}

function mathDirectoryNav(trail) {
  const [parent, path, query] = trail.at(-2);
  return el('div', { class: 'math-directory-nav' },
    el('a', { class: 'math-up-link', href: href(path, query), title: `返回${parent}`,
      'aria-label': `返回上一层：${parent}` },
      el('span', { class: 'math-up-chevron', 'aria-hidden': 'true' }), '返回上一层'),
    crumbs(...trail));
}

function mathTrail(stage, chapter, topic, band) {
  const trail = [['首页', '/'], ['高等数学', '/math']];
  if (!chapter) return [...trail, [stage.title]];
  trail.push([stage.title, `/math/${encode(stage.id)}`]);
  if (!topic) return [...trail, [chapter.title]];
  trail.push([chapter.title, `/math/${encode(chapter.id)}`]);
  const byId = new Map(chapter.topics.map(t => [t.id, t]));
  const ancestors = [];
  for (let parent = byId.get(topic.parent_id); parent; parent = byId.get(parent.parent_id)) {
    ancestors.unshift([parent.title, `/math/${encode(parent.id)}`]);
  }
  return [...trail, ...ancestors, band ?
    [topic.title, `/math/${encode(topic.id)}`, {band}] : [topic.title]];
}

export async function mathPracticeFrame(ctx, content) {
  const {mathTopic, mathTier, mathQuestionTitle} = content.dataset;
  if (!mathTopic) return content;
  const stages = await readResource(ctx.active, 'directory', 'math');
  const stage = stages.find(s => s.chapters.some(c => c.topics.some(t => t.id === mathTopic)));
  const chapter = stage?.chapters.find(c => c.topics.some(t => t.id === mathTopic));
  const topic = chapter?.topics.find(t => t.id === mathTopic);
  if (!topic) return content;
  const trail = [...mathTrail(stage, chapter, topic, mathTier), [mathQuestionTitle]];
  return el('div', {class:'math-question-focus'}, mathDirectoryNav(trail), content);
}

function leafCount(topics) {
  const parents = new Set(topics.map(topic => topic.parent_id));
  return topics.filter(topic => !parents.has(topic.id)).length;
}


const mathViews = [
  ['practice', '开始自练', '/math'],
  ['formulas', '公式卡', '/formulas'],
  ['round', '二轮清单', '/round'],
  ['papers', '历年真题', '/past-papers'],
];

export function setMathView(shell, view) {
  shell.dataset.mathView = view;
  for (const item of shell.querySelectorAll('[data-math-view-link]')) {
    const current = item.dataset.mathViewLink === view;
    item.classList.toggle('primary', current);
    if (current) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
}

export async function mathHub(ctx, view, content, directory) {
  const stages = directory || await readResource(ctx.active, 'directory', 'math');
  const chapters = (stages || []).flatMap(stage => stage.chapters);
  const subtitle = stages ? `${stages.length} 个阶段 · ${chapters.length} 章 · ${leafCount(chapters.flatMap(c => c.topics))} 个叶级考点` : '';
  const nav = el('nav', { class: 'head-actions', 'aria-label': '高数工作区' }, mathViews.map(([id, label, route]) =>
    el('a', { class: 'button', href: href(route), 'data-math-view-link': id }, label)));
  const shell = el('div', { class: 'subject-hub math-hub' },
    heading('高等数学', subtitle, nav),
    el('div', {'data-math-panel':''}, content));
  setMathView(shell, view);
  return shell;
}

export function withMathScopes(catalog, stages, classification) {
  const locations = new Map();
  const titles = new Map();
  for (const stage of stages) for (const chapter of stage.chapters) {
    const topics = new Map(chapter.topics.map(topic => [topic.id, topic]));
    for (const topic of chapter.topics) {
      const scopes = new Set([topic.id, chapter.id, stage.id]);
      let parent = topics.get(topic.parent_id);
      while (parent && !scopes.has(parent.id)) {
        scopes.add(parent.id);
        parent = topics.get(parent.parent_id);
      }
      locations.set(topic.id, [...scopes]);
      titles.set(topic.id, topic.title);
    }
  }
  if (classification && (classification.version !== 1 || !Array.isArray(classification.decisions))) {
    throw new Error('高数精准分类资料格式无效。');
  }
  const decisions = classification && new Map(classification.decisions.map(item => [item.id, item]));
  const taskIds = new Map(classification?.taskGroups?.flatMap(group => group.ids.map(id => [id, group.taskId])) || []);
  const trainingBlocked = new Set(classification?.trainingBlockedIds || []);
  return catalog.map(row => {
    const decision = decisions?.get(row.id);
    const status = decision?.status || (decisions ? 'unreviewed' : undefined);
    const primary = decision?.primary_topic_id;
    const auxiliary = decision?.auxiliary_topic_ids || [];
    const topicIds = decisions
      ? status === 'in_scope' ? [...new Set([primary, ...auxiliary,
        ...(decision.parts || []).filter(part => part.status === 'in_scope').map(part => part.primary_topic_id)])] : []
      : [row.topicId, ...(row.auxiliaryTopicIds || [])];
    const syllabusScopeIds = [...new Set(topicIds.flatMap(id => locations.get(id) || []))];
    const excluded = status === 'out_of_scope';
    const blocked = trainingBlocked.has(row.id) || excluded;
    return {...row, ...(decisions && {mathClassificationStatus:status, mathTaskId:taskIds.get(row.id)}),
      ...(blocked && {submit:false, grade:false, state:'pending',
        reason:decision?.reason || row.reason || (excluded ? '考纲外归档，只供查阅。' : '质量待核，只供查阅。')}),
      ...(primary && {topicId:primary,topicName:titles.get(primary),auxiliaryTopicIds:auxiliary}),
      syllabusScopeIds, syllabusTopicIds:topicIds.filter(id => titles.has(id)),
      syllabusTopicNames:topicIds.map(id => titles.get(id)).filter(Boolean)};
  });
}

export async function mathCourse(ctx, id, query) {
  const stages = await readResource(ctx.active, 'directory', 'math');
  const books = await ctx.catalog('math');
  const catalog = books.filter(q => q.kind === 'question' && q.state === 'candidate');
  const grouped = new Map();
  for (const row of catalog) {
    for (const key of row.syllabusScopeIds) {
      if (!grouped.has(key)) grouped.set(key, new Map());
      const entries = grouped.get(key);
      const task = row.mathTaskId || row.id;
      if (!entries.has(task) || row.id === task) entries.set(task, row);
    }
  }
  const withCounts = list => list.map(n => ({ ...n, count: grouped.get(n.id)?.size || 0 }));
  const stage = stages.find(s => s.id === id || s.chapters.some(c => c.id === id || c.topics.some(t => t.id === id)));
  const chapter = stage?.chapters.find(c => c.id === id || c.topics.some(t => t.id === id));
  const topic = chapter?.topics.find(t => t.id === id);
  if (id && !stage) return message('这个知识点不在当前目录中。', 'warn');
  if (!stage) {
    const originalShelf = await legacyExamShelf(ctx.active);
    const topics = stages.flatMap(s => s.chapters.flatMap(c => c.topics.map(t => ({ ...t, chapter: c.title }))));
    const search = el('input', { type: 'search', placeholder: '搜索知识点', 'aria-label': '搜索数学知识点' });
    const found = el('div', { hidden: true });
    const directory = mathList('学习阶段', withCounts(stages), s =>
      `${s.chapters.length} 章 · ${leafCount(s.chapters.flatMap(c => c.topics))} 个叶级考点`, '/math');
    search.addEventListener('input', () => {
      const needle = search.value.trim().toLocaleLowerCase();
      found.hidden = !needle;
      directory.hidden = Boolean(needle);
      if (!needle) return;
      const matches = topics.filter(t => [t.title, t.source_text, ...(t.search_tags || [])]
        .some(v => String(v).toLocaleLowerCase().includes(needle)));
      found.replaceChildren(rows(withCounts(matches).map(t => rowLink(t.title, `/math/${encode(t.id)}`,
        t.chapter, `${formatNumber(t.count)} 题`)), '没有匹配的知识点。'));
    });
    const sources = [...new Set(books.map(q => q.source_bank).filter(Boolean))];
    const shelves = sources.map(source => {
      const grouped = new Map();
      for (const q of books.filter(q => q.source_bank === source)) {
        const chapter = q.original_chapter || '原书章节待核';
        grouped.set(chapter, (grouped.get(chapter) || 0) + 1);
      }
      return el('details', {class:'book-shelf'}, el('summary',{},mathBanks[source] || source),
        rows([...grouped].map(([chapter,count]) => rowLink(chapter,'/questions/math','',count+' 题',
          { scope:'sourcebook:'+JSON.stringify([source,chapter]), title:chapter }))));
    });
    const panel = el('div', {},
      el('div',{class:'filters'},search,link('复核总档','/math-audit-archive',{},'button')),el('div',{class:'subject-columns'},el('div',{},directory,found),
        section('按原书学习',shelves,originalShelf)));
    return mathHub(ctx, 'practice', panel, stages);
  }
  const current = topic || chapter || stage;
  const nav = mathTrail(stage, chapter, topic);
  const linked = grouped.get(current.id) || new Map();
  const count = linked.size;
  if (!topic) {
    const directory = chapter
      ? mathList('知识点', withCounts(chapter.topics.filter(t => t.parent_id === chapter.id)), () => '', '/math')
      : mathList('章节', withCounts(stage.chapters), c => `${leafCount(c.topics)} 个叶级考点`, '/math');
    return mathHub(ctx, 'practice', el('div', {}, mathDirectoryNav(nav),
      heading(current.title, !chapter && `${formatNumber(count)} 道候选自练题`, null, 'h2'), directory), stages);
  }

  const children = chapter.topics.filter(t => t.parent_id === topic.id);
  const references = mathStageReferences(topic.id, ctx.active?.hash, books);
  const formulaCards = (await ctx.catalog('formula')).filter(f => f.topics.includes(topic.id));
  return mathHub(ctx, 'practice', el('div', {}, mathDirectoryNav(nav), heading(topic.title, `${formatNumber(count)} 道题`,
    formulaCards.length > 0 && el('div', { class: 'head-actions' },
      link('公式卡', '/formulas', { topic: topic.id }, 'button')), 'h2'),
    topic.source_text && topic.source_text !== topic.title && definition('考纲条目', topic.source_text),
    children.length > 0 && mathList('子知识点', withCounts(children), () => '', '/math'),
    mathTopicTiers(books, topic.id, query, ctx.events),
    references.length > 0 && el('details',{class:'book-shelf'},
      el('summary',{},'分层补充 · 只读 · '+references.length+' 题'),
      mathTiers.flatMap(tier=>{
        const matches = references.filter(row=>row.tier===tier.id);
        return matches.length ? [section(tier.label, rows(matches.map(row=>rowLink(row.label,row.path,
          '', '只读', row.type === 'bank' ? {stageReference:topic.id} : undefined))))] : [];
      })),
    formulaCards.length > 0 && section('相关公式卡', rows(formulaCards.map(x => rowLink(x.title,
      `/formula/${encode(x.id)}`, undefined, undefined, { from: location.hash }))))), stages);
}

export async function economicsCourse(ctx) {
  const choice = await ctx.catalog('economics_choice');
  const definitionQuestions = await ctx.catalog('economics_definition');
  function questionModule(mod, catalog) {
    const count = catalog.filter(x => x.state === 'candidate').length;
    return rowLink(modules[mod], `/questions/${mod}`, `${count} 道候选自练题`, `${catalog.length} 题`);
  }
  return el('div',{class:'subject-hub economics-hub'},heading('经济学','高鸿业《西方经济学》第八版 · 微观与宏观'),
    el('div',{class:'subject-columns'},section('教材', rows([
      rowLink('微观经济学', '/book/micro', 'V0.47.0 · 教材学习候选'),
      rowLink('宏观经济学', '/book/macro', 'V0.87.0 草稿 · 教材学习候选'),
    ])),
    section('自练题库', rows([questionModule('economics_choice', choice), questionModule('economics_definition', definitionQuestions)]))));
}

export async function englishCourse(ctx) {
  const exercise = async module => {
    const list = await ctx.catalog(module);
    const passages = list.filter(r => r.kind === 'passage');
    const active = passages.filter(r => r.state === 'candidate').length;
    return rowLink(modules[module], `/questions/${module}`, `${active} 篇文章可自练`,
      `${passages.length} 篇 · ${list.length - passages.length} 题`);
  };
  return el('div',{class:'subject-hub english-hub'},heading('英语','六级选词填空与仔细阅读'),
    el('div',{class:'subject-columns'},section('专项练习',rows(await Promise.all(['word_bank','careful_reading'].map(exercise)))),
    section('考试专项',el('dl',{class:'exam-coverage'},[
      ['听力 · 35 分','本版尚未接入听力训练材料。'],
      ['仔细阅读 · 20 分','按原文和小题练习。'],['选词填空 · 15 分','按篇选词，可逐空或整篇提交。'],
      ['七选五 · 15 分','可练 0 篇。50 篇候选材料仍待审核。'],['作文 · 15 分','本版尚未接入作文题库。'],
    ].map(([title,note])=>el('div',{},el('dt',{},title),el('dd',{},note)))))));
}

function figurePlot(plot, title) {
  if (!plot || !plot.x_range || !plot.y_range || !Array.isArray(plot.points) || plot.points.length < 2) return null;
  const [minX, maxX] = plot.x_range;
  const [minY, maxY] = plot.y_range;
  if (![minX, maxX, minY, maxY].every(Number.isFinite) || !(maxX > minX && maxY > minY) ||
      !plot.points.every(p => Number.isFinite(p[plot.x]) && Number.isFinite(p[plot.y]))) return null;
  const canvas = el('canvas', { width: 640, height: 384, role: 'img',
    'aria-label': `${title}，横轴 ${plot.x}，纵轴 ${plot.y}` });
  const redraw = () => {
    const c = canvas.getContext('2d');
    if (!c) return;
    const fg = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#1a2725';
    const stroke = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#136553';
    const x = v => 57 + 538 * (v - minX) / (maxX - minX);
    const y = v => 327 - 277 * (v - minY) / (maxY - minY);
    c.clearRect(0, 0, 640, 384);
    c.lineWidth = 2;
    c.strokeStyle = fg;
    c.fillStyle = fg;
    c.font = '20px system-ui';
    c.beginPath(); c.moveTo(57, 45); c.lineTo(57, 327); c.lineTo(600, 327); c.stroke();
    c.fillText(plot.x, 603, 331);
    c.fillText(plot.y, 46, 37);
    c.font = '16px system-ui';
    c.fillText(String(minX), 49, 353);
    c.fillText(String(maxX), 570, 353);
    c.fillText(String(maxY), 25, 54);
    c.strokeStyle = stroke;
    c.lineWidth = 4;
    c.beginPath();
    plot.points.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](x(p[plot.x]), y(p[plot.y])));
    c.stroke();
    c.fillStyle = stroke;
    for (const p of plot.points) {
      const px = x(p[plot.x]), py = y(p[plot.y]);
      c.beginPath();
      c.arc(px, py, 4, 0, 2 * Math.PI);
      c.fill();
      if (p.label) c.fillText(p.label, px + 9, py - 8);
    }
  };
  setTimeout(redraw, 0);
  return el('figure', { class: 'plot' }, canvas, el('figcaption', {}, '按现有教材标示数据重绘。'),
    el('details', {}, el('summary', {}, '图形数据'), textMath(plot.points.map(x =>
      `${x.label || ''}（${plot.x} = ${x[plot.x]}，${plot.y} = ${x[plot.y]}）`).join('\n'))));
}

function sourceLines(item) {
  const items = item.locations || [];
  const unique = new Set(items.map(location => [
    location.printed_page != null && `教材 ${location.printed_page} 页`,
    location.pdf_page != null && `PDF ${location.pdf_page} 页`, location.locator,
  ].filter(Boolean).join(' · ')).filter(Boolean));
  if (item.printed_page != null) unique.add(`教材 ${item.printed_page} 页`);
  if (item.pdf_page != null) unique.add(`PDF ${item.pdf_page} 页`);
  return [...unique];
}

function table(item) {
  if (!Array.isArray(item.columns) || !Array.isArray(item.rows)) return null;
  return el('div', { class: 'table-wrap' }, el('table', {},
    el('thead', {}, el('tr', {}, item.columns.map(x => el('th', { scope: 'col' }, typeof x === 'object' ? x.label || x.name || x.key : x)))),
    el('tbody', {}, item.rows.map(x => el('tr', {}, (Array.isArray(x) ? x : item.columns.map(c =>
      x[typeof c === 'object' ? c.key || c.id || c.name : c])).map(x => textMath(x, 'td')))))));
}

function noteTitle(row) {
  return row.title || row.source_index || (row.original_number && `图 ${row.original_number}`) ||
    kindNames[row.kind] || '教材资料';
}

function knowledgeBody(item) {
  const fields = [
    ['概念与定义', item.definition], ['教材摘要', item.summary !== item.definition ? item.summary : null],
    ['术语', item.terms], ['前提假设', item.assumptions], ['适用条件', item.conditions],
    ['变量与符号', item.variables], ['推导步骤', item.derivation_steps], ['特殊情况', item.special_cases],
    ['坐标轴', [item.x_axis && `横轴 ${item.x_axis}`, item.y_axis && `纵轴 ${item.y_axis}`].filter(Boolean)],
    ['曲线', item.curves], ['均衡与交点', [...values(item.equilibria), ...values(item.intersections)]],
    ['曲线移动', [...values(item.shifts), ...values(item.movements)]], ['阴影区域', item.shaded_regions],
    ['结论', item.conclusions], ['经济含义', item.meaning], ['已有算例', item.example],
    ['易错点', item.common_errors], ['教材习题', item.source_index],
    ['教材页码与位置', sourceLines(item)],
  ];
  return el('article', { class: 'study-card textbook-card' },
    item.latex && formula(item.latex, true),
    item.kind === 'figures' && (figurePlot(item.plot, noteTitle(item)) ||
      message('此图按已收录的坐标、曲线和经济含义阅读。')),
    item.kind === 'tables' && table(item),
    fields.map(([label, value]) => definition(label, value)),
    !sourceLines(item).length && message('当前条目缺少可核对的教材页码。', 'warn'));
}

const bookNames = { micro: '微观经济学', macro: '宏观经济学' };

function catalogForChapter(list, node) {
  const found = node.id.match(/\.c(\d+)$/);
  if (!found) return [];
  const number = Number(found[1]);
  return list.filter(x => {
    const chapterMatch = x.chapter?.match(/^第\s*(\d+)\s*章/);
    return x.unit === (node.id.includes('.micro.') ? '微观经济学' : '宏观经济学') && chapterMatch && Number(chapterMatch[1]) === number && x.state === 'candidate';
  });
}

async function chapterActions(ctx, node) {
  if (node.kind !== 'chapter') return null;
  const actions = [];
  for (const module of ['economics_choice', 'economics_definition']) {
    const match = catalogForChapter(await ctx.catalog(module), node);
    const chapterNumber = node.id.match(/\.c(\d+)$/)?.[1];
    if (match.length && chapterNumber) actions.push(link(`自练 · ${module === 'economics_choice' ? '选择' : '名词解释'} ${match.length} 题`,
      `/questions/${module}`, { scope: 'bookchapter:' + (node.id.includes('.micro.') ? '微观经济学' : '宏观经济学') + ':' + Number(chapterNumber), title: node.title }, 'button'));
  }
  return actions.length ? el('div', { class: 'head-actions' }, actions) : null;
}

export async function bookCourse(ctx, domain, nodeId, itemId) {
  if (!bookNames[domain]) return message('未找到这本教材。', 'warn');
  const [dir, version] = await Promise.all([
    readResource(ctx.active, 'directory', domain), readResource(ctx.active, 'directory', domain + '-version'),
  ]);
  const index = new Map(dir.map(n => [n.id, n]));
  const book = dir.find(n => n.kind === 'book');
  const childrenByParent = new Map();
  for (const entry of dir) {
    if (!childrenByParent.has(entry.parent_id)) childrenByParent.set(entry.parent_id, []);
    childrenByParent.get(entry.parent_id).push(entry);
  }
  for (const siblings of childrenByParent.values()) siblings.sort((a, b) => (a.order || 0) - (b.order || 0));
  const childrenOf = entry => childrenByParent.get(entry.id) || [];
  function flatten(entry) {
    return [entry, ...childrenOf(entry).flatMap(flatten)];
  }
  const path = `/book/${domain}`;
  const node = nodeId ? index.get(nodeId) : book;
  if (!node) return message('此章或小节不在教材学习目录。', 'warn');
  const ordered = [];
  for (let current = node; current; current = index.get(current.parent_id)) ordered.unshift(current);
  const navigation = [['首页', '/'], ['经济学', '/econ'], ...ordered.map(n =>
    [n.kind === 'book' ? bookNames[domain] : n.title, itemId || n !== node ?
      n.kind === 'book' ? path : path + '/' + encode(n.id) : undefined])];
  if (itemId) {
    const item = await readResource(ctx.active, 'knowledge', itemId);
    if (!item || item.section_id !== node.id) return message('此教材记录不在当前目录。', 'warn');
    const attached = await Promise.all((item.links || []).map(id => readResource(ctx.active, 'knowledge', id).catch(() => undefined)));
    navigation.push([kindNames[item.kind] || '资料']);
    return el('div', {}, crumbs(...navigation), heading(noteTitle(item),
      (kindNames[item.kind] || '教材资料') + (domain === 'macro' ? ' · 宏观草稿' : ' · 教材学习候选')),
    knowledgeBody(item), attached.some(Boolean) ? section('配套教材内容', rows(attached.filter(Boolean).map(x =>
      rowLink(noteTitle(x), `${path}/${encode(x.section_id)}/${encode(x.id)}`, kindNames[x.kind])))) : '');
  }
  const hasDirectory = node.kind === 'book' || node.kind === 'chapter';
  const children = hasDirectory ? childrenOf(node) : [];
  async function readEntries(entry) {
    const owners = ['book', 'chapter'].includes(entry.kind) ? [entry] : flatten(entry);
    const groups = await Promise.all(owners.map(async owner => {
      const records = await readResource(ctx.active, 'section', owner.id) || [];
      return records.map(record => ({ ...record, ownerId: owner.id }));
    }));
    return groups.flat();
  }
  const entries = await readEntries(node);
  const readPath = location.hash.split('?')[0].slice(1);
  const params = new URLSearchParams(location.hash.split('?')[1]);
  if (params.has('read') && entries.length) {
    const offset = Math.min(entries.length-1,Math.max(0, parseInt(params.get('read'),10) || 0));
    const group = entries.slice(offset,offset+6);
    const contents = await Promise.all(group.map(row => readResource(ctx.active,'knowledge',row.id)));
    const linear = [book, ...childrenOf(book).flatMap(chapter => [chapter, ...childrenOf(chapter)])];
    const readerNode = [...ordered].reverse().find(entry => linear.includes(entry));
    async function adjacent(delta) {
      for (let pos=linear.indexOf(readerNode)+delta;pos>=0 && pos<linear.length;pos+=delta) {
        const next=linear[pos];
        const local=await readEntries(next);
        if (local?.length) {
          return link(delta>0?'下一节':'上一节',path+'/'+encode(next.id),
            {read:delta>0?0:Math.floor((local.length-1)/6)*6},'button');
        }
      }
      return null;
    }
    const chapter = ordered.find(n=>n.kind==='chapter');
    const siblingLinks=(chapter?[chapter, ...childrenOf(chapter)]:childrenOf(book)).map(n=>{
      const a=link(n.title,path+'/'+encode(n.id),{read:0},'outline-link');
      if(n===readerNode)a.setAttribute('aria-current','location');
      a.dataset.depth=n.kind;
      return a;
    });
    const outline=el('nav',{'aria-label':'教材阅读目录',class:'reader-outline'},
      el('h2',{},chapter?.title || bookNames[domain]),link('全书目录',path),siblingLinks);
    const previous=offset>0 ? link('上一组',readPath,{read:Math.max(0,offset-6)},'button') : await adjacent(-1);
    const next=offset+6<entries.length ? link('继续阅读',readPath,{read:offset+6},'button primary') : await adjacent(1);
    return el('div',{},crumbs(...navigation),el('div',{class:'reader-layout'},outline,
      el('div',{class:'book-reader'},heading(node.title,bookNames[domain]),
        link('章节目录',path,{},'button compact-outline'),
        contents.map(item=>el('section',{},el('h2',{},noteTitle(item)),knowledgeBody(item))),
        chapter && await chapterActions(ctx,chapter),el('nav',{class:'actions','aria-label':'阅读翻页'},previous,next))));

  }
  const fullSearch = el('input',{type:'search',placeholder:'术语、公式或教材正文','aria-label':'全书检索'});
  const hits = el('div',{class:'book-hits'});
  async function searchBook(event) {
    event.preventDefault();
    const needle = fullSearch.value.trim().toLocaleLowerCase();
    if (!needle) return hits.replaceChildren();
    const matches = [];
    hits.textContent = '正在检索本机教材…';
    try {
      for (const key of await readResource(ctx.active,'directory',domain+'-search') || []) {
        const batch = await readResource(ctx.active,'book-search',key);
        matches.push(...batch.filter(row => row[3].includes(needle)));
      }
      if (needle !== fullSearch.value.trim().toLocaleLowerCase()) return;
      let shown = 0;
      hits.replaceChildren(el('p',{},matches.length+' 条匹配'));
      function more() {
        const items = matches.slice(shown,shown+25);
        shown += items.length;
        hits.append(rows(items.map(([id,sid,title]) => rowLink(title,path+'/'+encode(sid)+'/'+encode(id),index.get(sid)?.title))));
        if (shown<matches.length) {
          const next = button('更多结果',()=>{next.remove();more();});
          hits.append(next);
        }
      }
      if (matches.length) more();
    } catch(e) { hits.textContent = e.message; }
  }
  const actions = await chapterActions(ctx, node);
  const search = el('input', { type: 'search', placeholder: '搜索本层标题或术语', 'aria-label': '搜索教材目录' });
  const list = el('div');
  let page = 0;
  function draw() {
    const text = search.value.trim().toLocaleLowerCase();
    const nodes = children.filter(x => x.title.toLocaleLowerCase().includes(text));
    const matching = entries.filter(x => `${x.title} ${x.search}`.toLocaleLowerCase().includes(text));
    const pageSize = hasDirectory ? 30 : Math.max(1, matching.length);
    const pages = Math.max(1, Math.ceil(matching.length / pageSize));
    page = Math.max(0, Math.min(page, pages - 1));
    const directory = nodes.map(n => rowLink(n.kind === 'chapter' ? `第 ${n.order} 章　${n.title}` : n.title,
      `${path}/${encode(n.id)}`, n.printed_start != null ? `教材 ${n.printed_start} 页` : ''));
    const items = matching.slice(page * pageSize, (page + 1) * pageSize).map(k =>
      rowLink(k.title, `${path}/${encode(k.ownerId)}/${encode(k.id)}`, kindNames[k.kind]));
    const pager = el('div', { class: 'actions pager' },
      el('button', { class: 'button', type: 'button', disabled: page === 0, onclick: () => { page--; draw(); } }, '上一页'),
      `${page + 1} / ${pages}`,
      el('button', { class: 'button', type: 'button', disabled: page + 1 >= pages, onclick: () => { page++; draw(); } }, '下一页'));
    list.replaceChildren(directory.length ? section(node.kind === 'book' ? '章节目录' : '小节目录', rows(directory)) : '',
      items.length ? rows(items) : '', items.length && pages > 1 ? pager : '',
      !directory.length && !items.length ? message(text ? '没有匹配的教材资料。' : '暂无教材摘要。') : '');
  }
  search.addEventListener('input', () => { page = 0; draw(); });
  draw();
  return el('div', {}, crumbs(...navigation),
    heading(node.kind === 'book' ? bookNames[domain] : node.title,
      node.kind === 'book' ? `第八版 · V${version.replace('-draft', '')}${domain === 'macro' ? ' 草稿' : ' 候选'}` :
        [node.printed_start != null ? `教材 ${node.printed_start} 页起` : null,
          node.body_status !== 'processed' ? '覆盖待补全' : '已收录教材摘要'].filter(Boolean).join(' · '), actions),
    node.kind === 'book' && el('form',{class:'book-search',onsubmit:searchBook},fullSearch,el('button',{class:'button primary'},'检索全书'),hits),
    entries.length > 0 && link('连续阅读本节',readPath,{read:0},'button primary'),
    (children.length || entries.length) && el('div', { class: 'filters' }, search), list);
}
