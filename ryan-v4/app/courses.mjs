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

function mathUp(parent, path, query) {
  return el('a', { class: 'math-up-link', href: href(path, query), title: `返回${parent}`,
    'aria-label': `返回：${parent}` },
    el('span', { class: 'math-up-chevron', 'aria-hidden': 'true' }), '返回');
}

function mathDirectoryNav(trail) {
  const [parent, path, query] = trail.at(-2);
  return el('div', { class: 'math-directory-nav' }, mathUp(parent, path, query), crumbs(...trail));
}

function mathTrail(stage, topic, band) {
  const trail = [['首页', '/'], ['高等数学', '/math'], [stage.title, `/math/${encode(stage.id)}`]];
  return [...trail, band ? [topic.title, `/math/${encode(topic.id)}`, {band}] : [topic.title]];
}

export async function mathPracticeFrame(ctx, content) {
  const {mathTopic, mathTier, mathQuestionTitle} = content.dataset;
  if (!mathTopic) return content;
  const stages = await readResource(ctx.active, 'directory', 'math');
  const stage = stages.find(s => s.chapters.some(c => c.topics.some(t => t.id === mathTopic)));
  const chapter = stage?.chapters.find(c => c.topics.some(t => t.id === mathTopic));
  const topic = chapter?.topics.find(t => t.id === mathTopic);
  if (!topic) return content;
  const trail = [...mathTrail(stage, topic, mathTier), [mathQuestionTitle]];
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
    const completeStages = withCounts(stages).map(stage => {
      const ids=new Set();
      for(const topic of stage.chapters.flatMap(c=>c.topics))
        for(const ref of mathStageReferences(topic.id,ctx.active?.hash,books)) ids.add(ref.id);
      return {...stage,count:stage.count+ids.size};
    });
    const directory = mathList('学习阶段', completeStages, s =>
      `${leafCount(s.chapters.flatMap(c => c.topics))} 个知识点`, '/math');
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
      el('div',{class:'subject-columns'},directory,section('按原书学习',shelves,originalShelf)));
    return mathHub(ctx, 'practice', panel, stages);
  }
  const topics = stage.chapters.flatMap(c => c.topics);
  const parents = new Set(topics.map(t => t.parent_id));
  const leaves = topics.filter(t => !parents.has(t.id));
  const referencesFor = id => mathStageReferences(id, ctx.active?.hash, books);
  const questionCount = (id, refs) => (grouped.get(id)?.size || 0) + refs.length;
  // Legacy chapter and parent-topic links still resolve to the complete stage list.
  // The public navigation itself now has no chapter layer.
  if (!topic || parents.has(topic.id)) {
    return el('div',{class:'math-stage-directory','aria-label':stage.title},
      el('nav',{class:'math-directory-nav','aria-label':'返回'},mathUp('高等数学','/math')),
      rows(leaves.map(t=>rowLink(t.title,`/math/${encode(t.id)}`,undefined,
        `${formatNumber(questionCount(t.id,referencesFor(t.id)))} 题`))));
  }

  const references = referencesFor(topic.id);
  return el('div',{class:'math-topic-directory'},
    el('nav',{class:'math-directory-nav','aria-label':'返回'},mathUp(stage.title,`/math/${encode(stage.id)}`)),
    heading(topic.title,`${formatNumber(questionCount(topic.id,references))} 道题`,null,'h2'),
    mathTopicTiers(books, topic.id, query, ctx.events),
    references.length > 0 && el('details',{class:'book-shelf'},
      el('summary',{},'分层补充 · 只读 · '+references.length+' 题'),
      mathTiers.flatMap(tier=>{
        const matches = references.filter(row=>row.tier===tier.id);
        return matches.length ? [section(tier.label, rows(matches.map(row=>rowLink(row.label,row.path,
          '', '只读', row.type === 'bank' ? {stageReference:topic.id} : undefined))))] : [];
      })));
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
      rowLink('微观经济学', '/book/micro'),
      rowLink('宏观经济学', '/book/macro'),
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
  const dir = await readResource(ctx.active, 'directory', domain);
  if (!dir?.length) return message('教材目录暂不可用，请检查题库。','warn');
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
  const nodePath = entry => entry.kind === 'book' ? path : path+'/'+encode(entry.id);
  const params = new URLSearchParams(location.hash.split('?')[1]);
  const returnNode = ordered.find(entry => entry.id === params.get('from')) || node;
  const parent = index.get(node.parent_id);
  const back = itemId ? mathUp(returnNode.title,nodePath(returnNode)) : parent
    ? mathUp(parent.kind === 'book' ? bookNames[domain] : parent.title,nodePath(parent))
    : mathUp('经济学','/econ');
  if (itemId) {
    const item = await readResource(ctx.active, 'knowledge', itemId);
    if (!item || item.section_id !== node.id) return message('此教材记录不在当前目录。', 'warn');
    const attached = await Promise.all((item.links || []).map(id => readResource(ctx.active, 'knowledge', id).catch(() => undefined)));
    navigation.push([kindNames[item.kind] || '资料']);
    return el('div', {}, back, crumbs(...navigation), heading(noteTitle(item),kindNames[item.kind] || '教材资料'),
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
    return el('div',{},back,crumbs(...navigation),el('div',{class:'reader-layout'},outline,
      el('div',{class:'book-reader'},heading(node.title,bookNames[domain]),
        link('章节目录',path,{},'button compact-outline'),
        contents.map(item=>el('section',{},el('h2',{},noteTitle(item)),knowledgeBody(item))),
        chapter && await chapterActions(ctx,chapter),el('nav',{class:'actions','aria-label':'阅读翻页'},previous,next))));

  }
  const directory = children.map(child => rowLink(child.kind === 'chapter' ? `第 ${child.order} 章　${child.title}` : child.title,
    nodePath(child), child.printed_start != null ? `教材 ${child.printed_start} 页` : ''));
  const materials = entries.map(item => rowLink(item.title,
    `${path}/${encode(item.ownerId)}/${encode(item.id)}`,kindNames[item.kind],undefined,
    item.ownerId !== node.id ? {from:node.id} : undefined));
  return el('div',{class:'econ-book-directory'},back,
    heading(node.kind === 'book' ? bookNames[domain] : node.title),
    directory.length ? section(node.kind === 'book' ? '章节目录' : '本章目录',rows(directory)) : null,
    materials.length ? hasDirectory && directory.length
      ? el('details',{class:'book-shelf'},el('summary',{},node.kind === 'book' ? '教材补充资料' : '本章图表与资料'),rows(materials))
      : section('本节目录',rows(materials))
      : !directory.length ? message('暂无教材摘要。') : null);
}
