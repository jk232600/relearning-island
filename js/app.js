/* ============================================================
 * 复学光屿 · 主应用（Vue 3）
 * ============================================================ */
(function(){
  'use strict';
  const { createApp, ref, reactive, computed, watch, nextTick, onMounted } = Vue;
  const D = window.ISData, AI = window.ISAI, Store = window.ISStore, Sim = window.ISSim, Api = window.ISApi;
  const STAGES = D.STAGES, STAGE_MAP = D.STAGE_MAP, INTERESTS = D.INTERESTS,
        EMERGENCY_TOOLS = D.EMERGENCY_TOOLS, LIGHT_TASKS = D.LIGHT_TASKS,
        LOST_TIME = D.LOST_TIME, SOCIAL_SCENES = D.SOCIAL_SCENES;

  createApp({
    setup(){
      const backendOn = ref(false);           // 是否连上后端
      const dataMode = ref('local');          // 'server' | 'local'，展示给用户
      const currentUser = ref(Store.currentUser());
      const state = reactive(Store.load(currentUser.value));
      const page = ref('home');
      const sidebarOpen = ref(false);
      const go = (k)=>{ page.value=k; sidebarOpen.value=false; nextTick(renderCharts); window.scrollTo(0,0); };

      const menus = [
        { key:'home',      name:'今日光屿',   icon:'🏠' },
        { key:'stage',     name:'我的阶段',   icon:'🎯' },
        { key:'emergency', name:'情绪急救包', icon:'🫧' },
        { key:'treehole',  name:'匿名树洞',   icon:'🌳' },
        { key:'circle',    name:'同好广场',   icon:'🧩' },
        { key:'checkin',   name:'成长记录',   icon:'📝' },
        { key:'dashboard', name:'成长看板',   icon:'📊' },
        { key:'route',     name:'成长航线',   icon:'🧭' },
        { key:'plan',      name:'复学规划',   icon:'✅' },
        { key:'ai',        name:'智能辅助',   icon:'🤖' },
        { key:'peers',     name:'经验互助',   icon:'💬' },
        { key:'losttime',  name:'时间迷茫',   icon:'⏳' },
        { key:'resources', name:'资源导航',   icon:'🧭' },
        { key:'articles',  name:'心理科普',   icon:'📚' },
        { key:'privacy',   name:'隐私与数据', icon:'🔒' }
      ];

      // 双写：本地始终缓存；连上后端且有令牌时同步到服务端
      function persist(){
        Store.save(state, currentUser.value);
        if(backendOn.value && Api.token() && Api.setToken){ Api.saveState(JSON.parse(JSON.stringify(state))).catch(()=>{}); }
      }
      const today = new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'});

      // ---------- 账户（本地演示级） ----------
      const authShow = ref(false), authMode = ref('login');
      const auth = reactive({ name:'', pwd:'' }), authMsg = ref('');
      function openAuth(mode){ authMode.value = mode||'login'; authMsg.value=''; auth.name=''; auth.pwd=''; authShow.value=true; }
      async function doRegister(){
        authMsg.value = '';
        if(backendOn.value){
          try{
            const r = await Api.register(auth.name, auth.pwd);
            if(!r.ok){ authMsg.value = r.msg; return; }
            Api.setToken(r.token); currentUser.value = r.user;
            Store.save({ __u:r.user }, null); // 记录本地用户名占位
            localStorage.setItem('ri_user', r.user);
            if(r.state) Object.assign(state, r.state); else Object.assign(state, Store.load(r.user));
          }catch(e){ authMsg.value='后端连接失败，请稍后重试'; return; }
        }else{
          const r = Store.register(auth.name, auth.pwd);
          if(!r.ok){ authMsg.value = r.msg; return; }
          currentUser.value = r.user;
          Object.assign(state, Store.load(r.user));
        }
        authShow.value=false; authMsg.value=''; page.value='home';
        refreshAfterLogin();
        nextTick(renderCharts);
      }
      async function doLogin(){
        authMsg.value = '';
        if(backendOn.value){
          try{
            const r = await Api.login(auth.name, auth.pwd);
            if(!r.ok){ authMsg.value = r.msg; return; }
            Api.setToken(r.token); currentUser.value = r.user;
            localStorage.setItem('ri_user', r.user);
            const s = await Api.getState();
            Object.assign(state, s.ok ? s.state : Store.load(r.user));
          }catch(e){ authMsg.value='后端连接失败，请稍后重试'; return; }
        }else{
          const r = Store.login(auth.name, auth.pwd);
          if(!r.ok){ authMsg.value = r.msg; return; }
          currentUser.value = r.user;
          Object.assign(state, Store.load(r.user));
        }
        authShow.value=false; authMsg.value=''; page.value='home';
        refreshAfterLogin();
        nextTick(renderCharts);
      }
      async function doLogout(){
        if(backendOn.value){
          try{ await Api.logout(); }catch(e){}
          Api.setToken('');
        }else{
          Store.logout();
        }
        localStorage.removeItem('ri_user');
        currentUser.value = null;
        Object.assign(state, Store.load(null));
        page.value='home'; authMsg.value='';
        nextTick(renderCharts);
      }

      // ---------- 首页 ----------
      const tips = D.POSITIVE_TIPS;
      const tipIndex = ref(0);
      const moodFaces = [
        { face:'😞', label:'很低', score:1.5 },{ face:'🙁', label:'偏低', score:2.5 },
        { face:'😐', label:'一般', score:3.2 },{ face:'🙂', label:'较好', score:4.0 },
        { face:'😄', label:'很好', score:4.8 }
      ];
      const streak = computed(()=> state.checkins.length);
      const avgMood = computed(()=>{
        const last = state.checkins.slice(-7);
        if(!last.length) return '—';
        return (last.reduce((s,c)=>s+ (+c.mood||0),0)/last.length).toFixed(1);
      });
      const doneTasks = computed(()=> state.tasks.filter(t=>t.done).length);
      function quickMood(score){
        const nextDay = state.checkins.length ? Math.max(...state.checkins.map(c=>c.day))+1 : 1;
        state.checkins.push({ day:nextDay, mood:score, sleep:7.5, energy:3.5, social:1, text:'心情速记' });
        persist();
        go('checkin');
      }

      // ---------- 首页：案例模拟（科普示意，非诊疗依据） ----------
      const cases = D.CASES;
      const selectedCaseId = ref(cases[0].id);
      const currentCase = computed(()=> cases.find(c=>c.id===selectedCaseId.value) || cases[0]);
      const caseParams = reactive({ routine:cases[0].knobs.routine, exercise:cases[0].knobs.exercise, social:cases[0].knobs.social });
      function selectCase(id){
        selectedCaseId.value = id;
        const c = currentCase.value;
        caseParams.routine=c.knobs.routine; caseParams.exercise=c.knobs.exercise; caseParams.social=c.knobs.social;
        nextTick(renderCharts);
      }
      function resetKnobs(){ selectCase(selectedCaseId.value); }
      const caseData = computed(()=> Sim.project(currentCase.value, caseParams, 14));
      watch(caseParams, ()=> nextTick(renderCharts), { deep:true });

      // ---------- 打卡 ----------
      const form = reactive({ mood:3.5, sleep:7.5, energy:3.5, social:1, text:'' });
      const savedHint = ref(false);
      const tendency = computed(()=> AI.analyzeTendency(form.text));
      const tendencyClass = computed(()=> tendency.value.label==='偏积极'?'pos':tendency.value.label==='偏消极'?'neg':'neu');
      const recentCheckins = computed(()=> state.checkins.slice(-6).reverse());
      function submitCheckin(){
        const nextDay = state.checkins.length ? Math.max(...state.checkins.map(c=>c.day))+1 : 1;
        state.checkins.push({ day:nextDay, mood:form.mood, sleep:form.sleep, energy:form.energy, social:form.social, text:form.text });
        form.text=''; persist();
        savedHint.value=true; setTimeout(()=>savedHint.value=false,2000);
        nextTick(renderCharts);
      }

      // ---------- 看板 ----------
      const emotionChart = ref(null), sleepChart = ref(null), kgChart = ref(null), caseChart = ref(null);
      const socialChart = ref(null);
      const badges = computed(()=>[
        { ico:'🌱', name:'勇敢启程', cond:'开始记录' },
        { ico:'🔥', name:'坚持之星', cond:'连续打卡≥7天' },
        { ico:'🧭', name:'规划达人', cond:'完成≥3项任务' },
        { ico:'💬', name:'主动求助', cond:'了解支持资源' },
        { ico:'⛵', name:'航线重启', cond:'点亮全部阶段' }
      ]);
      let charts = {};
      // 关键修复：v-if 切换页面会销毁并重建图表 DOM；若缓存实例仍绑定旧节点，
      // setOption 会画在已卸载的容器上导致"保存后看板空白"。每次渲染前校验绑定关系。
      function ensureChart(key, el){
        let c = charts[key];
        if(c){
          let stale = false;
          try { stale = !el || (c.getDom && c.getDom() !== el) || c.isDisposed(); }
          catch(e){ stale = true; }
          if(stale){ try{ c.dispose(); }catch(e){} delete charts[key]; c = null; }
        }
        if(!c && el && window.echarts){ c = echarts.init(el); charts[key] = c; }
        return c;
      }
      function renderCharts(){
        if(!window.echarts) return;
        if(page.value==='dashboard'){
          const days = state.checkins.map(c=>'D'+c.day);
          const em = ensureChart('em', emotionChart.value);
          if(em) em.setOption({
            color:['#2F6FB5'], grid:{left:40,right:16,top:30,bottom:30},
            tooltip:{trigger:'axis'},
            xAxis:{type:'category',data:days,axisLabel:{color:'#7A8CA3'}},
            yAxis:{type:'value',min:1,max:5,axisLabel:{color:'#7A8CA3'},splitLine:{lineStyle:{color:'#EEF2F7'}}},
            series:[{name:'心情',type:'line',smooth:true,data:state.checkins.map(c=>c.mood),
              areaStyle:{opacity:.12},symbolSize:6}]
          }, true);
          const sl = ensureChart('sl', sleepChart.value);
          if(sl) sl.setOption({
            color:['#2AA198','#E07B39'], grid:{left:40,right:16,top:34,bottom:30},
            tooltip:{trigger:'axis'}, legend:{data:['睡眠(h)','精力'],top:0},
            xAxis:{type:'category',data:days,axisLabel:{color:'#7A8CA3'}},
            yAxis:[{type:'value',min:4,max:10,axisLabel:{color:'#7A8CA3'},splitLine:{show:false}},
                   {type:'value',min:1,max:5,axisLabel:{color:'#7A8CA3'},splitLine:{lineStyle:{color:'#EEF2F7'}}}],
            series:[{name:'睡眠(h)',type:'bar',data:state.checkins.map(c=>c.sleep),itemStyle:{color:'#2AA198',borderRadius:[4,4,0,0]}},
                    {name:'精力',type:'line',yAxisIndex:1,data:state.checkins.map(c=>c.energy),smooth:true}]
          }, true);
          // 社交压力维度曲线（社交后记录的紧张程度，仅个人回看）
          if(socialChart.value){
            const sc = ensureChart('social', socialChart.value);
            if(sc){
              const logs = state.socialLogs;
              sc.setOption({
                color:['#E07B39','#2F6FB5'], grid:{left:40,right:16,top:34,bottom:30},
                tooltip:{trigger:'axis',formatter:function(ps){
                  let s=ps[0].axisValue+'<br/>';
                  ps.forEach(function(p){ s+=p.marker+p.seriesName+'：'+p.value+'<br/>'; });
                  const l=logs[ps[0].dataIndex]; if(l&&l.scene) s+='场景：'+socialSceneLabel(l.scene);
                  return s;
                }},
                legend:{data:['社交压力','心情'],top:0},
                xAxis:{type:'category',data:logs.map(function(l){return 'D'+l.day;}),
                  axisLabel:{color:'#7A8CA3'}},
                yAxis:{type:'value',min:1,max:5,axisLabel:{color:'#7A8CA3'},
                  splitLine:{lineStyle:{color:'#EEF2F7'}}},
                series:[
                  {name:'社交压力',type:'line',smooth:true,data:logs.map(function(l){return l.stress;}),
                    areaStyle:{opacity:.12},symbolSize:6},
                  {name:'心情',type:'line',smooth:true,data:logs.map(function(l){return l.mood;}),symbolSize:5}
                ]
              }, true);
            }
          }
        }
        if(page.value==='home' && caseChart.value){
          const cc = ensureChart('case', caseChart.value);
          if(cc){
            const cd = caseData.value, col = currentCase.value.color;
            cc.setOption({
              color:[col,'#2AA198'], grid:{left:38,right:14,top:34,bottom:28},
              tooltip:{trigger:'axis'}, legend:{data:['心情趋势','睡眠(h)'],top:0,textStyle:{color:'#7A8CA3',fontSize:11}},
              xAxis:{type:'category',data:cd.days,boundaryGap:false,axisLabel:{color:'#7A8CA3',fontSize:10}},
              yAxis:[{type:'value',min:1,max:5,axisLabel:{color:'#7A8CA3'},splitLine:{lineStyle:{color:'#EEF2F7'}}},
                     {type:'value',min:4,max:10,axisLabel:{color:'#7A8CA3'},splitLine:{show:false}}],
              series:[{name:'心情趋势',type:'line',smooth:true,data:cd.mood,areaStyle:{opacity:.12},symbolSize:5},
                      {name:'睡眠(h)',type:'line',yAxisIndex:1,data:cd.sleep,smooth:true,symbol:'none',lineStyle:{type:'dashed',width:2}}]
            }, true);
          }
        }
        if(page.value==='ai' && kgChart.value){
          const kg = ensureChart('kg', kgChart.value);
          if(kg){
            const catColor = {'中枢':'#E07B39','心理资源':'#2F6FB5','转介渠道':'#7A5FB5',
                              '复学流程':'#2AA198','自助方法':'#3E9D5B'};
            kg.setOption({
              tooltip:{},
              series:[{
                type:'graph', layout:'force', roam:true,
                data:D.KG.nodes.map(n=>({name:n.label, category:n.cat,
                  symbolSize:n.cat==='中枢'?70:52,
                  itemStyle:{color:catColor[n.cat]||'#888'},
                  label:{color:'#fff',fontSize:10,show:true}})),
                links:D.KG.links,
                categories:Object.keys(catColor).map(name=>({name})),
                force:{repulsion:260,edgeLength:[80,150]},
                lineStyle:{color:'#C7D4E2',width:1.4},
                emphasis:{focus:'adjacency'}
              }]
            }, true);
          }
        }
      }

      // ---------- 成长航线 ----------
      const stages = D.STAGES;
      const milestonesByStage = (key)=> state.milestones.filter(m=>m.stage===key);

      // ---------- 规划 ----------
      const progressPct = computed(()=> state.tasks.length? Math.round(doneTasks.value/state.tasks.length*100):0);
      const newTask = ref('');
      function addTask(){
        const t=newTask.value.trim(); if(!t) return;
        state.tasks.push({ id:Date.now(), stage:state.stage||'adapt', title:t, done:false, tag:'自定义' });
        newTask.value=''; persist();
      }
      const processGuide = D.PROCESS_GUIDE;

      // ---------- 智能辅助 ----------
      const aiQuery = ref(''), aiAnswer = ref(null), aiLoading = ref(false);
      const quickQuestions = ['复学申请要准备什么？','作息乱了怎么办？','如何和辅导员沟通？','什么时候需要寻求专业帮助？'];
      async function askAI(){
        const q=aiQuery.value.trim(); if(!q) return;
        aiLoading.value=true;
        if(backendOn.value){
          try{ aiAnswer.value = await Api.ask(q); }
          catch(e){ aiAnswer.value = AI.ask(q); }
          aiLoading.value=false;
        }else{
          setTimeout(()=>{ aiAnswer.value=AI.ask(q); aiLoading.value=false; }, 350);
        }
      }

      // ---------- 同辈互助 ----------
      const postTags = ['复学适应','沟通准备','自助方法','情绪调适','其他'];
      const post = reactive({ title:'', tag:'复学适应', body:'' });
      const postHint = ref(false);
      const allPosts = computed(()=>{
        const mine = state.myPosts.map(p=>({...p, author:'我（匿名）', time:'刚刚', reviewed:false, pending:true}));
        return [...mine, ...state.posts];
      });
      function submitPost(){
        if(!post.title.trim() || !post.body.trim()) return;
        const bad = /包治|治愈|停药|换药|一定是抑郁|确诊|保证好/;
        if(bad.test(post.body)){ alert('内容含可能被误解为诊断或疗效的表述，请修改后再提交。'); return; }
        state.myPosts.unshift({ id:Date.now(), title:post.title, tag:post.tag, body:post.body, likes:0 });
        post.title=''; post.body=''; persist();
        postHint.value=true; setTimeout(()=>postHint.value=false,2500);
      }
      function likePost(p){ p.likes=(p.likes||0)+1; if(!p.pending) persist(); }

      // ---------- 资源导航 ----------
      const resources = D.RESOURCES;
      const moodNote = ref(''), noteResult = ref('');
      function checkNote(){
        const t=moodNote.value.trim();
        noteResult.value = t ? AI.ask(t).answer : '写下你想说的，再点一次看看。';
      }

      // ---------- 科普 ----------
      const articles = D.ARTICLES;
      const currentArticle = ref(null);
      const openArticle = (a)=> currentArticle.value=a;

      // ---------- 隐私 ----------
      const privacyHint = ref('');
      function exportData(){
        const data=Store.exportJSON(state);
        const blob=new Blob([data],{type:'application/json;charset=utf-8'});
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);
        a.download='复学光屿-我的成长记录-'+new Date().toISOString().slice(0,10)+'.json';
        a.click(); URL.revokeObjectURL(a.href);
        privacyHint.value='已导出，请妥善保管该文件（含敏感个人信息）。';
      }
      function confirmClear(){
        if(confirm('确定要清除本机全部数据吗？此操作不可恢复。')){
          Object.assign(state, Store.reset(currentUser.value));
          privacyHint.value='已清除本机全部数据，示例数据已重新载入。';
          nextTick(renderCharts);
        }
      }

      // ================= 多用户联网 · 新增模块 =================
      const onlineStats = reactive({ users:0, holes:0, circles:0, stageCount:{} });
      const currentStage = computed(()=> STAGE_MAP[state.stage] || STAGES[0]);
      const currentTasks = computed(()=> LIGHT_TASKS[state.stage] || []);

      // ---- 我的阶段 + 兴趣 ----
      function setStage(key){
        state.stage = key;
        persist();
        refreshAfterLogin();
      }
      function toggleInterest(name){
        const i = state.interests.indexOf(name);
        if (i>=0) state.interests.splice(i,1); else state.interests.push(name);
        persist();
        if(backendOn.value) loadPeers();
      }

      // ---- 情绪急救包 ----
      const activeTool = ref(null);
      const breathRunning = ref(false);
      const breathPhase = ref('准备');
      let breathTimer = null;
      function openTool(t){
        activeTool.value = t;
        breathRunning.value = false;
        if(breathTimer){ clearInterval(breathTimer); breathTimer=null; }
        if(t.id==='breath' && !state.emergencyDone.includes(t.id)){
          state.emergencyDone.push(t.id); persist();
        }
      }
      function closeTool(){
        activeTool.value = null; breathRunning.value=false;
        if(breathTimer){ clearInterval(breathTimer); breathTimer=null; }
      }
      function toggleBreath(){
        if(breathRunning.value){
          breathRunning.value=false;
          if(breathTimer){ clearInterval(breathTimer); breathTimer=null; }
          breathPhase.value='已暂停';
          return;
        }
        breathRunning.value=true;
        const seq=[{n:'吸气 4 秒',s:4000},{n:'屏息 7 秒',s:7000},{n:'呼气 8 秒',s:8000}];
        let i=0;
        function step(){
          if(!breathRunning.value) return;
          breathPhase.value=seq[i%3].n;
          breathTimer=setTimeout(step, seq[i%3].s);
          i++;
        }
        step();
      }

      // ---- 匿名树洞 ----
      const holes = ref([]);
      const holeText = ref(''), holeTag = ref('倾诉');
      const holeTags = ['倾诉','时间焦虑','社交紧张','小进步','其他'];
      const holeHint = ref('');
      async function loadHoles(){
        if(backendOn.value){
          try{ const r=await Api.holesList(); if(r.ok) holes.value=r.holes; }
          catch(e){ holes.value = D.HOLES_EXAMPLE; }
        }else{
          holes.value = D.HOLES_EXAMPLE;
        }
      }
      async function submitHole(){
        const t=holeText.value.trim();
        if(t.length<2) return;
        if(!currentUser.value){ openAuth('login'); return; }
        if(backendOn.value){
          try{
            const r=await Api.holeAdd(t,holeTag.value);
            if(r.ok){ holeText.value=''; holeHint.value='已匿名发布 ✓'; await loadHoles(); }
            else holeHint.value=r.msg;
          }catch(e){ holeHint.value='发布失败，请重试'; }
        }else{
          holes.value.unshift({ id:'local'+Date.now(), text:t, tag:holeTag.value,
            time:'刚刚', echoes:[] });
          holeText.value=''; holeHint.value='已发布（本地演示）✓';
        }
        setTimeout(()=>holeHint.value='',2500);
      }
      async function echoHole(h){
        if(!currentUser.value){ openAuth('login'); return; }
        if(backendOn.value && !String(h.id).startsWith('seed')){
          try{ const r=await Api.holeEcho(h.id); if(r.ok) h.echoes=Array(r.echoes).fill('x'); }
          catch(e){}
        }else{
          h.echoes = h.echoes || [];
          h.echoes.push('me');
        }
      }

      // ---- 同好广场（圈子动态） ----
      const circles = ref([]);
      const circleFilter = reactive({ stage:'all', interest:'all' });
      const circleText = ref(''), circleKind = ref('动态'), circleHint = ref('');
      const circleKinds = ['动态','轻社交打卡','小进步','求助'];
      async function loadCircles(){
        if(backendOn.value){
          try{ const r=await Api.circlesList(circleFilter.stage, circleFilter.interest); if(r.ok) circles.value=r.circles; }
          catch(e){ circles.value=filterLocalCircles(); }
        }else{
          circles.value = filterLocalCircles();
        }
      }
      function filterLocalCircles(){
        let list = D.CIRCLES_EXAMPLE.slice();
        if(circleFilter.stage!=='all') list=list.filter(c=>c.stage===circleFilter.stage);
        if(circleFilter.interest!=='all') list=list.filter(c=>(c.interests||[]).indexOf(circleFilter.interest)>=0);
        return list;
      }
      async function submitCircle(){
        const t=circleText.value.trim();
        if(t.length<2) return;
        if(!currentUser.value){ openAuth('login'); return; }
        const payload={ text:t, kind:circleKind.value,
          nickname:state.nickname||currentUser.value, stage:state.stage, interests:state.interests };
        if(backendOn.value){
          try{
            const r=await Api.circleAdd(payload);
            if(r.ok){ circleText.value=''; circleHint.value='已发布到广场 ✓'; await loadCircles(); refreshStats(); }
            else circleHint.value=r.msg;
          }catch(e){ circleHint.value='发布失败，请重试'; }
        }else{
          circles.value.unshift(Object.assign({ id:'local'+Date.now(), author:'我', time:'刚刚', likes:[], replies:[] }, payload));
          circleText.value=''; circleHint.value='已发布（本地演示）✓';
        }
        setTimeout(()=>circleHint.value='',2500);
      }
      async function likeCircle(c){
        if(!currentUser.value){ openAuth('login'); return; }
        c.likes = c.likes || [];
        const mineIdx = c.likes.indexOf('me');
        if(backendOn.value && !String(c.id).startsWith('seed')){
          try{ const r=await Api.circleLike(c.id); if(r.ok){ c.likes = Array(r.likes).fill('x'); } }
          catch(e){}
        }else{
          if(mineIdx>=0) c.likes.splice(mineIdx,1); else c.likes.push('me');
        }
      }
      watch(()=>({s:circleFilter.stage,i:circleFilter.interest}), ()=> loadCircles(), {deep:true});

      // ---- 兴趣匹配同好 ----
      const peers = ref([]);
      async function loadPeers(){
        if(!backendOn.value || !currentUser.value){ peers.value=[]; return; }
        try{ const r=await Api.peers(); if(r.ok) peers.value=r.peers; }
        catch(e){ peers.value=[]; }
      }

      // ---- 轻社交任务 ----
      function toggleLightTask(t){
        const i=state.lightDone.indexOf(t.id);
        if(i>=0) state.lightDone.splice(i,1); else state.lightDone.push(t.id);
        persist();
      }
      function shareTask(t){
        circleText.value='我完成了「'+t.title+'」。'+t.desc;
        circleKind.value='轻社交打卡';
        go('circle');
      }

      // ---- 社交压力打卡 ----
      const socialForm = reactive({ scene:'class', stress:3, mood:3.5, note:'' });
      const socialSaved = ref(false);
      function submitSocialLog(){
        const day=state.socialLogs.length+1;
        state.socialLogs.push({ day, scene:socialForm.scene, stress:socialForm.stress,
          mood:socialForm.mood, note:socialForm.note, time:new Date().toISOString() });
        socialForm.note=''; persist();
        socialSaved.value=true; setTimeout(()=>socialSaved.value=false,2000);
        nextTick(renderCharts);
      }
      const socialSceneLabel = (k)=>{ const s=SOCIAL_SCENES.find(x=>x.key===k); return s?s.label:k; };

      // ---- 联网统计与登录态刷新 ----
      async function refreshStats(){
        if(!backendOn.value) return;
        try{ const r=await Api.stats(); if(r.ok) Object.assign(onlineStats,r); }
        catch(e){}
      }
      function refreshAfterLogin(){
        if(backendOn.value){ loadPeers(); refreshStats(); }
      }

      async function initBackend(){
        const ok = await Api.available();
        backendOn.value = ok;
        dataMode.value = ok ? 'server' : 'local';
        if(ok){
          // 有令牌则校验并恢复服务端数据；无令牌则游客态用本地示例
          if(Api.token()){
            try{
              const me = await Api.me();
              if(me.ok){ currentUser.value = me.user; localStorage.setItem('ri_user', me.user); }
              else { Api.setToken(''); currentUser.value = null; }
            }catch(e){ /* 保持本地态 */ }
            const s = await Api.getState().catch(()=>({ok:false}));
            if(s.ok) Object.assign(state, s.state);
          }
        }
        // 加载共享社交内容与统计（游客态用本地示例）
        loadHoles(); loadCircles(); refreshStats(); loadPeers();
        nextTick(renderCharts);
      }
      onMounted(()=>{ nextTick(renderCharts); initBackend(); });
      window.addEventListener('resize',()=>{ Object.values(charts).forEach(c=>{ try{ c&&!c.isDisposed()&&c.resize(); }catch(e){} }); });

      return {
        state, page, sidebarOpen, go, menus, persist, today, backendOn, dataMode,
        currentUser, authShow, authMode, auth, authMsg, openAuth, doRegister, doLogin, doLogout,
        tips, tipIndex, moodFaces, streak, avgMood, doneTasks, quickMood,
        cases, selectedCaseId, currentCase, caseParams, selectCase, resetKnobs, caseData,
        form, savedHint, tendency, tendencyClass, recentCheckins, submitCheckin,
        emotionChart, sleepChart, kgChart, caseChart, socialChart, badges, stages, milestonesByStage,
        progressPct, newTask, addTask, processGuide,
        aiQuery, aiAnswer, aiLoading, quickQuestions, askAI,
        postTags, post, postHint, allPosts, submitPost, likePost,
        resources, moodNote, noteResult, checkNote,
        articles, currentArticle, openArticle,
        exportData, confirmClear, privacyHint,
        // 五阶段 / 联网
        onlineStats, currentStage, currentTasks, setStage, toggleInterest, STAGES, INTERESTS,
        // 急救包
        EMERGENCY_TOOLS, activeTool, openTool, closeTool, breathRunning, breathPhase, toggleBreath,
        // 树洞
        holes, holeText, holeTag, holeTags, holeHint, loadHoles, submitHole, echoHole,
        // 圈子
        circles, circleFilter, circleText, circleKind, circleKinds, circleHint,
        loadCircles, submitCircle, likeCircle, STAGE_MAP,
        // 同好
        peers, loadPeers,
        // 轻社交任务 / 社交压力
        LIGHT_TASKS, toggleLightTask, shareTask,
        socialForm, socialSaved, submitSocialLog, socialSceneLabel, SOCIAL_SCENES,
        // 时间迷茫
        LOST_TIME
      };
    }
  }).mount('#app');
})();
