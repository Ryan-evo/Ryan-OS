import { readResource } from './storage.mjs';

export const modules = {
  math: '高等数学', economics_choice: '经济学选择题', economics_definition: '经济学名词解释',
  word_bank: '六级选词填空', careful_reading: '六级仔细阅读',
};
export const subjectPath = {
  math: '/math', economics_choice: '/econ', economics_definition: '/econ',
  word_bank: '/english', careful_reading: '/english',
};

export function distinctQuestionTasks(rows) {
  const seen = new Set();
  return rows.filter(row => {
    const key = row.mathTaskId || row.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
export const kindNames = {
  topics: '概念', content: '教材摘要', formulas: '公式与推导', figures: '图形',
  exercises: '教材习题索引', tables: '教材表格', relations: '知识点关系',
  single_choice: '单选题', multiple_choice: '多选题', fill_blank: '填空题', fill: '填空题',
  proof: '证明题', solution: '解答题', definition: '名词解释', word_bank: '选词填空',
};
export const questionLabel = type => kindNames[type] || type || '题目';

export function el(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value == null) continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return element;
}

export function href(path, query = {}) {
  const params = new URLSearchParams(Object.entries(query).filter(([, value]) => value !== undefined && value !== ''));
  return '#/' + path.replace(/^\//, '') + (params.size ? '?' + params : '');
}

export function link(text, path, query, css = '') {
  return el('a', { href: href(path, query), class: css }, text);
}

export function parentLink(parent, path, query) {
  return el('a', { class: 'math-up-link', href: href(path, query), title: `返回${parent}`,
    'aria-label': `返回：${parent}` },
    el('span', { class: 'math-up-chevron', 'aria-hidden': 'true' }), '返回');
}

export function button(text, cb, css = 'button') {
  const node = el('button', { type: 'button', class: css }, text);
  node.addEventListener('click', cb);
  return node;
}

export function crumbs(...items) {
  return el('nav', { 'aria-label': '当前位置', class: 'breadcrumbs' },
    ...items.map(([name, path, query], i) => [
      i ? el('span', { 'aria-hidden': true }, '›') : null,
      path ? link(name, path, query) : el('span', { 'aria-current': 'page' }, name),
    ]));
}

export function heading(title, description, extra, level = 'h1') {
  return el('header', { class: 'page-head' }, el('div', {}, el(level, {}, title),
    description && el('p', { class: 'muted' }, description)), extra);
}

export function message(text, kind = '') {
  return el('p', { class: `message ${kind}` }, text);
}

export function section(title, ...children) {
  return el('section', { class: 'section' }, el('h2', {}, title), ...children);
}

export function rowLink(title, path, caption, count, query) {
  return link([
    el('span', { class: 'row-title' }, title, caption && el('small', {}, caption)),
    el('span', { class: 'row-end' }, count === undefined ? null : count, el('span', { 'aria-hidden': true }, '›')),
  ], path, query, 'directory-row');
}

export function rows(children, empty = '暂无可显示内容。') {
  return children.length ? el('div', { class: 'rows' }, children) : message(empty);
}

const mathFailures = new Set();
let katex;
let rendererRequest;
export function prepareFormulaRenderer() {
  if (katex) return Promise.resolve();
  if (!rendererRequest) {
    rendererRequest = import('./vendor/katex/katex.mjs').then(module => {
      katex = module.default;
    }).catch(() => {
      // Preserve the existing readable TeX fallback and allow retry on the next route.
      rendererRequest = undefined;
    });
  }
  return rendererRequest;
}


export function formula(tex, displayMode = false) {
  const node = el(displayMode ? 'div' : 'span', { class: displayMode ? 'math-display' : 'math-inline' });
  try {
    katex.render(String(tex), node, { displayMode, trust: false, throwOnError: true, strict: 'ignore',
      maxExpand: 500, maxSize: 20, output: 'htmlAndMathml' });
  } catch {
    mathFailures.add(String(tex));
    node.classList.add('math-fallback');
    node.textContent = tex;
    node.setAttribute('title', '公式使用原记法显示');
  }
  return node;
}

export function textMath(value, tag = 'div') {
  const node = el(tag, { class: 'study-text' });
  const text = typeof value === 'string' ? value : value == null ? '' : String(value);
  const pattern = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\$)[^$\n]+?(?<!\\)\$)/g;
  let cursor = 0;
  for (const item of text.matchAll(pattern)) {
    const raw = item[0];
    node.append(text.slice(cursor, item.index));
    const wide = raw.startsWith('$$') || raw.startsWith('\\[');
    const length = raw.startsWith('$$') || raw.startsWith('\\') ? 2 : 1;
    node.append(formula(raw.slice(length, -length), wide));
    cursor = item.index + raw.length;
  }
  node.append(text.slice(cursor));
  return node;
}

export function values(value) {
  if (value == null || value === '') return [];
  return Array.isArray(value) ? value : [value];
}

function humanValue(x) {
  if (x == null) return '';
  if (typeof x !== 'object') return String(x);
  if (Array.isArray(x)) return x.map(humanValue).filter(Boolean).join('；');
  if (x.symbol && (x.meaning || x.definition)) return `${x.symbol} — ${x.meaning || x.definition}`;
  if (x.label && x.reason_zh) return `${x.label} · ${x.reason_zh}`;
  return Object.values(x).map(humanValue).filter(Boolean).join(' · ');
}

export function definition(label, value) {
  const list = values(value).map(humanValue).filter(Boolean);
  if (!list.length) return null;
  return el('div', { class: 'detail-field' }, el('h3', {}, label),
    list.length === 1 ? textMath(list[0]) : el('ul', {}, list.map(x => textMath(x, 'li'))));
}

function enlargeImage(url, title) {
  const image = el('img',{src:url,alt:title});
  const viewport = el('div',{class:'zoom-viewport',tabindex:0,'aria-label':'图像区域'},image);
  const zoom = el('input',{type:'range',min:100,max:300,step:25,value:100,'aria-label':'图像缩放'});
  const scale = el('output',{},'100%');
  zoom.addEventListener('input',()=>{
    image.style.width=zoom.value+'%';
    scale.value=zoom.value+'%';
  });
  const dialog=el('dialog',{class:'image-viewer','aria-label':title},viewport,
    el('div',{class:'zoom-controls'},zoom,scale,button('关闭图片',()=>dialog.close())));
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  dialog.showModal();
}
export function images(active, ids, lazy = false) {
  const list = el('div', { class: 'media' });
  function failure(id) {
    const warning = message('题图读取失败。', 'warn');
    warning.append(' ', button('重试题图', () => loadImage(id, warning)));
    return warning;
  }
  async function loadImage(id, placeholder) {
    const retry = placeholder?.querySelector('button');
    if (retry) retry.disabled = true;
    try {
      const alias = await readResource(active, 'image-map', id);
      const blob = await readResource(active, 'image', alias);
      if (!list.isConnected) return;
      if (!blob) throw new Error('Missing image');
      const url = URL.createObjectURL(blob);
      imageUrls.add(url);
      const open=el('button',{type:'button',class:'figure-preview','aria-label':'放大原题资料图',
        onclick:()=>enlargeImage(url,'原题资料图')});
      open.append(el('img', { src: url, alt: '原题资料图', loading: 'lazy',
        onerror: () => {
          imageUrls.delete(url);
          URL.revokeObjectURL(url);
          open.replaceWith(failure(id));
        } }));
      if (placeholder) placeholder.replaceWith(open);
      else list.append(open);
    } catch {
      if (list.isConnected && !placeholder) list.append(failure(id));
    } finally {
      if (retry) retry.disabled = false;
    }
  }
  async function load() {
    for (const id of ids) await loadImage(id);
  }
  if (!ids?.length) return null;
  if (!lazy) {
    setTimeout(load, 0);
    return list;
  }
  const details = el('details', {}, el('summary', {}, '查看原资料图片'), list);
  details.addEventListener('toggle', function openImage() {
    if (!details.open) return;
    details.removeEventListener('toggle', openImage);
    load();
  });
  return details;
}

const imageUrls = new Set();
export function releaseImages() {
  for (const viewer of document.querySelectorAll('dialog.image-viewer[open]')) viewer.close();
  for (const url of imageUrls) URL.revokeObjectURL(url);
  imageUrls.clear();
}

export function downloadJSON(payload, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  const a = el('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
