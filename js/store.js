/* ============================================================
 * 复学光屿 · 本地存储层
 * 数据仅保存在浏览器本地（localStorage），默认私密，不上传、不外发。
 * 支持导出与一键删除（注销）。
 * ------------------------------------------------------------
 * 账户说明：本作品为参赛演示原型，账户系统为"本地演示级"实现：
 *   - 用户名 + 口令，口令仅做简单散列后存本机，不做服务端鉴权；
 *   - 不用于真实身份识别，不采集邮箱/手机号等个人敏感信息；
 *   - 每个账户的成长数据相互隔离，退出登录后不共享。
 * 真实生产环境应改为服务端认证 + 传输加密 + 敏感信息单独同意。
 * ============================================================ */
(function (global) {
  'use strict';
  const KEY = 'relearning_island_v1';
  const USERS_KEY = 'relearning_island_users_v1';
  const SESSION_KEY = 'relearning_island_session_v1';
  const D = global.ISData;

  function deepClone(o){ return JSON.parse(JSON.stringify(o)); }

  function defaults() {
    return {
      initialized: true,
      checkins: deepClone(D.CHECKINS_EXAMPLE),
      milestones: deepClone(D.MILESTONES_EXAMPLE),
      tasks: deepClone(D.TASKS_EXAMPLE),
      posts: deepClone(D.POSTS_EXAMPLE),
      myPosts: [],
      stage: 'collapse',
      interests: [],
      nickname: '',
      socialLogs: [],
      lightDone: [],
      emergencyDone: []
    };
  }

  // ---------- 演示级口令散列（非生产级安全） ----------
  function hashPwd(str){
    let h = 5381;
    const s = String(str||'');
    for(let i=0;i<s.length;i++){ h = ((h<<5) + h + s.charCodeAt(i)) | 0; }
    return 'h' + (h>>>0).toString(16);
  }
  function dataKey(user){ return user ? KEY + '__' + encodeURIComponent(user) : KEY; }
  function readUsers(){
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}') || {}; }
    catch(e){ return {}; }
  }
  function writeUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

  // ---------- 账户 ----------
  function register(username, password){
    const name = String(username||'').trim();
    if(name.length < 2) return { ok:false, msg:'用户名至少 2 个字符' };
    if(String(password||'').length < 4) return { ok:false, msg:'口令至少 4 位' };
    const users = readUsers();
    if(users[name]) return { ok:false, msg:'该用户名已存在，请直接登录' };
    users[name] = { pwd: hashPwd(password), createdAt: new Date().toISOString() };
    writeUsers(users);
    localStorage.setItem(SESSION_KEY, name);
    // 新账户初始化一份独立数据
    const d = defaults();
    localStorage.setItem(dataKey(name), JSON.stringify(d));
    return { ok:true, msg:'注册成功，已进入你的光屿', user:name };
  }
  function login(username, password){
    const name = String(username||'').trim();
    const users = readUsers();
    if(!users[name]) return { ok:false, msg:'用户不存在，请先注册' };
    if(users[name].pwd !== hashPwd(password)) return { ok:false, msg:'口令不正确' };
    localStorage.setItem(SESSION_KEY, name);
    return { ok:true, msg:'欢迎回来', user:name };
  }
  function logout(){ localStorage.removeItem(SESSION_KEY); }
  function currentUser(){
    try {
      const u = localStorage.getItem(SESSION_KEY);
      return u || null;
    } catch(e){ return null; }
  }

  // ---------- 成长数据（按用户隔离） ----------
  function migrate(d) {
    ['interests','socialLogs','lightDone','emergencyDone'].forEach(function(k){
      if (!Array.isArray(d[k])) d[k] = [];
    });
    if (!d.stage) d.stage = 'collapse';
    if (!d.myPosts) d.myPosts = [];
    return d;
  }
  function load(user) {
    const key = dataKey(user);
    try {
      const raw = localStorage.getItem(key);
      if (raw) return migrate(JSON.parse(raw));
    } catch(e) {}
    const d = defaults();
    save(d, user);
    return d;
  }
  function save(state, user) {
    try { localStorage.setItem(dataKey(user), JSON.stringify(state)); } catch(e) {}
  }
  function reset(user) {
    localStorage.removeItem(dataKey(user));
    return defaults();
  }
  function clearAll(user) { localStorage.removeItem(dataKey(user)); }
  function exportJSON(state) {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      notice: '本文件为本人成长记录的本地导出，属敏感个人信息，请妥善保管。',
      data: state
    }, null, 2);
  }

  global.ISStore = { load, save, reset, clearAll, exportJSON,
    register, login, logout, currentUser, hashPwd };
})(window);
