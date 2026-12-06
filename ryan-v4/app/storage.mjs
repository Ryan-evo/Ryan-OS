import {browserRelease, compatibleBrowserReleases} from './browser-release.mjs';
import {hasPersonalSession, personalSync, readPersonalResource} from './personal-sync.mjs';
const utf8 = new TextDecoder('utf-8', { fatal: true });
const hashPattern = /^[a-f0-9]{64}$/;
const publicWorkspace = document.documentElement.dataset.public === 'true';
export const publicOnline = !personalSync && publicWorkspace && document.documentElement.dataset.publicResources === 'true';
export const cloudResources = personalSync || publicOnline;
const publicBank = publicOnline ? JSON.parse(document.documentElement.dataset.publicBank || 'null') : null;
const quickPublicBlocks = new Set(publicBank?.quickBlocks ?? []);
const cloudManifest = personalSync ? 'personal-active' : 'public-active';
const studyFormat = publicWorkspace ? 'ryan-os-v4-public-learning' : 'ryan-os-v4-learning';
// A valid settings record keeps V4's existing database readable by previous releases.
const restoreMarker = '7767c2a6-ca74-42dd-934f-5231d0bcb7af';
let resourceDb;
let learningDb;


function check(condition, message) {
  if (!condition) throw new Error(message);
}

function open(name, upgrade) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => upgrade(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('请关闭其他 Ryan-OS 页面后重试。'));
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

function resources() {
  resourceDb ??= open(publicWorkspace?'ryan-os-v4-browser-resources':'ryan-os-v4-study-cache', db => {
    db.createObjectStore('manifest');
    db.createObjectStore('blobs');
  }).catch(error => {
    resourceDb = undefined;
    throw error;
  });
  return resourceDb;
}

function study() {
  learningDb ??= open(studyFormat, db => {
    db.createObjectStore('events', { keyPath: 'id' });
  }).catch(error => {
    learningDb = undefined;
    throw error;
  });
  return learningDb;
}

function transaction(db, names, mode, run) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode);
    let value;
    let problem;
    const set = result => { value = result; };
    const fail = error => {
      problem = error;
      tx.abort();
    };
    tx.oncomplete = () => resolve(value);
    tx.onabort = () => reject(problem || tx.error || new Error('本地写入中断。'));
    try {
      run(tx, set, fail);
    } catch (error) {
      fail(error);
    }
  });
}

function get(db, store, key) {
  return transaction(db, [store], 'readonly', (tx, set) => {
    const request = tx.objectStore(store).get(key);
    request.onsuccess = () => set(request.result);
  });
}

const inflight = new Map();
let manifestRequest;
let manifestCheckLevel = 0;

async function sha(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
}

const localPackage = document.documentElement.dataset.local === 'true';

async function getSite(path) {
  let response;
  try {
    response = await fetch('/_ryan/study/' + path, {
      credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error(localPackage?'请启动本机 Ryan-OS 安装程序后重试。':'这部分学习资料尚未缓存，请联网后重试。');
  }
  if (response.status === 401 || response.status === 403 || response.redirected) {
    throw new Error('登录已失效，请重新登录此私人站点。');
  }
  if (response.status === 404 && path.startsWith('blob/')) {
    throw new Error('资料版本已更新，请重新打开当前页面。');
  }
  if (!response.ok) throw new Error('暂时无法访问学习资料，请稍后重试。');
  return response;
}

async function getCloud(path, cache = 'no-store', timeoutMs = 20000) {
  if (personalSync) return readPersonalResource(path);
  const response = await fetch(new URL('./study-resources/' + path, import.meta.url), {
    credentials: 'omit', cache, redirect: 'error', signal: AbortSignal.timeout(timeoutMs),
  });
  check(response.ok, '暂时无法访问公开学习资料，请稍后重试。');
  return response;
}

function cachePut(db, store, key, value) {
  return transaction(db, [store], 'readwrite', tx => tx.objectStore(store).put(value, key));
}

function progress(message, stats = {}) {
  window.dispatchEvent(new CustomEvent('ryan-install', {detail:{message,...stats}}));
}

async function verifiedPart(db, part) {
  const stored = await get(db, 'blobs', 'part:' + part.sha256);
  return stored instanceof ArrayBuffer && stored.byteLength === part.size &&
    await sha(stored) === part.sha256 ? new Blob([stored]) : null;
}

function validateDescriptor(descriptor) {
  check(hashPattern.test(descriptor.hash) && Array.isArray(descriptor.chunks) &&
    descriptor.chunks.length > 0 && descriptor.chunks.length <= 100 &&
    descriptor.chunks.every(p => hashPattern.test(p.sha256) && Number.isSafeInteger(p.size) &&
      p.size > 0 && p.size <= 8 * 1024 * 1024) &&
    descriptor.chunks.reduce((total,p) => total + p.size,0) === descriptor.size, '安装清单无效。');
}

let publicDescriptorRequest;
let onlineManifestRequest;

async function loadPublicDescriptor() {
  const descriptor = await (await getCloud('install.json')).json();
  validateDescriptor(descriptor);
  checkPointer(descriptor, descriptor.manifest);
  return descriptor;
}

export function publicDescriptor(fresh = false) {
  if (fresh) return loadPublicDescriptor();
  if (!publicDescriptorRequest) {
    const request = loadPublicDescriptor().catch(error => {
      if (publicDescriptorRequest === request) publicDescriptorRequest = undefined;
      throw error;
    });
    publicDescriptorRequest = request;
  }
  return publicDescriptorRequest;
}

export function resetOnlineResources() {
  publicDescriptorRequest = undefined;
  onlineManifestRequest = undefined;
}

export function onlineResources() {
  if (onlineManifestRequest) return onlineManifestRequest;
  const request = (async () => {
    const descriptorRequest = publicDescriptor();
    const hintedDigest = publicBank?.entryDigest;
    const readEntry = async digest => (await getCloud('entry-' + digest + '.json')).arrayBuffer();
    // The build knows the immutable URL. Its bytes are usable only after the
    // canonical descriptor confirms the digest, byte length and bank version.
    const hintedEntry = hashPattern.test(hintedDigest) ?
      readEntry(hintedDigest).catch(() => null) : null;
    const descriptor = await descriptorRequest;
    const [, , length, digest] = descriptor.manifest;
    const hinted = hintedDigest === digest ? await hintedEntry : null;
    const bytes = hinted || await readEntry(digest);
    check(bytes.byteLength === length && await sha(bytes) === digest, '入口索引校验失败。');
    const manifest = JSON.parse(utf8.decode(bytes));
    check(manifest.hash === descriptor.hash && manifest.format === 'ryan-study-shards-v1', '资源版本不匹配。');
    return {...manifest, chunks: descriptor.chunks, resourceSource: 'online'};
  })().catch(error => {
    if (onlineManifestRequest === request) resetOnlineResources();
    throw error;
  });
  onlineManifestRequest = request;
  return request;
}

async function install(force, file, redownload = false, fileDescriptor, download) {
  const db = await resources();
  const fromCloud = cloudResources && !file;
  const activeKey = fromCloud ? cloudManifest : 'active';
  const current = await get(db, 'manifest', activeKey);
  const descriptor = file ? fileDescriptor : fromCloud && publicOnline ? await publicDescriptor(true) :
    await (await (fromCloud ? getCloud('install.json') : getSite('install'))).json();
  validateDescriptor(descriptor);
  if (!force && descriptor.hash === current?.hash && current.complete && current.verifiedGroups) return current;
  let loaded = 0;
  let downloaded = 0;
  const parts = [];
  const paused = () => {
    if (!download?.paused) return false;
    progress('离线下载已暂停',{loaded,total:descriptor.size,downloaded,fromCloud,paused:true});
    return true;
  };
  for (const [index, part] of descriptor.chunks.entries()) {
    if (paused()) return null;
    const step='资源分段 '+(index+1)+' / '+descriptor.chunks.length;
    const stats=()=>({loaded,total:descriptor.size,downloaded,fromCloud});
    progress('准备'+step,stats());
    let stored;
    try {
      stored=redownload?null:await verifiedPart(db,part);
      if (!stored) {
        let data;
        if (file) {
          const offset=index*descriptor.chunkSize;
          data=await file.slice(offset,offset+part.size).arrayBuffer();
        } else if (fromCloud && publicOnline) {
          data=cachedSegment(part.sha256);
          if (!(data instanceof ArrayBuffer) || data.byteLength !== part.size || await sha(data) !== part.sha256)
            data=await downloadPart(part);
        } else if (fromCloud) {
          data=await (await getCloud('parts/'+part.sha256+'.bin')).arrayBuffer();
        } else {
          data=await (await getSite('install/'+descriptor.hash+'/'+index)).arrayBuffer();
        }
        downloaded+=data.byteLength;
        check(data.byteLength===part.size && await sha(data)===part.sha256,'下载摘要不符。');
        await cachePut(db,'blobs','part:'+part.sha256,data);
        stored=await verifiedPart(db,part);
        check(stored,'设备回读校验失败。');
      }
    } catch(error) {
      const reason=error.name==='QuotaExceededError'?'本机存储空间不足。释放空间后可继续已校验的分段。':error.message;
      if (download) progress('离线下载未完成。' + step + ' · ' + reason, stats());
      throw new Error(step+' · '+reason);
    }
    parts.push(stored);
    loaded += stored.size;
  }
  if (paused()) return null;
  async function inspect(pointer) {
    const [i, offset, size, digest] = pointer;
    check(parts[i] && offset >= 0 && size > 0 && offset + size <= parts[i].size, '分段指针越界。');
    const bytes = await parts[i].slice(offset, offset + size).arrayBuffer();
    check(await sha(bytes) === digest, '索引或内容摘要不匹配。');
    return bytes;
  }
  progress('验证教材、题目、答案、图形及检索索引');
  const manifest = JSON.parse(utf8.decode(await inspect(descriptor.manifest)));
  check(manifest.hash === descriptor.hash && manifest.format === 'ryan-study-shards-v1', '资源版本不匹配。');
  const routes=new Map();
  for (const pointer of Object.values(manifest.routes)) {
    const directory = JSON.parse(utf8.decode(await inspect(pointer)));
    for (const [key,p] of Object.entries(directory)) routes.set(key,p);
  }
  const subjects=new Map();
  for(const [module,group] of Object.entries({math:'高等数学',economics_choice:'经济学',economics_definition:'经济学',
    word_bank:'英语',careful_reading:'英语'})) {
    const batch=JSON.parse(utf8.decode(await inspect(routes.get('catalog:'+module))));
    const catalog=batch.find(([kind,id])=>kind==='catalog' && id===module)?.[2];
    check(Array.isArray(catalog),'缺少学科索引。');
    for(const row of catalog)subjects.set(row.id,group);
  }
  const groups=new Map();
  for(const [key,p] of routes) {
    const cut=key.indexOf(':');
    const kind=key.slice(0,cut),id=key.slice(cut+1);
    const group=['prompt','answer','passage'].includes(kind)?subjects.get(id):
      kind==='knowledge'?'经济学':kind==='image'||kind.startsWith('formula-')?'公式与图形':'目录与检索索引';
    check(group,'题目或文章没有关联学科。');
    if(!groups.has(group))groups.set(group,new Map());
    groups.get(group).set(p.slice(0,4).join('/'),p);
  }
  const verifiedGroups={};
  for(const [group,pointers] of groups) {
    const list=[...pointers.values()];
    const total=list.reduce((sum,p)=>sum+p[2],0);
    let checked=0,last=0;
    for(let i=0;i<list.length;i+=16){
      if (paused()) return null;
      const chunk=list.slice(i,i+16);
      try { await Promise.all(chunk.map(inspect)); }
      catch(error) { throw new Error(group+'回读失败。'+error.message); }
      checked+=chunk.reduce((sum,p)=>sum+p[2],0);
      if(i===0 || i+16>=list.length || Date.now()-last>150) {
        progress('回读校验 · '+group,{loaded,total:descriptor.size,downloaded,fromCloud,group,checked,groupBytes:total});
        last=Date.now();
      }
    }
    verifiedGroups[group]=total;
  }
  if (paused()) return null;
  const next={...manifest,chunks:descriptor.chunks,complete:true,checkedAt:new Date().toISOString(),verifiedGroups,
    resourceSource:fromCloud?'cloud':file?'file':'local'};
  await transaction(db, ['manifest'], 'readwrite', (tx,set,fail) => {
    const store = tx.objectStore('manifest');
    const req = store.get(activeKey);
    req.onsuccess = () => {
      if (req.result?.hash !== current?.hash && req.result?.hash !== next.hash)
        return fail(new Error('另一页面已更新资料，请重新打开。'));
      if (req.result?.complete && req.result.hash !== next.hash)
        store.put(req.result, fromCloud ? cloudManifest + '-previous' : 'previous');
      store.put(next, activeKey);
    };
  });
  segmentCache.clear();
  promptSegmentCache.clear();
  progress('全部学习资料已写入并通过回读校验',{loaded,total:descriptor.size,downloaded,fromCloud,done:true});
  return next;
}

export function refreshResources(force = false, background = false, redownload = false) {
  const level = redownload ? 2 : force ? 1 : 0;
  if (manifestRequest) {
    if (level > manifestCheckLevel) {
      return manifestRequest.catch(()=>{}).then(()=>refreshResources(force,background,redownload));
    }
    return manifestRequest;
  }
  manifestCheckLevel=level;
  const run = () => install(force, undefined, redownload);
  manifestRequest=(navigator.locks ? navigator.locks.request('ryan-install',run) : run())
    .catch(error=>{if (!background) progress('资源准备未完成。'+error.message);throw error;})
    .finally(()=>{manifestRequest=undefined;manifestCheckLevel=0;});
  return manifestRequest;
}

export async function importStudyResources(file) {
  check(publicWorkspace,'此版本从本机安装包提供资料。');
  const descriptor = [browserRelease, ...compatibleBrowserReleases].find(release => file.size === release.size);
  check(descriptor,'此资源文件与受支持的安装包版本不符。请选择授权的 .ryanstudy 文件。');
  const [part, position, size, digest] = descriptor.manifest;
  const offset = part * descriptor.chunkSize + position;
  const manifest = await file.slice(offset, offset + size).arrayBuffer();
  check(await sha(manifest) === digest,'此资源文件的安装清单校验失败。');
  const run = () => install(true,file,false,descriptor);
  return navigator.locks ? navigator.locks.request('ryan-install',run) : run();
}

// The settings action is the only public path that writes resource data.
let publicDownload;
export function downloadPublicResources() {
  check(publicOnline, '当前版本不提供公开题库下载。');
  if (publicDownload) return publicDownload.promise;
  const control = {paused: false};
  const run = () => install(true, undefined, false, undefined, control);
  control.promise = (navigator.locks ? navigator.locks.request('ryan-install', run) : run())
    .catch(error => {
      progress('离线下载未完成。' + error.message,{failed:true});
      throw error;
    })
    .finally(() => { publicDownload = undefined; });
  publicDownload = control;
  return control.promise;
}

export function publicDownloadState() {
  return publicDownload ? publicDownload.paused ? 'pausing' : 'running' : 'idle';
}

export function pausePublicDownload() {
  if (publicDownload) publicDownload.paused = true;
}

// If the user explicitly downloads a newer public pack, it must not stay
// hidden behind an older imported pack. Never delete either complete copy.
function selectCompleteManifest(local, downloaded) {
  if (personalSync && downloaded?.complete) return downloaded;
  if (!local?.complete) return downloaded?.complete ? downloaded : null;
  if (publicOnline && downloaded?.complete && local.hash !== downloaded.hash &&
      Date.parse(downloaded.checkedAt) > (Date.parse(local.checkedAt) || 0)) return downloaded;
  return local;
}

export async function activeResources(allowOnline = true) {
  const readInstalled = async () => {
    const db = await resources();
    const downloaded = cloudResources && await get(db, 'manifest', cloudManifest);
    const local = await get(db, 'manifest', 'active');
    return selectCompleteManifest(local, downloaded);
  };
  const installed = publicOnline ? await readInstalled().catch(() => null) : await readInstalled();
  if (installed) return installed;
  if (publicOnline) return allowOnline ? onlineResources() : null;
  if (!publicWorkspace) return refreshResources();
  if (!cloudResources || !navigator.onLine || !hasPersonalSession()) return null;
  return refreshResources(false).catch(() => null);
}

const segmentCache = new Map();
const promptSegmentCache = new Map();
const partRequests = new Map();
const failedParts = new Set();
const publicReads = new Map();
const directoryCache = new Map();
let directoryBytes = 0;
const partQueue = [];
let runningParts = 0;

function cachedSegment(digest) {
  return promptSegmentCache.get(digest) || segmentCache.get(digest);
}

function rememberSegment(digest, data, prompt = false) {
  // Keep the three current prompt shards across directory and image lookups.
  const keepPrompt = prompt || promptSegmentCache.has(digest);
  const cache = keepPrompt ? promptSegmentCache : segmentCache;
  if (keepPrompt) segmentCache.delete(digest);
  cache.delete(digest);
  cache.set(digest, data);
  if (cache.size > (keepPrompt ? 3 : 2)) cache.delete(cache.keys().next().value);
}

function runPartQueue() {
  while (runningParts < 2 && partQueue.length) {
    const {part, resolve, reject} = partQueue.shift();
    runningParts++;
    (async () => {
      try {
        // A verified retry must bypass any corrupt response in the browser's HTTP cache.
        const cache = failedParts.has(part.sha256) ? 'reload' : 'force-cache';
        const data = await (await getCloud('parts/'+part.sha256+'.bin', cache)).arrayBuffer();
        check(data.byteLength === part.size && await sha(data) === part.sha256, '下载摘要不符。');
        failedParts.delete(part.sha256);
        return data;
      } catch (error) {
        failedParts.add(part.sha256);
        if (failedParts.size > 100) failedParts.delete(failedParts.values().next().value);
        throw error;
      }
    })().then(resolve, reject).finally(() => {
      runningParts--;
      runPartQueue();
    });
  }
}

function downloadPart(part) {
  if (!partRequests.has(part.sha256)) {
    const request = new Promise((resolve, reject) => {
      partQueue.push({part, resolve, reject});
      runPartQueue();
    }).finally(() => partRequests.delete(part.sha256));
    partRequests.set(part.sha256, request);
  }
  return partRequests.get(part.sha256);
}

function readPublicPart(part, useStored) {
  if (!publicReads.has(part.sha256)) {
    const request = (async () => {
      if (useStored) {
        const data = await resources().then(db => get(db, 'blobs', 'part:'+part.sha256)).catch(() => null);
        if (data instanceof ArrayBuffer && data.byteLength === part.size && await sha(data) === part.sha256) return data;
      }
      return downloadPart(part);
    })().then(data => {
      rememberSegment(part.sha256, data);
      return data;
    }).finally(() => publicReads.delete(part.sha256));
    publicReads.set(part.sha256, request);
  }
  return publicReads.get(part.sha256);
}

function checkPointer(active, pointer) {
  check(Array.isArray(pointer), '学习资料索引无效。');
  const [segment, offset, length, digest] = pointer;
  const part = active.chunks[segment];
  check([segment, offset, length].every(Number.isSafeInteger) && segment >= 0 && offset >= 0 &&
    length > 0 && length <= 2 * 1024 * 1024 && part && offset + length <= part.size &&
    hashPattern.test(digest), '学习资料索引无效。');
  return part;
}

async function fetchBlob(active, pointer, prompt, allowRepair = true) {
  const part = checkPointer(active, pointer);
  const [, offset, length, digest] = pointer;
  const online = active.resourceSource === 'online';
  const publicCloud = publicOnline && active.resourceSource === 'cloud';
  const keepPrompt = prompt && (online || publicCloud);
  let file = cachedSegment(part.sha256);
  if (!file && online && quickPublicBlocks.has(digest)) {
    try {
      const response = await getCloud('quick/' + digest + '.bin', 'force-cache', 8000);
      const bytes = await response.arrayBuffer();
      check(bytes.byteLength === length && await sha(bytes) === digest, '快捷资源摘要不符。');
      return bytes;
    } catch {
      // Missing/stale CDN edge, corruption, or an older static host: canonical path.
    }
  }
  if (!file && online) file = await readPublicPart(part, true);
  if (!file) {
    const db = await resources();
    file = await get(db, 'blobs', 'part:'+part.sha256);
  }
  if (file instanceof ArrayBuffer) {
    const bytes = file.slice(offset,offset+length);
    if (bytes.byteLength===length && await sha(bytes)===digest) {
      rememberSegment(part.sha256,file,keepPrompt);
      return bytes;
    }
  }
  segmentCache.delete(part.sha256);
  promptSegmentCache.delete(part.sha256);
  if (publicCloud && navigator.onLine) {
    const data = await readPublicPart(part, false);
    const bytes = data.slice(offset, offset+length);
    check(bytes.byteLength === length && await sha(bytes) === digest, '索引或内容摘要不匹配。');
    rememberSegment(part.sha256, data, keepPrompt);
    return bytes;
  }
  if (allowRepair && !online && !publicCloud && (active.resourceSource === 'cloud' ? cloudResources && navigator.onLine :
      !publicWorkspace && (localPackage || navigator.onLine))) {
    const repaired=await refreshResources(true);
    check(repaired.hash===active.hash,'已安装新版资料，请重新打开当前页面。');
    return fetchBlob(repaired,pointer,prompt,false);
  }
  throw new Error(publicWorkspace && active.resourceSource !== 'cloud' && !online?'本机资料缺失或损坏。请在设置重新选择私人资源文件。':localPackage ? '本机资料缺失或损坏。请启动本机安装程序后重试。' :
    '学习资料缺失或损坏。请检查网络后重试。');
}

function blob(active, pointer, prompt = false) {
  if (!pointer) return undefined;
  const key = active.resourceSource + ':' + active.hash + ':' + pointer[3];
  if (!inflight.has(key)) {
    inflight.set(key, fetchBlob(active, pointer, prompt).finally(() => inflight.delete(key)));
  }
  return inflight.get(key);
}

async function readDirectory(active, pointer) {
  if (!pointer) return undefined;
  const publicBank = active.resourceSource === 'online' || (publicOnline && active.resourceSource === 'cloud');
  const key = active.hash + ':' + pointer[3];
  if (publicBank && directoryCache.has(key)) return directoryCache.get(key).index;
  const index = JSON.parse(utf8.decode(await blob(active, pointer)));
  if (publicBank && !directoryCache.has(key)) {
    const size = pointer[2];
    directoryCache.set(key, {size, index});
    directoryBytes += size;
    while (directoryBytes > 3 * 1024 * 1024) {
      const oldest = directoryCache.keys().next().value;
      directoryBytes -= directoryCache.get(oldest).size;
      directoryCache.delete(oldest);
    }
  }
  return index;
}

export async function readResource(active, kind, key) {
  if (!active || !key) return undefined;
  const name = kind + ':' + key;
  const bucket = (await sha(new TextEncoder().encode(name))).slice(0, 2);
  const directory = active.routes[bucket];
  const shortcut = active.resourceSource === 'online' &&
    publicBank?.quickRoutes && Object.hasOwn(publicBank.quickRoutes, name) && publicBank.quickRoutes[name];
  const prompt = kind === 'prompt' || kind === 'passage';
  if (shortcut?.[0] === directory?.[3] && Array.isArray(shortcut?.[1])) {
    try {
      const raw = await blob(active, shortcut[1], prompt);
      const match = JSON.parse(utf8.decode(raw)).find(([type, id]) => type === kind && id === key);
      if (match) return match[2];
    } catch {
      // A stale/incomplete public shortcut cannot block canonical verification.
    }
  }
  const index = await readDirectory(active, directory);
  if (!index) return undefined;
  const pointer = Object.hasOwn(index, name) && index[name];
  if (!pointer) return undefined;
  const bytes = await blob(active, pointer, prompt);
  return kind === 'image'
    ? new Blob([bytes], { type: pointer[4] })
    : JSON.parse(utf8.decode(bytes)).find(([type, id]) => type === kind && id === key)?.[2];
}

// Read each verified prompt block once, in file order. Answer data is not searched.
export async function* searchPrompts(active, ids) {
  const wanted = new Set(ids);
  const blocks = new Map();
  for (const directory of Object.values(active.routes).sort((a,b)=>a[0]-b[0]||a[1]-b[1])) {
    const index = await readDirectory(active,directory);
    for (const [name,pointer] of Object.entries(index)) {
      if (name.startsWith('prompt:') && wanted.has(name.slice(7))) blocks.set(pointer[3],pointer);
    }
  }
  for (const pointer of [...blocks.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1])) {
    const records = JSON.parse(utf8.decode(await blob(active,pointer,true)));
    yield records.filter(([kind,id])=>kind==='prompt' && wanted.has(id));
  }
}

export async function offlineStatus() {
  const db = await resources();
  const downloaded = cloudResources && await get(db, 'manifest', cloudManifest);
  const local = await get(db, 'manifest', 'active');
  const active = selectCompleteManifest(local, downloaded);
  if (!active?.complete) return false;
  for (const part of active.chunks) if (!await verifiedPart(db, part)) return false;
  return active.checkedAt;
}

export async function publicCachedBytes(descriptor) {
  const db = await resources();
  const keys = new Set(await transaction(db, ['blobs'], 'readonly', (tx, set) => {
    const request = tx.objectStore('blobs').getAllKeys();
    request.onsuccess = () => set(request.result);
  }));
  return descriptor.chunks.reduce((size, part) => size + (keys.has('part:' + part.sha256) ? part.size : 0), 0);
}

export async function resourceOverview() {
  const db = await resources();
  const downloaded = await get(db, 'manifest', cloudManifest);
  const bytes = await transaction(db, ['blobs'], 'readonly', (tx, set) => {
    let total = 0;
    const cursor = tx.objectStore('blobs').openCursor();
    cursor.onsuccess = () => {
      const row = cursor.result;
      if (!row) return set(total);
      total += row.value.byteLength || 0;
      row.continue();
    };
  });
  return {bytes, cloudBytes: downloaded?.chunks.reduce((sum, part) => sum + part.size, 0)};
}

const eventTypes = new Set(['submit', 'submit-assisted', 'view', 'self', 'formula', 'resume', 'draft', 'review', 'settings','session','finish','deck','photo']);

function normalizedEvent(event) {
  check(event && /^[a-f0-9-]{36}$/.test(event.id) && eventTypes.has(event.type) &&
    typeof event.target === 'string' && event.target.length > 0 && event.target.length < 300 &&
    typeof event.value === 'string' && event.value.length <= 5000 &&
    typeof event.route === 'string' && event.route.length <= 700 && event.route.startsWith('#/') &&
    Number.isFinite(Date.parse(event.at)), '学习记录字段无效。');
  if (event.type === 'photo') check(hashPattern.test(event.value), '照片记录无效。');
  const record = { id: event.id, type: event.type, target: event.target, value: event.value,
    route: event.route, at: event.at };
  if (event.revision !== undefined && event.revision !== null) {
    check(typeof event.revision === 'string' && event.revision.length <= 100, '参考版本字段无效。');
    record.revision = event.revision;
  }
  if (event.result != null) {
    check(['correct', 'incorrect'].includes(event.result), '判分记录无效。');
    record.result = event.result;
  }
  return record;
}

export async function recordEvents(items) {
  const events = items.map(({ type, target, value, route, revision, result }) => normalizedEvent({
    id: crypto.randomUUID(), type, target, value, route, at: new Date().toISOString(),
    revision: revision == null ? undefined : String(revision), result,
  }));
  return transaction(await study(), ['events'], 'readwrite', (tx,set) => {
    const store = tx.objectStore('events');
    for (const event of events) store.add(event);
    set(events);
  });
}

// Read and write the session under one IndexedDB lock, including submissions from older clients.
export async function saveSessionAction(id, config, action, answers, target, value) {
  const route = '#/training/' + id;
  return transaction(await study(), ['events'], 'readwrite', (tx, set, fail) => {
    const store = tx.objectStore('events');
    const read = store.getAll();
    read.onsuccess = () => {
      try {
        const history = read.result.filter(e => e.route === route).sort((a,b) => a.at.localeCompare(b.at));
        const first = new Map();
        const drafts = new Map();
        let finished = false;
        for (const e of history) {
          if (e.type === 'submit' && !first.has(e.target)) first.set(e.target,e);
          if (e.type === 'draft' && (!config.deadline || Date.parse(e.at) <= config.deadline)) drafts.set(e.target,e.value);
          if (e.type === 'finish') finished = true;
        }
        const at = new Date().toISOString();
        function add(type, key, response, answer) {
          const result = answer?.gradeKey && answer.gradeBasis !== 'reference' ?
            (answer.gradeKey === response ? 'correct' : 'incorrect') : undefined;
          const event = normalizedEvent({id:crypto.randomUUID(),type,target:key,value:response,route,at,
            revision:answer?.revision == null ? undefined : String(answer.revision), result});
          store.add(event);
          return event;
        }
        if (!finished && action === 'finish') {
          for (const key of config.ids) {
            if (!first.has(key) && drafts.get(key)) first.set(key,add('submit',key,drafts.get(key),answers.get(key)));
          }
          add('finish',id,'完成');
          finished = true;
        } else if (!finished && config.ids.includes(target) && !first.has(target) &&
            (!config.deadline || Date.parse(at) <= config.deadline)) {
          if (action === 'draft') add('draft',target,value);
          if (action === 'submit' && config.mode !== 'exam') first.set(target,add('submit',target,value,answers.get(target)));
        }
        set({finished, submissions:first});
      } catch(error) { fail(error); }
    };
  });
}

export async function recordEvent(type, target, value, route, revision, result) {
  const [event] = await recordEvents([{ type, target, value, route, revision, result }]);
  return event;
}

export async function getEvents() {
  return transaction(await study(), ['events'], 'readonly', (tx, set) => {
    const request = tx.objectStore('events').getAll();
    request.onsuccess = () => set(request.result.filter(e=>e.id!==restoreMarker));
  });
}

let attachmentDb;
function attachments() {
  attachmentDb ??= open('ryan-os-v4-attachments', db => db.createObjectStore('files')).catch(e=>{
    attachmentDb=undefined;throw e;
  });
  return attachmentDb;
}
const photoTypes = new Set(['image/jpeg','image/png','image/webp','image/heic','image/heif']);
async function stagePhoto(hash, bytes, mime) {
  check(photoTypes.has(mime) && hashPattern.test(hash) && await sha(bytes)===hash,'照片完整性校验失败。');
  const db=await attachments();
  await cachePut(db,'files',hash,{bytes,mime});
}
export async function attachPhoto(file,target,route) {
  const bytes=await file.arrayBuffer();
  const hash=await sha(bytes);
  await stagePhoto(hash,bytes,file.type);
  await recordEvent('photo',target,hash,route);
  return hash;
}
export async function photoBlob(hash) {
  const data=await get(await attachments(),'files',hash);
  check(data && await sha(data.bytes)===hash,'解题照片缺失或损坏。');
  return new Blob([data.bytes],{type:data.mime});
}
function encodePhoto(blob) {
  return new Promise((resolve,reject)=>{
    const r=new FileReader();
    r.onload=()=>resolve(r.result);
    r.onerror=()=>reject(r.error);
    r.readAsDataURL(blob);
  });
}
export async function backupLearning(appearance = 'auto') {
  check(['auto','dark','light'].includes(appearance), '外观设置无效。');
  const events = await getEvents();
  const photos = {};
  for (const hash of new Set(events.filter(e=>e.type==='photo').map(e=>e.value))) {
    photos[hash]=await encodePhoto(await photoBlob(hash));
  }
  const payload = { format: studyFormat, version: 3, exportedAt: new Date().toISOString(), events, photos, appearance };
  return { ...payload, sha256: await sha(new TextEncoder().encode(JSON.stringify(payload))) };
}

async function readBackup(file) {
  const backup = JSON.parse(await file.text());
  check(backup.format === studyFormat && [1,2,3].includes(backup.version) && Array.isArray(backup.events),
    '请选择 Ryan-OS 的学习备份文件。');
  if (backup.version >= 2) {
    const { sha256, ...payload } = backup;
    check(await sha(new TextEncoder().encode(JSON.stringify(payload))) === sha256,'备份摘要校验失败。');
  }
  const unique = new Map();
  for (const raw of backup.events) {
    const event = normalizedEvent(raw);
    if (event.id === restoreMarker) continue;
    const found = unique.get(event.id);
    check(!found || JSON.stringify(found) === JSON.stringify(event), '备份内存在冲突记录。');
    unique.set(event.id, event);
  }
  const photos = new Map();
  const needed = new Set([...unique.values()].filter(e=>e.type==='photo').map(e=>e.value));
  const files = backup.photos || {};
  check(Object.keys(files).length===needed.size,'照片清单数量不符。');
  for (const hash of needed) {
    const match = typeof files[hash] === 'string' && files[hash].match(/^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/);
    check(match && photoTypes.has(match[1]),'学习备份缺少有效的照片。');
    const bytes=Uint8Array.from(atob(match[2]),ch=>ch.charCodeAt(0)).buffer;
    check(await sha(bytes)===hash,'照片摘要校验失败。');
    photos.set(hash,{bytes,mime:match[1]});
  }
  const appearance = backup.version >= 3 ? backup.appearance : undefined;
  check(appearance === undefined || ['auto','dark','light'].includes(appearance), '备份中的外观设置无效。');
  return {unique,photos,appearance};
}

export async function previewBackup(file) {
  const {unique:incoming,appearance} = await readBackup(file);
  const existing = new Map((await getEvents()).map(e => [e.id, JSON.stringify(e)]));
  let added = 0;
  for (const [id, event] of incoming) {
    if (!existing.has(id)) added++;
    else check(existing.get(id) === JSON.stringify(event), '相同 ID 的记录存在冲突。');
  }
  return { added, repeated: incoming.size - added, appearance };
}

async function snapshotHash(snapshot) {
  return sha(new TextEncoder().encode(JSON.stringify(snapshot)));
}

export async function restoreLearning(file, currentAppearance) {
  const {unique,photos,appearance} = await readBackup(file);
  const db = await study();
  const before = await getEvents();
  const existing = new Map(before.map(e=>[e.id,e]));
  const added = [];
  for (const event of unique.values()) {
    const prior=existing.get(event.id);
    check(!prior || JSON.stringify(prior)===JSON.stringify(event),'相同 ID 的记录存在冲突。');
    if (!prior) added.push(event);
  }
  for (const [hash,photo] of photos) await stagePhoto(hash,photo.bytes,photo.mime);
  if (!added.length && (appearance===undefined || appearance===currentAppearance)) return 0;
  const snapshot={events:before,appearance:currentAppearance,at:new Date().toISOString()};
  const digest=await snapshotHash(snapshot);
  const files=await attachments();
  const key='restore/'+digest;
  await cachePut(files,'files',key,snapshot);
  const staged=await get(files,'files',key);
  check(staged && await snapshotHash(staged)===digest,'恢复前快照写入失败。');
  const previous=await transaction(db,['events'],'readwrite',(tx,set,fail)=>{
    const events=tx.objectStore('events');
    const req=events.getAll();
    req.onsuccess=()=>{
      const rows=req.result.filter(e=>e.id!==restoreMarker);
      if (JSON.stringify(rows)!==JSON.stringify(before)) return fail(new Error('其他页面刚刚更新了学习记录。请重新预览备份。'));
      for (const event of added) events.add(event);
      const old=req.result.find(e=>e.id===restoreMarker);
      events.put({id:restoreMarker,type:'settings',target:'restore-point',value:digest,route:'#/settings',at:snapshot.at});
      set(old?.value);
    };
  });
  if (previous && previous!==digest) {
    await transaction(files,['files'],'readwrite',tx=>tx.objectStore('files').delete('restore/'+previous)).catch(()=>{});
  }
  return added.length;
}

export async function restorePoint() {
  const marker=await get(await study(),'events',restoreMarker);
  return marker && {at:marker.at,hash:marker.value};
}

export async function rollbackLearning(point, exportedEvents) {
  const snapshot=await get(await attachments(),'files','restore/'+point.hash);
  check(snapshot && await snapshotHash(snapshot)===point.hash,'恢复前快照缺失或损坏。');
  for (const hash of new Set(snapshot.events.filter(e=>e.type==='photo').map(e=>e.value))) await photoBlob(hash);
  await transaction(await study(),['events'],'readwrite',(tx,set,fail)=>{
    const store=tx.objectStore('events');
    const req=store.getAll();
    req.onsuccess=()=>{
      const marker=req.result.find(e=>e.id===restoreMarker);
      const current=req.result.filter(e=>e.id!==restoreMarker);
      if (marker?.value!==point.hash || JSON.stringify(current)!==JSON.stringify(exportedEvents))
        return fail(new Error('学习记录已更新。请重新导出后再撤销。'));
      store.clear();
      for (const e of snapshot.events) store.add(e);
    };
  });
  return snapshot.appearance;
}

export async function clearLearning() {
  return transaction(await study(), ['events'], 'readwrite', tx => tx.objectStore('events').clear());
}
