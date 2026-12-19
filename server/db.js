/* ============================================================
 * 复学光屿 · 后端数据层（多用户联网版）
 * 零第三方依赖，JSON 文件持久化。数据仅存服务端本机，不上传外网。
 * 个人数据按用户隔离；社交内容（树洞/圈子动态）为共享但脱敏。
 * ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const seed = require('./seed');

// Electron 打包后 __dirname 位于只读 asar；由主进程指定用户可写目录。
const DATA_DIR = process.env.RI_DATA_DIR || path.join(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

function emptyDB() {
  return { users:{}, sessions:{}, holes:[], circles:[], seq:1, version:2 };
}
function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive:true });
}
function read() {
  ensureDir();
  try {
    const db = JSON.parse(fs.readFileSync(STORE_FILE,'utf8'));
    // 兼容旧版本：补齐新增字段
    if (!db.holes) db.holes = [];
    if (!db.circles) db.circles = [];
    if (!db.seq) db.seq = 1;
    if (!db.users) db.users = {};
    if (!db.sessions) db.sessions = {};
    return db;
  } catch (e) {
    const d = emptyDB();
    write(d);
    return d;
  }
}
function write(db) {
  ensureDir();
  const tmp = STORE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, STORE_FILE);
}

function hashPwd(pwd, salt) {
  salt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pwd), salt, 32).toString('hex');
  return salt + ':' + hash;
}
function verifyPwd(pwd, stored) {
  try { return hashPwd(pwd, stored.split(':')[0]) === stored; } catch(e){ return false; }
}
function token() { return crypto.randomBytes(24).toString('hex'); }

function initialState() {
  return {
    initialized: true,
    stage: 'collapse',
    interests: [],
    nickname: '',
    checkins: seed.CHECKINS_EXAMPLE,
    milestones: seed.MILESTONES_EXAMPLE,
    tasks: seed.TASKS_EXAMPLE,
    posts: seed.POSTS_EXAMPLE,
    myPosts: [],
    socialLogs: [],        // 社交压力打卡 {day, scene, stress, mood, note}
    lightDone: [],         // 完成的轻社交任务 id
    emergencyDone: []      // 使用过的急救工具 id
  };
}

// ---------- 账户 ----------
function register(username, password) {
  username = String(username||'').trim();
  const db = read();
  if (username.length < 2) return { ok:false, msg:'用户名至少 2 个字符' };
  if (String(password||'').length < 4) return { ok:false, msg:'口令至少 4 位' };
  if (db.users[username]) return { ok:false, msg:'该用户名已存在，请直接登录' };
  const fresh = initialState();
  db.users[username] = { pwd:hashPwd(password), createdAt:new Date().toISOString(), state:fresh };
  const tk = token();
  db.sessions[tk] = username;
  write(db);
  return { ok:true, msg:'注册成功，已进入你的光屿', user:username, token:tk, state:fresh };
}
function login(username, password) {
  username = String(username||'').trim();
  const db = read();
  const u = db.users[username];
  if (!u) return { ok:false, msg:'用户不存在，请先注册' };
  if (!verifyPwd(password, u.pwd)) return { ok:false, msg:'口令不正确' };
  const tk = token();
  db.sessions[tk] = username;
  write(db);
  return { ok:true, msg:'欢迎回来', user:username, token:tk };
}
function logout(tk) {
  const db = read();
  if (tk && db.sessions[tk]) { delete db.sessions[tk]; write(db); }
  return { ok:true };
}
function userOf(tk) {
  const db = read();
  return tk && db.sessions[tk] ? db.sessions[tk] : null;
}
function getState(tk) {
  const db = read();
  const u = userOf(tk);
  if (!u) return { ok:false, msg:'未登录或会话已过期' };
  const st = db.users[u].state || {};
  // 补齐新字段（兼容旧账户数据）
  ['interests','socialLogs','lightDone','emergencyDone'].forEach(function(k){
    if (!Array.isArray(st[k])) st[k] = [];
  });
  if (!st.stage) st.stage = 'collapse';
  return { ok:true, state:st };
}
function saveState(tk, state) {
  const db = read();
  const u = userOf(tk);
  if (!u) return { ok:false, msg:'未登录或会话已过期' };
  db.users[u].state = state;
  write(db);
  return { ok:true };
}

// ---------- 多用户社交：统计 ----------
function stats() {
  const db = read();
  const stageCount = {};
  Object.keys(db.users).forEach(function(u){
    const s = (db.users[u].state||{}).stage || 'collapse';
    stageCount[s] = (stageCount[s]||0) + 1;
  });
  return { ok:true, users:Object.keys(db.users).length, holes:db.holes.length,
    circles:db.circles.length, stageCount:stageCount };
}

// ---------- 匿名树洞 ----------
function listHoles() {
  const db = read();
  return { ok:true, holes:db.holes.slice(-50).reverse() };
}
function addHole(tk, text, tag) {
  const db = read();
  const u = userOf(tk);
  if (!u) return { ok:false, msg:'请先登录后再倾诉' };
  text = String(text||'').trim();
  if (text.length < 2) return { ok:false, msg:'写点什么吧' };
  if (text.length > 500) text = text.slice(0,500);
  const item = { id:'h'+Date.now()+crypto.randomBytes(3).toString('hex'),
    text:text, tag:tag||'倾诉', time:new Date().toISOString(), echoes:[], owner:u };
  db.holes.push(item);
  if (db.holes.length > 300) db.holes = db.holes.slice(-300);
  write(db);
  return { ok:true, hole:item };
}
function echoHole(tk, id) {
  const db = read();
  const u = userOf(tk);
  if (!u) return { ok:false, msg:'请先登录' };
  const h = db.holes.find(function(x){ return x.id===id; });
  if (!h) return { ok:false, msg:'内容不存在' };
  h.echoes = h.echoes || [];
  if (h.echoes.indexOf(u) < 0) h.echoes.push(u);
  write(db);
  return { ok:true, echoes:h.echoes.length };
}

// ---------- 圈子动态（低压力社交广场） ----------
function listCircles(stage, interest) {
  const db = read();
  let list = db.circles.slice();
  if (stage && stage!=='all') list = list.filter(function(x){ return x.stage===stage; });
  if (interest && interest!=='all') list = list.filter(function(x){ return (x.interests||[]).indexOf(interest)>=0; });
  return { ok:true, circles:list.slice(-60).reverse() };
}
function addCircle(tk, data) {
  const db = read();
  const u = userOf(tk);
  if (!u) return { ok:false, msg:'请先登录' };
  const text = String(data.text||'').trim();
  if (text.length < 2) return { ok:false, msg:'写点什么吧' };
  const st = db.users[u].state || {};
  const item = {
    id:'c'+Date.now()+crypto.randomBytes(3).toString('hex'),
    author:u,
    nickname:String(data.nickname||st.nickname||u).slice(0,16),
    stage:String(data.stage||st.stage||'collapse'),
    interests:Array.isArray(data.interests) ? data.interests.slice(0,6) : (st.interests||[]).slice(0,6),
    text:text.slice(0,400),
    kind:String(data.kind||'动态'),
    time:new Date().toISOString(),
    likes:[], replies:[]
  };
  db.circles.push(item);
  if (db.circles.length > 300) db.circles = db.circles.slice(-300);
  write(db);
  return { ok:true, circle:item };
}
function likeCircle(tk, id) {
  const db = read();
  const u = userOf(tk);
  if (!u) return { ok:false, msg:'请先登录' };
  const c = db.circles.find(function(x){ return x.id===id; });
  if (!c) return { ok:false, msg:'内容不存在' };
  c.likes = c.likes || [];
  const i = c.likes.indexOf(u);
  if (i>=0) c.likes.splice(i,1); else c.likes.push(u);
  write(db);
  return { ok:true, likes:c.likes.length, liked:c.likes.indexOf(u)>=0 };
}

// ---------- 兴趣匹配：找同好（只返回脱敏画像，不暴露个人数据） ----------
function matchPeers(tk) {
  const db = read();
  const me = userOf(tk);
  const myState = me ? (db.users[me].state||{}) : {};
  const myInterests = myState.interests || [];
  const peers = Object.keys(db.users).filter(function(u){ return u!==me; }).map(function(u){
    const st = db.users[u].state || {};
    const its = st.interests || [];
    const common = its.filter(function(i){ return myInterests.indexOf(i)>=0; });
    return {
      user:'同伴'+u.slice(0,2)+'**',
      stage:st.stage||'collapse',
      interests:its,
      common:common,
      score:common.length*10 + (st.stage===myState.stage ? 5 : 0)
    };
  });
  peers.sort(function(a,b){ return b.score-a.score; });
  return { ok:true, peers:peers.slice(0,12), myInterests:myInterests };
}

module.exports = {
  register, login, logout, userOf, getState, saveState, stats,
  listHoles, addHole, echoHole,
  listCircles, addCircle, likeCircle, matchPeers,
  read, write
};
