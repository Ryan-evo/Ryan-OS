import {entryCompleted,entryQuantity,entryTitle} from './task-rules.mjs';
import {questionEditPage} from './question-edit.mjs';
import {hasLegacyExams,legacyExamPage} from './legacy-exams.mjs';
import {publicHistory,publicHome,publicMathDirectory,publicPractice} from './public-study.mjs';
import {hasPersonalSession,personalSync,signInPersonal} from './personal-sync.mjs';
import {roundPage,pastPapersPage} from './math-extras.mjs';
import {searchPage} from './search.mjs';
import {attemptPage,progressPage} from './progress.mjs';
import {reviewPage} from './review-page.mjs';
import {dateOf} from './reward-dates.mjs';
import {nextSlot} from './review-state.mjs';
import {rewardStats} from './reward-rules.mjs';
import {planningPage,planningState} from './planning.mjs';
import {companionCard,rewardsPage} from './companion.mjs';
import {historyPage,training} from './sessions.mjs';
import { activeResources, backupLearning, cloudResources, getEvents, refreshResources, importStudyResources, offlineStatus,
  downloadPublicResources, onlineResources, pausePublicDownload, publicCachedBytes, publicDescriptor, publicDownloadState, publicOnline,
  readResource, resourceOverview, resetOnlineResources, recordEvent, previewBackup, restorePoint, rollbackLearning, restoreLearning } from './storage.mjs';
import { button, downloadJSON, el, heading, href, link, message, modules, releaseImages, rows, rowLink, section } from './ui.mjs';
import { bookCourse, economicsCourse, englishCourse, mathCourse, withMathScopes } from './courses.mjs';
import { formulaList, questionList, renderFormula, renderPractice } from './practice.mjs';

const main = document.getElementById('main');
const notice = document.getElementById('notice');
const localPackage = document.documentElement.dataset.local === 'true';
const publicWorkspace = document.documentElement.dataset.public === 'true';
const publicBankSummary = JSON.parse(document.documentElement.dataset.publicBank || 'null');
const workspaceKey=publicWorkspace?'ryan-os-v4-public':'ryan-os-v4';
const appKey = workspaceKey+'-appearance';
const scrollPositions = new Map();
let sequence = 0;
let renderedHash = '';
let installed;
const serviceWorkers = navigator.serviceWorker;
const shellRegistration = serviceWorkers?.register('./sw.js', { scope: './', updateViaCache: 'none' })
  .then(() => ({}), error => ({ error }));
const catalogCache = new Map();
let catalogHash;

  if (['/repair', '/repair.html'].includes(location.pathname)) {
  history.replaceState(history.state, '', '/' + location.hash);
}

const installation = el('section',{class:'install-progress',hidden:true,'aria-label':'本机离线安装'});
const progressTitle=el('strong',{role:'status'});
const progressBar=el('progress',{'aria-label':'已回读资源字节'});
const progressSize=el('p',{class:'muted'});
const progressGroups=el('ul',{class:'install-groups'});
const groupRows=new Map();
const mib=bytes=>(bytes/1048576).toFixed(1)+' MiB';
installation.append(progressTitle,progressBar,progressSize,progressGroups);
main.before(installation);
window.addEventListener('ryan-install',async event=>{
  const {message,loaded,total,downloaded,fromCloud,group,checked,groupBytes,done}=event.detail;
  installation.hidden=false;
  progressTitle.textContent=message;
  if(total){
    progressBar.max=total;progressBar.value=loaded;
    progressSize.textContent=(publicWorkspace && !fromCloud?'本次读取 ':'本次下载 ')+mib(downloaded)+' · 已回读 '+mib(loaded)+' · 待准备 '+mib(total-loaded);
    if(!loaded && !group){groupRows.clear();progressGroups.replaceChildren();}
  }
  if(group){
    if(!groupRows.has(group)){const row=el('li');groupRows.set(group,row);progressGroups.append(row);}
    groupRows.get(group).textContent=group+' · '+mib(checked)+' / '+mib(groupBytes)+(checked===groupBytes?' · 已校验':'');
  }
  if(done){
    progressTitle.textContent='学习资料已校验，正在检查离线网页…';
    const shell = await checkOfflineShell();
    if (shell.ready) installation.hidden = true;
    else progressTitle.textContent=shell.message;
  }
});
let lastCheck = 0;
let cloudUpdateStatus = '';
function checkForUpdate() {
  if (localPackage || !navigator.onLine || Date.now() - lastCheck < 3600000 ||
      (publicWorkspace && (!cloudResources || installed?.resourceSource !== 'cloud'))) return;
  lastCheck = Date.now();
  if (cloudResources && lastCheck - Date.parse(installed.checkedAt) < 3600000) return;
  cloudUpdateStatus = '正在检查更新';
  const request = publicOnline ? publicDescriptor(true) : refreshResources(false,true);
  request.then(next => {
    if (publicOnline) {
      cloudUpdateStatus = next.hash === installed?.hash ? '已是最新版本' : '有新版可下载';
      return;
    }
    cloudUpdateStatus = next.hash === installed?.hash ? '已是最新版本' : '新版本已准备就绪';
    if (installed && (!installed.complete || next.hash !== installed.hash)) navigate();
  }).catch(() => { cloudUpdateStatus = '检查更新未完成'; });
}

function readTheme() {
  try { return localStorage.getItem(appKey) || 'auto'; } catch { return 'auto'; }
}

function setTheme(value) {
  document.documentElement.dataset.theme = ['dark', 'light'].includes(value) ? value : '';
  try { localStorage.setItem(appKey, value); } catch {}
}

setTheme(readTheme());
async function checkOfflineShell(repair = false) {
  if (!shellRegistration) return { message: '此浏览器无法保存离线网页。' };
  const controller = await new Promise(resolve => {
    const finish = value => {
      clearTimeout(timer);
      serviceWorkers.removeEventListener('controllerchange', onControllerChange);
      resolve(value);
    };
    const onControllerChange = () => {
      if (serviceWorkers.controller) finish({ worker: serviceWorkers.controller });
    };
    const timer = setTimeout(() => finish({}), 30000);
    serviceWorkers.addEventListener('controllerchange', onControllerChange);
    onControllerChange();
    shellRegistration.then(({ error }) => { if (error) finish({ error }); });
  });
  if (controller.error) return { message: '离线页面暂不可用。' + controller.error.message };
  if (!controller.worker) return { message: '离线网页仍在准备中。请保持应用打开，稍后再次检查。' };
  if (await cachedShell(controller.worker, repair)) return { ready: true };
  return { message: localPackage ? '离线网页校验失败。请启动本机安装程序后修复。' :
    '离线网页校验失败。请联网重新打开应用后重试。' };
}

function cachedShell(worker, repair = false) {
  if (!worker) return Promise.resolve(false);
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => { channel.port1.close(); resolve(false); }, 15000);
    channel.port1.onmessage = event => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(event.data?.complete === true);
    };
    worker.postMessage({ type: repair ? 'repair-shell-cache' : 'inspect-shell-cache' }, [channel.port2]);
  });
}

function setupFileInput(text, accept, handler) {
  const input = el('input', { type: 'file', accept, class: 'sr-only' });
  const label = el('label', { class: 'file-button button' }, input, el('span', {}, text));
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    input.disabled = true;
    label.setAttribute('aria-disabled', 'true');
    try { await handler(file); } finally {
      input.value = '';
      input.disabled = false;
      label.removeAttribute('aria-disabled');
    }
  });
  return { input, label };
}

function personalLogin() {
  const status=el('p',{role:'status'});
  const email=el('input',{type:'email',autocomplete:'username',required:true});
  const password=el('input',{type:'password',autocomplete:'current-password',required:true});
  const submit=el('button',{type:'submit',class:'button primary'},'登录并同步个人题库');
  const form=el('form',{},el('div',{class:'training-filters'},
    el('label',{},'个人账号邮箱',email),el('label',{},'密码',password)),submit,status);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    submit.disabled=true;
    try {
      status.textContent='正在验证个人账号…';
      const signingIn=signInPersonal(email.value.trim(),password.value);
      password.value='';
      await signingIn;
      status.textContent='正在下载和校验个人题库…';
      await refreshResources();
      await navigate();
    } catch(error) {
      status.textContent=error.message;
    } finally {
      submit.disabled=false;
    }
  });
  return form;
}

function publicDownloadControls(active) {
  const status = el('p',{role:'status',class:'muted'});
  const size = el('p',{class:'muted'},'正在读取离线下载大小…');
  const result = el('p',{role:'status',class:'install-result'});
  const check = button('检查离线就绪', () => inspect(true));
  const pause = button('暂停下载', () => {
    pausePublicDownload();
    updateButtons();
  });
  const download = button('下载完整题库供离线使用', async () => {
    const request = downloadPublicResources();
    result.textContent = '';
    updateButtons();
    try {
      if (await request) {
        if (result.isConnected) await navigate();
        return;
      }
      result.textContent = '已暂停。继续时会复用通过校验的分片。';
    } catch (error) {
      result.textContent = error.message + ' 可以继续在线做题，稍后重试下载。';
    } finally {
      updateButtons();
    }
    if (result.isConnected) inspect();
  });
  let availableSize = publicBankSummary?.size;
  let cached = 0;
  const partial = () => cached > 0 && (!active?.complete || cached < availableSize);

  function updateButtons() {
    const state = publicDownloadState();
    download.disabled = state !== 'idle';
    download.textContent = '下载完整题库供离线使用';
    if (state === 'idle' && partial()) download.textContent = '继续下载完整题库';
    pause.hidden = state === 'idle';
    pause.disabled = state !== 'running';
    pause.textContent = state === 'pausing' ? '正在暂停…' : '暂停下载';
  }

  let inspection = 0;
  async function inspect(repair = false) {
    const ticket = ++inspection;
    let online = false;
    let descriptor = publicBankSummary;
    if (navigator.onLine) {
      try {
        if (repair) resetOnlineResources();
        descriptor = await publicDescriptor();
        await onlineResources();
        online = true;
      } catch {}
    }
    const cachedBytes = descriptor ? await publicCachedBytes(descriptor).catch(() => 0) : 0;
    if (ticket !== inspection) return;
    availableSize = descriptor?.size;
    cached = cachedBytes;
    const onlineStatus = online ? '可在线使用' : '暂时无法获取资源';
    size.textContent = availableSize ? '完整题库约 ' + mib(availableSize) +
      (partial() ? ' · 本机已缓存 ' + mib(cached) : '') : '暂时无法获取预计下载大小';
    status.textContent = onlineStatus;
    updateButtons();
    if (partial()) status.textContent += ' · 已部分缓存';
    if (!active?.complete) return;
    status.textContent += ' · 正在检查离线就绪…';
    try {
      const verified = await offlineStatus();
      const shell = verified && await checkOfflineShell(repair);
      if (ticket !== inspection) return;
      status.textContent = shell?.ready ? '完整离线就绪' : onlineStatus + ' · ' +
        (shell?.message || '完整资源待修复，可重新下载。');
    } catch (error) {
      if (ticket === inspection) status.textContent = onlineStatus + ' · 无法检查离线状态。' + error.message;
    }
  }

  updateButtons();
  inspect();
  return el('div',{},size,status,el('div',{class:'actions'},download,pause,check),result);
}

async function settings() {
  const offline = el('p',{class:'muted',role:'status'});
  const installResult=el('p',{role:'status',class:'install-result'});
  async function updateCloud(force) {
    const previousHash = installed?.hash;
    const label = personalSync ? '个人' : '公开';
    installResult.textContent = '正在检查'+label+'学习资源…';
    try {
      const next = await refreshResources(force);
      cloudUpdateStatus = next.hash === previousHash ? '已是最新版本' : '新版本已准备就绪';
      lastCheck = Date.now();
      if (installed?.resourceSource !== 'file' && (!installed || installed.resourceSource === 'cloud')) await navigate();
      const status = document.querySelector('.install-result');
      if (status) status.textContent = force ? label+'资源已通过完整性校验。' :
        next.hash === previousHash ? label+'资源已是最新版本。' : label+'资源已准备就绪。';
    } catch (error) {
      installResult.textContent = error.message;
    }
  }
  const browserInstall=setupFileInput('选择完整学习资源文件','.ryanstudy,.bin,application/octet-stream',async file=>{
    installResult.textContent='正在核验并保存资料…';
    try{
      const active=await importStudyResources(file);
      installed=active;
      await navigate();
      const status=document.querySelector('.install-result');
      if(status)status.textContent='完整资料已安装。现在可打开三科学习中心。';
    }catch(error){installResult.textContent=error.message;}
  });
  const update = button('检查离线就绪', async () => {
    update.disabled = true;
    try {
      if (publicWorkspace && !installed && !cloudResources) {
        const shell = await checkOfflineShell();
        offline.textContent = shell.ready ? '高数知识点目录和三科公开练习已可离线使用。' : shell.message;
        return;
      }
      const count = await offlineStatus();
      if (!count) {
        offline.textContent = localPackage ? '学习资料校验失败。请启动本机安装程序后修复。' :
          (publicWorkspace && installed?.resourceSource !== 'cloud' ? '学习资料校验失败。请重新选择已授权的资源文件。' :
            '学习资料校验失败。请联网修复后再次检查。');
        return;
      }
      offline.textContent = '正在检查离线网页…';
      const shell = await checkOfflineShell();
      offline.textContent = shell.ready ? '完整离线学习已就绪。三科、双教材、答案与图形均已校验。' : shell.message;
      if (shell.ready) installation.hidden = true;
    } catch (error) {
      offline.textContent = '无法检查离线状态。' + error.message;
    } finally {
      update.disabled = false;
    }
  });
  const storageInfo = el('p',{class:'muted',role:'status'});
  const persist = button('申请保留本机数据',async()=>{
    try { await navigator.storage.persist(); await displayStorage(); }
    catch(error){ storageInfo.textContent=error.message; }
  });
  async function displayStorage(){
    const manager=navigator.storage;
    persist.hidden=!manager?.persist;
    const usage=await manager?.estimate?.();
    const durable=await manager?.persisted?.();
    const exported=localStorage.getItem(workspaceKey+'-last-export');
    storageInfo.textContent=[
      installed?.version && '资源版本 '+installed.version,
      installed?.checkedAt && '安装校验 '+new Date(installed.checkedAt).toLocaleString(),
      usage?.usage!=null && '本机占用约 '+(usage.usage/1048576).toFixed(1)+' MiB',
      '持久存储'+(durable===true?'已授权':durable===false?'未获授权':'状态不可用'),
      exported && '上次生成备份 '+new Date(exported).toLocaleString()
    ].filter(Boolean).join(' · ');
  }
  displayStorage().catch(error=>{storageInfo.textContent=error.message;});
  const backupStatus = el('p', { class: 'muted', role: 'status' });
  const exportButton = button('导出学习备份', async () => {
    try {
      const backup = await backupLearning(readTheme());
      downloadJSON(backup, `Ryan-OS-V4-学习备份-${new Date().toISOString().slice(0, 10)}.json`);
      localStorage.setItem(workspaceKey+'-last-export',backup.exportedAt);
      await displayStorage();
      backupStatus.textContent = `已生成含 ${backup.events.length} 条记录的备份。可手动保存到 iCloud Drive。`;
    } catch (error) {
      backupStatus.textContent = '导出失败。' + error.message;
    }
  });
  const backupInput = setupFileInput('恢复 V4 学习备份', 'application/json,.json', async file => {
    try {
      const preview = await previewBackup(file);
      const themeChanged = preview.appearance !== undefined && preview.appearance !== readTheme();
      if ((preview.added || themeChanged) && !confirm('即将合并 ' + preview.added + ' 条新记录，跳过 ' + preview.repeated + ' 条重复记录。'
        + (themeChanged ? '外观将恢复为备份中的设置。' : '') + '继续恢复？')) return;
      const count = await restoreLearning(file,readTheme());
      undo.hidden = !await restorePoint();
      if (themeChanged) {
        setTheme(preview.appearance);
        theme.value = preview.appearance;
      }
      backupStatus.textContent = count ? `已合并 ${count} 条学习记录。` : '备份已核对，没有新增记录。';
    } catch (error) {
      backupStatus.textContent = '恢复失败。' + error.message;
    }
  });
  const theme = el('select', { 'aria-label': '外观主题' }, [
    ['auto', '跟随系统'], ['light', '浅色'], ['dark', '深色'],
  ].map(([value, caption]) => el('option', { value }, caption)));
  theme.value = readTheme();
  theme.addEventListener('change', () => setTheme(theme.value));
  const undo=button('撤销上次备份恢复',async()=>{
    undo.disabled=true;
    try {
      const point=await restorePoint();
      if (!point) throw new Error('当前没有可撤销的恢复。');
      if (!confirm('将返回 '+new Date(point.at).toLocaleString()+' 导入前的学习记录和外观。继续前会先导出一份含后续作答的完整备份。')) return;
      const current=await backupLearning(readTheme());
      downloadJSON(current,'Ryan-OS-V4-撤销前备份-'+Date.now()+'.json');
      const oldTheme=await rollbackLearning(point,current.events);
      setTheme(oldTheme);theme.value=readTheme();
      undo.hidden=true;
      backupStatus.textContent='已返回导入前的学习记录和外观。';
    } catch(error) { backupStatus.textContent='撤销失败。'+error.message; }
    finally { undo.disabled=false; }
  });
  undo.hidden=!await restorePoint();
  const resources = publicWorkspace && !publicOnline ? await resourceOverview() : null;
  const classification = installed?.mathClassification;
  return el('div', {}, heading('设置', '学习备份与外观'),
    section('本机保存',storageInfo,persist,installed?.verifiedGroups &&
      el('details',{},el('summary',{},'查看分科校验记录'),el('ul',{},Object.entries(installed.verifiedGroups)
        .map(([group,bytes])=>el('li',{},group+' · 已回读 '+mib(bytes)))))),
    section('学习备份', el('div', { class: 'settings-card' },
      el('p', {}, '把导出的 JSON 存到 iCloud Drive，再从另一台设备恢复。'),
      el('div', { class: 'actions' }, exportButton, backupInput.label, undo), backupStatus)),
    publicWorkspace && section('学习资源', el('div',{class:'settings-card'},
      el('p',{},installed?.complete?'已保存 '+installed.counts.questions.toLocaleString('zh-CN')+' 道题 · '+installed.counts.passages+' 篇文章。':
        personalSync?'登录一次后，本设备自动下载完整个人资料。':
        publicOnline?'可直接在线做题。也可以下载完整题库供离线使用。':'三科原创练习可以直接使用。私人备用包可在这里恢复。'),
      personalSync && (!hasPersonalSession() || !installed) && personalLogin(),
      installed && el('p',{class:'muted'},'高等数学 '+installed.counts.modules.math+' · 经济学 '+(installed.counts.modules.economics_choice+installed.counts.modules.economics_definition)+' · 英语 '+(installed.counts.modules.word_bank+installed.counts.modules.careful_reading)+' 道题'),
      el('ul',{},
        el('li',{},'网站版本 '+(document.documentElement.dataset.release || '未记录')),
        el('li',{},'构建编号 '+(document.documentElement.dataset.version || '未记录')),
        el('li',{},'题库版本 '+(installed?.version || '未安装')),
        resources && el('li',{},'本地资源数据 '+mib(resources.bytes)),
        resources && cloudResources && el('li',{},'云端资源 '+(resources.cloudBytes == null?'尚未获取大小':mib(resources.cloudBytes))),
        el('li',{},classification ? '已归入考纲 '+classification.inScope+' 道 · 已复核 '+classification.reviewed+' / '+classification.total+
          ' 道 · 已有题目的叶级考点 '+classification.coveredLeaves+' / '+classification.leaves : '精准分类进度待接入'),
        el('li',{},installed?.checkedAt ? '最近完整校验 '+new Date(installed.checkedAt).toLocaleString('zh-CN') : '离线资源尚未完整校验'),
        cloudResources && el('li',{},cloudUpdateStatus || (navigator.onLine?'可在设置检查并下载新版':'离线，联网后检查更新'))),
      publicOnline && publicDownloadControls(installed),
      el('div',{class:'actions'},!personalSync && browserInstall.label,personalSync && hasPersonalSession() &&
        button('检查更新',()=>updateCloud(false)),
        personalSync && hasPersonalSession() && button('校验或修复个人资源',()=>updateCloud(true)),
        !publicOnline && (installed || !cloudResources) && update,
        installed && link('打开学习中心','/',{},'button primary')),
      personalSync && el('details',{},el('summary',{},'从备用安装包恢复'),browserInstall.label),
      installResult,offline)),
    !publicWorkspace && section('离线学习', el('div', { class: 'settings-card' }, update, button('检查更新或修复资料', async () => {
        try {
          await refreshResources(true);
          const shell = await checkOfflineShell(true);
          offline.textContent = shell.ready ? '离线资料和应用文件已修复并通过校验。' : shell.message;
          if (shell.ready) installation.hidden = true;
        } catch(e) { offline.textContent = e.message; }
      }), offline)),
    section('外观', el('div', { class: 'settings-card' }, el('label', { class: 'theme-field' }, '主题', theme))));
}

function subjectCard(title, symbol, count, tagline, path, color) {
  return link([el('span', { class: 'subject-symbol', 'aria-hidden': 'true' }, symbol),
    el('div',{class:'subject-copy'},el('h3', {}, title),el('p', {}, tagline),
      count != null && el('small', {}, count))], path, {}, `subject-card ${color}`);
}

async function home(ctx) {
  const counts=ctx.active?.counts || publicBankSummary?.counts;
  const state=planningState(ctx.events),today=dateOf();
  const recent=ctx.events.filter(e=>['view','submit','submit-assisted','formula','resume','draft','session','photo'].includes(e.type) &&
    typeof e.route === 'string' && /^#\/(practice|training|formula|book)\/[^?#]+/.test(e.route))
    .sort((a,b)=>b.at.localeCompare(a.at))[0];
  const resume=recent && (counts || publicOnline) ?
    el('a',{class:'button primary',href:recent.route},'继续上次学习') : null;
  const quick=link('快速开始','/questions/math',{},resume?'button':'button primary');
  const weekDate=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric',weekday:'long'}).format(new Date());
  const hero=el('header',{class:'desk-header'},
    el('div',{},el('p',{class:'desk-date'},weekDate),el('h1',{},'Ryan-OS'),el('p',{class:'desk-intro'},'2027 华东理工大学插班生 · 市场营销')),
    el('div',{class:'actions'},resume,quick,link('搜题','/search',{},'button')));
  const cards=el('div',{class:'subject-grid'},
    subjectCard('高等数学','∫',counts && counts.modules.math.toLocaleString()+' 题','考纲章节与公式卡','/math','math'),
    subjectCard('经济学','¥',counts && (counts.modules.economics_choice+counts.modules.economics_definition).toLocaleString()+' 题',
      '微观、宏观与教材','/econ','econ'),
    subjectCard('英语','Aa',counts && (counts.modules.word_bank+counts.modules.careful_reading).toLocaleString()+' 题',
      '六级阅读与选词填空','/english','english'));
  const attempts=Object.values(state.attempts).filter(a=>dateOf(a.submittedAt)===today).length;
  const due=Object.values(state.reviews).filter(r=>nextSlot(r)?.date<=today).length;
  const plan=state.plans[today]?.entries||[];
  const complete=plan.reduce((sum,entry)=>sum+entryCompleted(state,today,entry),0);
  const total=plan.reduce((sum,entry)=>sum+entryQuantity(entry),0);
  const summary=el('div',{class:'day-panel'},
    el('div',{class:'section-title'},el('h2',{},'今日学习'),link('安排学习','/plan',{},'text-action')),
    el('div',{class:'day-metrics'},
      link([el('strong',{},attempts),el('small',{},'今日作答')],'/progress'),
      link([el('strong',{},total?complete+' / '+total:'—'),el('small',{},'计划进度')],'/plan'),
      link([el('strong',{},due),el('small',{},'到期复练')],'/mistakes')),
    plan.length>0 && el('ul',{class:'day-entries'},plan.slice(0,3).map(entry=>el('li',{},entryTitle(state,entry)))),
    !plan.length && el('p',{class:'muted'},'今天还没有安排任务。'),
    state.settings.settings.reminderEnabled && el('p',{class:'day-reminder'},state.settings.settings.reminderText));
  const study=section('学习与复习',rows([
    rowLink('专项训练与模拟考试','/training'),rowLink('错题回炉','/mistakes'),rowLink('高数二轮清单','/round'),
    rowLink('学习记录','/history'),localPackage && rowLink('个人题库','/question-edit'),
  ]));
  const legacy = rowLink('考研原卷','/legacy-exams');
  if (publicOnline) {
    legacy.hidden = ctx.active ? true : !publicBankSummary?.legacyExams;
    if (ctx.active) hasLegacyExams(ctx.active).then(found => { legacy.hidden = !found; }).catch(() => {});
  } else {
    legacy.hidden = !await hasLegacyExams(ctx.active);
  }
  const resources=section('教材与真题',rows([
    rowLink('经济学教材','/econ'),rowLink('上海插班生真题','/past-papers'),legacy,
    rowLink('公式记忆卡','/formulas'),rowLink('离线资料与备份','/settings',ctx.active?.complete?'学习资料已安装':'查看本机状态'),
  ]));
  return el('div',{class:'home desk-home'},hero,
    el('section',{class:'section subjects'},
      el('div',{class:'section-title'},el('h2',{},'我的学科'),
        counts && el('span',{class:'muted'},counts.questions.toLocaleString('zh-CN')+' 道题 · '+counts.passages+' 篇文章')),cards),
    el('div',{class:'day-grid'},summary,companionCard(ctx.events,rewardStats(state,today,true),true)),
    el('div',{class:'desk-columns'},study,resources));
}

function getCatalog(active, module) {
  if (catalogHash !== active.hash) {
    catalogCache.clear();
    catalogHash = active.hash;
  }
  const key = active.hash + ':' + module;
  if (!catalogCache.has(key)) catalogCache.set(key, readResource(active, 'catalog', module).then(async rows => {
    if (module !== 'math' || !rows?.length) return rows || [];
    const [stages, classification] = await Promise.all([
      readResource(active, 'directory', 'math'), readResource(active, 'classification', 'math'),
    ]);
    return withMathScopes(rows, stages || [], classification);
  }).catch(error => {
    catalogCache.delete(key);
    throw error;
  }));
  return catalogCache.get(key);
}

async function page(ctx, path, query) {
  const [route, a, b, c] = path;
  if (publicWorkspace && route==='math-directory')return publicMathDirectory();
  if (publicWorkspace && route==='demo' && ['math','econ','english'].includes(a))return publicPractice(ctx,a);
  if (publicWorkspace && !publicOnline && !ctx.active){
    if (!route) return publicHome(ctx);
    if (route==='history')return publicHistory(ctx);
    if (['math','econ','english'].includes(route))return publicPractice(ctx,route);
    if (!['settings','plan','rewards','dogs'].includes(route))return el('div',{},heading('公开工作区'),link('前往公开练习','/'));
  }
  if (!route) return home(ctx);
  if (route === 'rewards' || route === 'dogs') return rewardsPage(ctx);
  if (route==='round') return roundPage(ctx);
  if (localPackage && route==='question-edit')return questionEditPage(ctx,a,b,query.get('mode'));
  if (route==='legacy-exams')return legacyExamPage(ctx,a,b);
  if (route==='past-papers') return pastPapersPage(ctx,a,query.get('focus'));
  if (route==='search') return searchPage(ctx,query);
  if (route==='progress') return progressPage(ctx);
  if (route==='attempt') return attemptPage(ctx,a);
  if (route==='review' && Object.hasOwn(modules,a)) return reviewPage(ctx,a,b);
  if (route === 'plan') return planningPage(ctx,a);
  if (route === 'training') return training(ctx,a);
  if (['history','mistakes'].includes(route)) return historyPage(ctx,route==='mistakes');
  if (route === 'settings') return settings(ctx);
  if (route === 'math') return mathCourse(ctx, a);
  if (route === 'econ') return economicsCourse(ctx);
  if (route === 'english') return englishCourse(ctx);
  if (route === 'book') return bookCourse(ctx, a, b, c);
  if (route === 'questions' && Object.hasOwn(modules, a)) {
    return questionList(await ctx.catalog(a), a, query.get('scope') || '', query, ctx.events);
  }
  if (route === 'practice' && Object.hasOwn(modules, a)) return renderPractice(ctx, a, b, c, query);
  if (route === 'formula') return renderFormula(ctx, a, b, query.get('from'), query.get('deck'));
  if (route === 'formulas') return formulaList(await ctx.catalog('formula'), query.get('topic'),ctx.events,query.get('done'));
  return el('div', {}, heading('没有找到这个页面'), link('返回首页', '/', {}, 'button primary'));
}

function sectionFor(route, module) {
  if (['practice', 'questions'].includes(route)) {
    return module === 'math' ? 'math' : module?.startsWith('economics') ? 'econ' : 'english';
  }
  if (route === 'book') return 'econ';
  if (['formula', 'formulas'].includes(route)) return 'math';
  return route || 'home';
}

async function navigate() {
  const ticket = ++sequence;
  const hash = location.hash.startsWith('#/') ? location.hash : '#/';
  const [section, ...rest] = hash.slice(2).split('?');
  const query = new URLSearchParams(rest.join('?'));
  const path = section.split('/').map(x => {
    try { return decodeURIComponent(x); } catch { return ''; }
  });
  if (renderedHash) scrollPositions.set(renderedHash, window.scrollY);
  if (renderedHash && renderedHash !== hash) notice.hidden = true;
  main.setAttribute('aria-busy', 'true');
  try {
    const useOnline = Boolean(path[0] && !['settings','demo','math-directory','rewards','dogs'].includes(path[0]));
    const active = await activeResources(useOnline);
    if (ticket !== sequence) return;
    installed = active?.complete ? active : null;
    const ctx = { active, events: await getEvents(), catalog: module => active ? getCatalog(active, module) : Promise.resolve([]) };
    const result = await page(ctx, path, query);
    if (ticket !== sequence) return;
    releaseImages();
    main.replaceChildren(result);
    main.dataset.route = hash;
    if (['practice','book','formula'].includes(path[0]) && hash.length<=700) {
      const last=ctx.events.filter(e=>e.type==='resume').sort((a,b)=>b.at.localeCompare(a.at))[0];
      if (last?.route!==hash) recordEvent('resume',path.at(-1) || path[0],'阅读位置',hash).catch(error=>{
        if(ticket===sequence){notice.textContent='阅读位置保存失败。'+error.message;notice.hidden=false;}
      });
    }
    renderedHash = hash;
    main.focus({ preventScroll: true });
    for (const item of document.querySelectorAll('[data-nav]')) {
      if (item.dataset.nav === sectionFor(path[0], path[1])) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    window.scrollTo(0, scrollPositions.get(hash) || 0);
    checkForUpdate();
  } catch (error) {
    console.error(error);
    if (ticket !== sequence) return;
    main.replaceChildren(heading('学习工作区暂不可用'), message(error.message || '请重试。', 'warn'),
      publicOnline ? button('重试', () => { resetOnlineResources(); navigate(); }) :
        button('重新加载', () => location.reload()));
  } finally {
    if (ticket === sequence) main.setAttribute('aria-busy', 'false');
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', navigate);
window.addEventListener('online', () => {
  lastCheck = 0;
  // Preserve the in-page retry and the original answer when a phone reconnects.
  if (publicOnline && main.dataset.route === location.hash && main.querySelector('form[data-pending-answer]')) {
    checkForUpdate();
  } else navigate();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
window.addEventListener('pageshow', event => { if (event.persisted) navigate(); });
navigate();
