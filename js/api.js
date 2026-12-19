/* ============================================================
 * 复学光屿 · 前端 API 客户端（自动探测后端，失败降级本地）
 * ------------------------------------------------------------
 * 探测顺序：同源 /api → http://127.0.0.1:8792/api
 * 后端不可用时 available() 返回 false，界面自动回退 localStorage。
 * ============================================================ */
(function (global) {
  'use strict';
  let base = null, probed = false;
  const CANDIDATES = ['', 'http://127.0.0.1:8792'];

  async function available() {
    if (probed) return !!base;
    probed = true;
    for (const b of CANDIDATES) {
      try {
        const r = await fetch(b + '/api/health', { cache:'no-store' });
        if (r.ok) { const j = await r.json(); if (j && j.ok) { base = b; return true; } }
      } catch (e) {}
    }
    return false;
  }
  function token(){ try { return localStorage.getItem('ri_token') || ''; } catch(e){ return ''; } }
  function setToken(t){ try { t ? localStorage.setItem('ri_token',t) : localStorage.removeItem('ri_token'); } catch(e){} }
  async function req(path, method, body, useToken) {
    const headers = { 'Content-Type':'application/json' };
    let url = base + path;
    if (useToken) {
      const t = token();
      if (t) {
        headers.Authorization = 'Bearer ' + t;
        // 部分网关会剥离 Authorization 头，故同时在 URL 参数携带 token
        url += (url.indexOf('?')>=0 ? '&' : '?') + '_t=' + encodeURIComponent(t);
      }
    }
    const r = await fetch(url, {
      method: method || 'GET', headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache:'no-store'
    });
    return r.json();
  }
  const api = {
    available, token, setToken,
    register: (u,p)=> req('/api/register','POST',{username:u,password:p}),
    login:    (u,p)=> req('/api/login','POST',{username:u,password:p}),
    logout:   ()=> req('/api/logout','POST',undefined,true),
    me:       ()=> req('/api/me','GET',undefined,true),
    getState: ()=> req('/api/state','GET',undefined,true),
    saveState:(s)=> req('/api/state','POST',{state:s},true),
    ask:      (q)=> req('/api/ai/ask','POST',{query:q}),
    // ---- 多用户联网 ----
    stats:      ()=> req('/api/stats','GET',undefined,false),
    holesList:  ()=> req('/api/holes/list','GET',undefined,false),
    holeAdd:    (text,tag)=> req('/api/holes/add','POST',{text,tag},true),
    holeEcho:   (id)=> req('/api/holes/echo','POST',{id},true),
    circlesList:(stage,interest)=> req('/api/circles/list?stage='+encodeURIComponent(stage||'all')+'&interest='+encodeURIComponent(interest||'all'),'GET',undefined,false),
    circleAdd:  (d)=> req('/api/circles/add','POST',d,true),
    circleLike: (id)=> req('/api/circles/like','POST',{id},true),
    peers:      ()=> req('/api/peers','GET',undefined,true)
  };
  global.ISApi = api;
})(window);
