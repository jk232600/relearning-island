/* ============================================================
 * 复学光屿 · 共享领域模型（五阶段 / 兴趣 / 任务）
 * 同构模块：浏览器 window.ISModel，Node require() 均可使用。
 * 五阶段为"成长叙事框架"，非临床分期，不做诊断或风险分级。
 * ============================================================ */
(function (root, factory) {
  'use strict';
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.ISModel = model;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 五阶段：崩溃 → 喘息 → 探索 → 摇摆 → 稳定
  const STAGES = [
    { key:'collapse', name:'崩溃期', icon:'🌊', color:'#C0392B',
      desc:'情绪易爆发，烦躁、低落、抗拒',
      pressure:'陌生节奏、他人目光、学业落差',
      need:'先稳住情绪，被看见而非被评判',
      focus:'情绪急救 · 匿名树洞',
      tips:['先照顾情绪，再处理事情','允许今天只做一件小事','这不是你的错，也不必一个人扛'] },
    { key:'breath', name:'喘息期', icon:'🫧', color:'#7A5FB5',
      desc:'情绪趋稳，仍警惕校园，倾向独处',
      pressure:'对环境的警惕、不敢主动社交',
      need:'安全的独处，不急于融入',
      focus:'正念安定 · 观察校园',
      tips:['独处也是一种恢复','观察，不算落后','准备好再出发，来得及'] },
    { key:'explore', name:'探索期', icon:'🌱', color:'#E07B39',
      desc:'尝试接触校园，担心被排斥',
      pressure:'社交迟到者困境、评价恐惧',
      need:'低门槛的社交起点',
      focus:'轻社交任务 · 兴趣匹配',
      tips:['一句早安，就是很好的开始','被拒绝不代表你不好','找到同好，比融入所有人更重要'] },
    { key:'swing', name:'摇摆期', icon:'🎢', color:'#2F6FB5',
      desc:'想融入与想退缩反复拉扯',
      pressure:'一次失败就退缩，一次互动又振作',
      need:'接纳反复，稳定节奏',
      focus:'社交压力记录 · 复盘',
      tips:['反复不是退步，是常态','把"又一次"改成"这次不同"','你已经比昨天多了一点经验'] },
    { key:'stable', name:'稳定期', icon:'⛵', color:'#2AA198',
      desc:'社交圈渐稳，能自主调节情绪',
      pressure:'巩固节奏、面向未来',
      need:'看见成长，规划未来',
      focus:'成长记录 · 未来导航',
      tips:['走过的路，都成了你的底气','把节奏握在自己手里','你也可以成为别人的光'] }
  ];
  const STAGE_MAP = {};
  STAGES.forEach(function(s){ STAGE_MAP[s.key] = s; });

  // 兴趣标签（用于低压力兴趣匹配）
  const INTERESTS = ['阅读','绘画','音乐','运动','摄影','游戏','手作','电影','编程','植物','美食','徒步'];

  // 情绪急救包（低风险自助工具，非医疗手段）
  const EMERGENCY_TOOLS = [
    { id:'breath', name:'4-7-8 呼吸', icon:'🌬️', minute:1,
      desc:'吸气 4 秒、屏息 7 秒、呼气 8 秒，重复 3 轮。快速平复身体反应。',
      steps:['鼻吸气 4 秒','屏息 7 秒','口缓慢呼气 8 秒'], src:'心理科普知识库（示例）' },
    { id:'ground', name:'5-4-3-2-1 着陆', icon:'🖐️', minute:2,
      desc:'说出看到的 5 样、摸到的 4 样、听到的 3 样、闻到的 2 样、尝到的 1 样。把注意力带回当下。',
      steps:['看见 5 样','摸到 4 样','听到 3 样','闻到 2 样','尝到 1 样'], src:'心理科普知识库（示例）' },
    { id:'mindful', name:'正念一分钟', icon:'🧘', minute:1,
      desc:'把注意力放在呼吸上，念头来了就轻轻放回去，不评判自己。',
      steps:['坐直，闭眼','感受呼吸起伏','念头来了，温柔地放回'], src:'心理科普知识库（示例）' },
    { id:'anchor', name:'安全锚点', icon:'⚓', minute:2,
      desc:'在心里构建一个让你安稳的场景，细节越具体越好，情绪激动时回到这里。',
      steps:['想一个安心的地方','加入画面、声音、触感','深呼吸，停在这里'], src:'心理科普知识库（示例）' }
  ];

  // 分阶段轻社交任务（完成后给予正向反馈，降低社交门槛）
  const LIGHT_TASKS = {
    collapse: [
      { id:'c1', title:'向室友说一句"早"', desc:'不用多说，一句就好。', reward:'🌱 勇气' },
      { id:'c2', title:'在树洞写下今天的感受', desc:'匿名，不会被评判。', reward:'🫧 表达' }
    ],
    breath: [
      { id:'b1', title:'在校园里走一条固定的小路', desc:'只是走走，不要求遇见谁。', reward:'🌿 安定' },
      { id:'b2', title:'观察并记录 3 个校园细节', desc:'比如一棵树、一张长椅。', reward:'👀 观察' }
    ],
    explore: [
      { id:'e1', title:'和同学分享一个小零食', desc:'递出去，笑一下。', reward:'🍬 联结' },
      { id:'e2', title:'参加一次小型班级或社团活动', desc:'待 15 分钟就算完成。', reward:'🎈 尝试' },
      { id:'e3', title:'找一位同兴趣的同学聊两句', desc:'从兴趣开始，压力最小。', reward:'🧩 同好' }
    ],
    swing: [
      { id:'s1', title:'记录一次社交后的感受', desc:'无论好坏，都值得被看见。', reward:'📝 觉察' },
      { id:'s2', title:'把"失败了"改写成"学到了"', desc:'换一个角度看同一件事。', reward:'🔄 重构' }
    ],
    stable: [
      { id:'t1', title:'和一位朋友约一次线下见面', desc:'线上熟悉后，再走到线下。', reward:'☕ 相约' },
      { id:'t2', title:'回顾这一个月的成长记录', desc:'看看自己走了多远。', reward:'⛵ 远航' }
    ]
  };

  //  golden-period：错失感 / 未来迷茫 的引导内容（科普性质）
  const LOST_TIME = {
    title:'"错过了大学黄金期"——关于时间、比较与未来',
    points:[
      { icon:'⏳', title:'时间不是一条直线', desc:'复学不是追赶，而是按自己的节奏重新起步。别人的进度不是你的刻度。' },
      { icon:'⚖️', title:'比较是最耗力的内耗', desc:'社交媒体的"精彩集锦"不等于他人的全貌。把注意力拉回自己能做的一件小事。' },
      { icon:'🧭', title:'迷茫是重新定向的开始', desc:'不确定去哪，恰恰说明你开始认真对待自己的方向。可以先做小实验，再慢慢清晰。' },
      { icon:'🌱', title:'你已有的经历也是资本', desc:'休整期的自我觉察、韧性，很多同学要到很后面才获得。把它写进成长记录里。' }
    ],
    actions:[
      '写下 3 件"此刻还来得及"的小事',
      '列一个 2 周内可完成的小目标（如听一次感兴趣的讲座）',
      '和辅导员或信任的老师聊一次方向，而不必一次想清所有问题'
    ],
    src:'心理科普知识库（示例整理，非诊疗建议）'
  };

  return {
    STAGES, STAGE_MAP, INTERESTS, EMERGENCY_TOOLS, LIGHT_TASKS, LOST_TIME,
    VERSION: '2.0'
  };
});
