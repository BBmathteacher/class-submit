// Reads of the task lists after a year of tasks, on an in-memory copy of the Firestore calls the page uses. Nothing is sent anywhere; all data is invented.
//   node tests/read-growth.test.cjs [other index.html to compare with]      needs playwright; PW_CHANNEL=chrome uses an installed Chrome
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const TASKS = 40, PUPILS = 40, HOME = path.join(__dirname, '../index.html'), DAY = 864e5;
const mock = `
const S=window.__db=window.__db||new Map(),R=window.__reads={docs:0,max:0,asked:new Set()};const subs=new Set();
const clone=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
const snapDoc=p=>({id:p.split('/').pop(),ref:{path:p,id:p.split('/').pop()},exists:()=>S.has(p),data:()=>clone(S.get(p))});
const inCol=c=>[...S.keys()].filter(k=>k.startsWith(c+'/')&&k.split('/').length===c.split('/').length+1).sort();
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function run(q){const path=q.path||q.col;let ks=inCol(path);const cs=q.cs||[];let order=null;
for(const c of cs){if(c.w){const [f,op,v]=c.w;ks=ks.filter(k=>{const x=S.get(k)[f];return x!==undefined&&(op==='=='?x===v:op==='>='?x>=v:op==='<'?x<v:op==='<='?x<=+v:(()=>{throw Error(op)})())})}if(c.o)order=c.o}
if(order){const [f,d]=order;ks=ks.filter(k=>S.get(k)[f]!==undefined).sort((a,b)=>(d==='desc'?-1:1)*(cmp(S.get(a)[f],S.get(b)[f])||cmp(a,b)))}
for(const c of cs){if(c.a)ks=ks.slice(ks.indexOf(c.a.ref.path)+1)}for(const c of cs)if(c.l)ks=ks.slice(0,c.l);
return{docs:ks.map(snapDoc),size:ks.length}}
const bill=n=>{R.docs+=Math.max(1,n);R.max=Math.max(R.max,n)};
const later=()=>setTimeout(()=>subs.forEach(f=>f()),0);
export const getFirestore=()=>({}),doc=(b,...p)=>{const x=[b.path||b.col||'',...p].filter(Boolean).join('/');return{path:x,id:x.split('/').pop()}},collection=(b,...p)=>({col:[b.path||'',...p].filter(Boolean).join('/')});
export const query=(c,...cs)=>({col:c.col,cs}),where=(...w)=>({w}),orderBy=(...o)=>({o}),limit=l=>({l}),startAfter=a=>({a});
class TS{constructor(m){this.m=m}static fromMillis(m){return new TS(m)}valueOf(){return this.m}}
export{TS as Timestamp};export const Bytes={},serverTimestamp=()=>Date.now();
export const getDoc=async r=>{R.asked.add('get '+r.path);bill(1);return snapDoc(r.path)},getDocs=async q=>{R.asked.add('list '+q.col+((q.cs||[]).some(c=>c.w)?' '+JSON.stringify(q.cs.map(c=>c.w?.slice(0,2))):''));const s=run(q);bill(s.size);return s};
export const getDocFromServer=getDoc,getDocsFromServer=getDocs;
export const setDoc=async(r,v,o)=>{S.set(r.path,{...(o?.merge?S.get(r.path):{}),...clone(v)});later()},updateDoc=async(r,v)=>{S.set(r.path,{...S.get(r.path),...clone(v)});later()},deleteDoc=async r=>{S.delete(r.path);later()};
export const writeBatch=()=>{const a=[];return{set:(...x)=>a.push(()=>setDoc(...x)),update:(...x)=>a.push(()=>updateDoc(...x)),delete:(...x)=>a.push(()=>deleteDoc(...x)),commit:async()=>{for(const f of a)await f()}}};
export const runTransaction=async(d,f)=>f({get:getDoc,set:setDoc,update:updateDoc,delete:deleteDoc});
export const onSnapshot=(r,f)=>{let last;const go=()=>{const s=r.path?snapDoc(r.path):run(r),k=JSON.stringify(r.path?S.get(r.path):s.docs.map(d=>[d.id,d.data()]));if(k===last)return;last=k;f(s)};subs.add(go);setTimeout(go,0);return()=>subs.delete(go)};`;
const auth = me => `export class GoogleAuthProvider{setCustomParameters(){}};export const getAuth=()=>({}),onAuthStateChanged=(a,f)=>setTimeout(()=>f(${JSON.stringify(me)}),0),getIdTokenResult=async()=>({signInProvider:'google.com',claims:{email_verified:true,email:'t@neg.edu.pref.shizuoka.jp'}});
export const signInWithPopup=0,signInAnonymously=0,signOut=0;`;
function year() {
  const db = {'teachers/t1': {enabled: true}, 'groups/123456': {name: '合成 1組', owner: 't1', trial: true}, 'students/m0/groups/123456': {joined: true}};
  for (let m = 0; m < PUPILS; m++) db['groups/123456/members/m' + m] = {number: String(1001 + m), name: 'P' + m};
  for (let t = 0; t < TASKS; t++) {        // one a week; the last two are still open
    const deadline = new Date(Date.now() - (TASKS - 3 - t) * 7 * DAY + 36e5), base = 'groups/123456/assignments/a' + String(t).padStart(2, '0');
    db[base] = {title: '課題' + t, description: '', deadline: deadline.toISOString(), published: true, publishAt: +deadline - 30 * DAY, items: [{name: '問1'}, {name: '問2'}]};
    if (t < TASKS - 4) db[base + '/returns/m0'] = {total: 1};
    for (let m = 0; m < PUPILS; m++) for (let i = 0; i < (t < TASKS - 2 ? 2 : m % 3); i++) db[`${base}/submissions/m${m}/items/${i}`] = {files: []};
  }
  return db;
}
(async () => {
  const browser = await chromium.launch({channel: process.env.PW_CHANNEL || undefined}), data = year();
  async function open(file, me) {
    const page = await browser.newPage({timezoneId: 'Asia/Tokyo', locale: 'ja-JP'}), errors = []; page.setDefaultTimeout(8000); page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    await page.route('**/*', r => { const u = r.request().url(), js = body => r.fulfill({contentType: 'text/javascript', body});
      if (u === 'https://app.test/') return r.fulfill({contentType: 'text/html; charset=utf-8', body: fs.readFileSync(file)});
      if (u.endsWith('firebase-app.js')) return js('export const initializeApp=()=>({})'); if (u.endsWith('firebase-auth.js')) return js(auth(me)); if (u.endsWith('firebase-firestore.js')) return js(mock);
      return u.startsWith('data:') ? r.continue() : r.abort(); });
    await page.addInitScript(d => { window.__db = new Map(Object.entries(d)); }, data); await page.goto('https://app.test/'); await page.waitForTimeout(500);
    const count = async f => { await page.evaluate(() => { __reads.docs = 0; }); await f(); await page.waitForTimeout(900); return page.evaluate(() => __reads.docs); };
    return {page, errors, count};
  }
  const pupil = {uid: 'm0', isAnonymous: true}, teacher = {uid: 't1', isAnonymous: false, email: 't@neg.edu.pref.shizuoka.jp'}, past = x => x.page.locator('summary', {hasText: '過去の課題'});
  const enter = x => x.page.locator('button', {hasText: '合成 1組'}).first().click();
  const states = x => x.page.evaluate(() => [...document.querySelectorAll('.studentTask')].map(e => [e.querySelector('h3').textContent, e.querySelector('.studentStatus')?.textContent, [...e.querySelectorAll('button')].map(b => b.disabled).join()].join('|')).sort());
  const s = await open(HOME, pupil), cost = {}; cost['生徒：課題一覧'] = await s.count(() => enter(s));
  assert.equal((await states(s)).length, 7); assert.ok(cost['生徒：課題一覧'] < 70); assert.match(await past(s).innerText(), /33件/);
  cost['生徒：過去の課題を開く'] = await s.count(() => past(s).click()); const all = await states(s); assert.equal(all.length, TASKS); assert.ok(all.every(x => !/undefined/.test(x)));
  assert.equal(await s.count(async () => { await past(s).click(); await past(s).click(); }), 0, 'opened again: nothing is read');
  const t = await open(HOME, teacher); await t.page.locator('.modecard', {hasText: '教員はこちら'}).click(); await t.page.waitForTimeout(400); cost['教員：集団を開く'] = await t.count(() => enter(t));
  assert.equal(await t.page.locator('.assignmentRow').count(), TASKS); assert.equal(await t.page.locator('.taskStats').count(), 7);
  const old = t.page.locator('.assignmentRow').first(); await old.locator('button', {hasText: '提出状況を集計'}).click(); await t.page.waitForTimeout(300); assert.match(await old.innerText(), /提出 40\/40人/); assert.deepEqual([...s.errors, ...t.errors], []);
  if (process.argv[2]) {
    const c = {}, o = await open(process.argv[2], pupil); c['生徒：課題一覧'] = await o.count(async () => { await enter(o); await o.page.waitForTimeout(1500); }); assert.deepEqual(await states(o), all, 'the same states as before');
    const u = await open(process.argv[2], teacher); await u.page.locator('.modecard', {hasText: '教員はこちら'}).click(); await u.page.waitForTimeout(400); c['教員：集団を開く'] = await u.count(async () => { await enter(u); await u.page.waitForTimeout(1500); }); console.log('以前', JSON.stringify(c));
    // the rules see nothing new: every request was already made by the version before, by the same person
    const asked = x => x.page.evaluate(() => [...__reads.asked]); for (const [now, was, who] of [[s, o, '生徒'], [t, u, '教員']]) { const old = new Set(await asked(was)), mine = await asked(now); assert.ok(mine.length > 40); assert.deepEqual(mine.filter(a => !old.has(a)), []); console.log(who, mine.length, '種類の要求はすべて以前の版と同じ'); }
  }
  console.log('今回', JSON.stringify(cost)); console.log('PASS'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
