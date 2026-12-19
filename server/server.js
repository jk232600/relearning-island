/* ============================================================
 * 复学光屿 · 后端服务（Node 内置 http，零第三方依赖）
 * 提供：静态前端托管 + REST API（账户 / 成长数据 / 智能辅助）
 * 默认监听 127.0.0.1:8792，仅供本机应用使用。
 * ============================================================ */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const db = require('./db');
const ai = require('./ai');

const ROOT = path.join(__dirname, '..'); // 前端项目根
const PORT = Number(process.env.PORT || 8792);
const MIME = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon'
};

function send(res, code, body, type){
  res.writeHead(code, { 'Content-Type': type||'application/json; charset=utf-8',
    'Cache-Control':'no-store', 'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type, Authorization' });
  res.end(body);
}
function json(res, code, obj){ send(res, code, JSON.stringify(obj)); }
function readBody(req){
  return new Promise(resolve=>{
    let data='';
    req.on('data', c=>{ data+=c; if(data.length>2e6) req.destroy(); });
    req.on('end', ()=>{ try{ resolve(JSON.parse(data||'{}')); }catch(e){ resolve({}); } });
  });
}
function bearer(req){
  // 优先读 URL 参数 _t：发布平台会注入自己的 Authorization (sit_*)，
  // 盖掉前端令牌，故必须以 URL 参数为准，header 仅作桌面版兜底。
  try {
    const t = new URL(req.url,'http://localhost').searchParams.get('_t');
    if (t) return t;
  } catch(e){}
  const h=req.headers.authorization||'';
  if(h.startsWith('Bearer ')) return h.slice(7);
  return null;
}

const api = {
  '/api/health': (req,res)=> json(res,200,{ ok:true, service:'复学光屿后端', version:'2.0', time:new Date().toISOString() }),
  '/api/logout': (req,res)=> json(res,200,db.logout(bearer(req))),
  '/api/me': (req,res)=>{ const u=db.userOf(bearer(req)); json(res,200,u?{ok:true,user:u}:{ok:false}); },
  '/api/state': async (req,res)=>{
    const tk=bearer(req);
    if(req.method==='GET') return json(res,200,db.getState(tk));
    if(req.method==='POST') return json(res,200,db.saveState(tk,(await readBody(req)).state));
    json(res,405,{ok:false,msg:'不支持的方法'});
  },
  '/api/ai/ask': async (req,res)=>{ const b=await readBody(req); json(res,200,ai.ask(b.query||'')); },
  // ---- 多用户联网 ----
  '/api/stats': (req,res)=> json(res,200,db.stats()),
  '/api/holes/list': (req,res)=> json(res,200,db.listHoles()),
  '/api/holes/add': async (req,res)=>{ const b=await readBody(req); json(res,200,db.addHole(bearer(req),b.text,b.tag)); },
  '/api/holes/echo': async (req,res)=>{ const b=await readBody(req); json(res,200,db.echoHole(bearer(req),b.id)); },
  '/api/circles/list': async (req,res)=>{
    const u = new URL(req.url,'http://localhost');
    json(res,200,db.listCircles(u.searchParams.get('stage'),u.searchParams.get('interest')));
  },
  '/api/circles/add': async (req,res)=>{ const b=await readBody(req); json(res,200,db.addCircle(bearer(req),b)); },
  '/api/circles/like': async (req,res)=>{ const b=await readBody(req); json(res,200,db.likeCircle(bearer(req),b.id)); },
  '/api/peers': (req,res)=> json(res,200,db.matchPeers(bearer(req)))
};

const server = http.createServer(async (req,res)=>{
  try {
    const u = new URL(req.url, 'http://localhost');
    const p = u.pathname;
    // CORS 预检
    if (req.method === 'OPTIONS') return send(res, 204, '');
    if (p.startsWith('/api/')) {
      if (p === '/api/register' || p === '/api/login') {
        const b = await readBody(req);
        return json(res,200, p==='/api/register'?db.register(b.username,b.password):db.login(b.username,b.password));
      }
      const handler = api[p];
      if (handler) return handler(req,res);
      return json(res,404,{ok:false,msg:'接口不存在'});
    }
    // 静态文件
    let file = p==='/' ? '/index.html' : p;
    file = decodeURIComponent(file).replace(/\.\./g,'');
    const full = path.join(ROOT, file);
    if (!full.startsWith(ROOT)) return send(res,403,'Forbidden','text/plain; charset=utf-8');
    fs.readFile(full,(err,data)=>{
      if(err) return send(res,404,'Not Found','text/plain; charset=utf-8');
      send(res,200,data,MIME[path.extname(full).toLowerCase()]||'application/octet-stream');
    });
  } catch(e){ json(res,500,{ok:false,msg:'服务内部错误',error:String(e&&e.message||e)}); }
});

// 云端发布：工具注入 PORT、不设 RI_DATA_DIR → 绑定 0.0.0.0 供反向代理访问
// 桌面版：main.js 设置了 RI_DATA_DIR → 保持 127.0.0.1，不暴露到局域网
const LISTEN_HOST = process.env.RI_DATA_DIR ? '127.0.0.1' : '0.0.0.0';
server.listen(PORT, LISTEN_HOST, ()=>{
  console.log('复学光屿后端已启动: http://'+LISTEN_HOST+':'+PORT);
});
module.exports = { server, PORT };
