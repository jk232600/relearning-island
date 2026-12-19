/* ============================================================
 * 复学光屿 · 数据层（内置脱敏示例数据）
 * 说明：所有示例数据均为虚构脱敏数据，不含任何真实个人信息。
 * ============================================================ */
(function (global) {
  'use strict';

  // 五阶段模型（崩溃—喘息—探索—摇摆—稳定）来自前后端共享领域模型
  const M = global.ISModel;
  const STAGES = M.STAGES;
  const STAGE_MAP = M.STAGE_MAP;
  const INTERESTS = M.INTERESTS;
  const EMERGENCY_TOOLS = M.EMERGENCY_TOOLS;
  const LIGHT_TASKS = M.LIGHT_TASKS;
  const LOST_TIME = M.LOST_TIME;

  // 社交场景（用于社交压力维度打卡）
  const SOCIAL_SCENES = [
    { key:'class', label:'课堂发言', icon:'🎤' },
    { key:'roommate', label:'和室友交流', icon:'🛏️' },
    { key:'club', label:'社团活动', icon:'🎈' },
    { key:'canteen', label:'食堂/公共场合', icon:'🍚' },
    { key:'online', label:'线上社区互动', icon:'💻' },
    { key:'other', label:'其他', icon:'✨' }
  ];

  // 圈子动态示例（脱敏，用于未登录/离线演示；联网后由服务端返回真实共享内容）
  const CIRCLES_EXAMPLE = [
    { id:'seed1', author:'同伴小舟', nickname:'小舟', stage:'explore', interests:['阅读','摄影'],
      kind:'轻社交打卡', text:'今天完成了"和室友说早安"，手心出了汗，但对方笑着回应了。原来迈出第一步没有想象中那么难。',
      time:'2小时前', likes:[], replies:[] },
    { id:'seed2', author:'同伴阿禾', nickname:'阿禾', stage:'swing', interests:['音乐','徒步'],
      kind:'动态', text:'这周有两天又想退缩了。后来告诉自己：反复很正常。今天去听了校园歌手的演出，坐着听完了整场，挺好。',
      time:'5小时前', likes:[], replies:[] },
    { id:'seed3', author:'同伴林间', nickname:'林间', stage:'breath', interests:['植物','阅读'],
      kind:'动态', text:'发现图书馆靠窗的位置很安静，这几天都在那里待一会儿。不社交也没关系，先让自己待得住。',
      time:'昨天', likes:[], replies:[] },
    { id:'seed4', author:'同伴晨星', nickname:'晨星', stage:'stable', interests:['运动','编程'],
      kind:'轻社交打卡', text:'约到了同好一起去打球！从线上聊到线下用了三周，慢慢来真的可以。给还在探索期的伙伴打气。',
      time:'昨天', likes:[], replies:[] }
  ];

  // 树洞示例（脱敏，用于离线演示；联网后由服务端返回共享内容）
  const HOLES_EXAMPLE = [
    { id:'seedh1', text:'复学第一天，坐在教室里觉得所有人在看我。我知道可能没有， but 就是很紧张。', tag:'倾诉', time:'1小时前', echoes:['x','y','z'] },
    { id:'seedh2', text:'总觉得自己错过了很多，同学们都进入状态了，我还在慢慢找节奏。', tag:'时间焦虑', time:'3小时前', echoes:['a','b'] },
    { id:'seedh3', text:'今天第一次在社团里发了言，声音有点抖，但说完了。想给自己记一笔。', tag:'小进步', time:'昨天', echoes:['m','n','o','p'] }
  ];

  // 近 14 天脱敏打卡示例数据
  const CHECKINS_EXAMPLE = [
    { day: 1,  mood: 3.2, sleep: 7.0, energy: 3.0, social: 1, text: '今天整理了一些资料，节奏还算平稳。' },
    { day: 2,  mood: 3.0, sleep: 6.5, energy: 2.8, social: 0, text: '有点疲惫，早点休息。' },
    { day: 3,  mood: 3.4, sleep: 7.5, energy: 3.2, social: 1, text: '晒了太阳，状态好一些。' },
    { day: 4,  mood: 3.1, sleep: 6.8, energy: 3.0, social: 0, text: '把复学流程看了一遍，没那么慌了。' },
    { day: 5,  mood: 3.6, sleep: 7.6, energy: 3.6, social: 1, text: '和老师沟通了选课，松了一口气。' },
    { day: 6,  mood: 3.9, sleep: 8.0, energy: 3.8, social: 2, text: '和同学吃了饭，聊得挺开心。' },
    { day: 7,  mood: 3.7, sleep: 7.8, energy: 3.6, social: 1, text: '完成了一件小事，给自己点个赞。' },
    { day: 8,  mood: 4.1, sleep: 8.2, energy: 4.0, social: 2, text: '第一次去自习室，感觉不错。' },
    { day: 9,  mood: 3.8, sleep: 7.5, energy: 3.7, social: 1, text: '有点反复，但我知道这很正常。' },
    { day: 10, mood: 4.2, sleep: 8.0, energy: 4.2, social: 2, text: '课程衔接清单完成大半。' },
    { day: 11, mood: 4.0, sleep: 7.9, energy: 4.0, social: 2, text: '和辅导员沟通很顺利。' },
    { day: 12, mood: 4.4, sleep: 8.3, energy: 4.4, social: 3, text: '参加了读书会，认识了新的朋友。' },
    { day: 13, mood: 4.3, sleep: 8.1, energy: 4.3, social: 2, text: '节奏越来越稳了。' },
    { day: 14, mood: 4.6, sleep: 8.4, energy: 4.5, social: 3, text: '今天很有成就感，继续加油。' }
  ];

  // 成长航线节点（脱敏示例）
  const MILESTONES_EXAMPLE = [
    { stage: 'collapse', title: '决定停下来', date: '09-12', note: '办理休学，开始规律作息', badge: '🌱 勇敢接纳' },
    { stage: 'breath',   title: '第一缕光',   date: '10-08', note: '连续打卡 14 天', badge: '🔥 坚持 14 天' },
    { stage: 'breath',   title: '绘制航线',   date: '11-03', note: '完成学分衔接清单', badge: '🧭 规划达人' },
    { stage: 'explore',  title: '迈出沟通',   date: '11-21', note: '与辅导员完成复学沟通', badge: '💬 主动求助' },
    { stage: 'explore',  title: '重返课堂',   date: '12-05', note: '第一周复学适应完成', badge: '🌤️ 适应之星' },
    { stage: 'swing',    title: '接纳反复',   date: '12-10', note: '第一次社交退缩后重新尝试', badge: '🎢 接纳自己' },
    { stage: 'stable',   title: '稳步前行',   date: '12-16', note: '建立稳定的学习与社交节奏', badge: '⛵ 航线重启' }
  ];

  // 复学规划任务（脱敏示例）
  const TASKS_EXAMPLE = [
    { id: 1, stage: 'breath',   title: '梳理需补修课程与学分', done: true,  tag: '学分衔接' },
    { id: 2, stage: 'breath',   title: '准备与辅导员沟通清单', done: true,  tag: '沟通准备' },
    { id: 3, stage: 'breath',   title: '整理复学申请材料',     done: false, tag: '申请材料' },
    { id: 4, stage: 'explore',  title: '确认选课与课表',       done: true,  tag: '选课衔接' },
    { id: 5, stage: 'explore',  title: '预约一次心理中心面谈', done: false, tag: '支持资源' },
    { id: 6, stage: 'explore',  title: '加入一个感兴趣的社团', done: false, tag: '人际重建' },
    { id: 7, stage: 'swing',    title: '记录一次社交后的感受', done: false, tag: '社交复盘' },
    { id: 8, stage: 'stable',   title: '建立每周复盘习惯',     done: false, tag: '节奏巩固' }
  ];

  // 复学流程指引
  const PROCESS_GUIDE = [
    { step: 1, title: '提交复学申请', desc: '按学校规定时间向学院提交复学申请及相关证明材料。', tip: '提前核对材料清单，避免来回补交。' },
    { step: 2, title: '完成审批与备案', desc: '学院、教务处完成审批与学籍备案。', tip: '关注办理进度，保留好回执。' },
    { step: 3, title: '课程与学分衔接', desc: '与教务老师确认补修课程、学分认定与选课。', tip: '把不确定项列成清单逐一确认。' },
    { step: 4, title: '与辅导员沟通', desc: '说明复学后的支持需求与沟通方式。', tip: '可提前写下想问的问题。' },
    { step: 5, title: '适应与跟踪', desc: '复学初期保持规律作息，按需使用学校支持资源。', tip: '小步前进，允许反复。' }
  ];

  // RAG 知识库片段（公开流程与心理科普，均标注来源，演示用）
  const KB = [
    { id:'k1', cat:'复学流程', title:'复学申请基本流程', src:'学校学籍管理规定（示例）',
      text:'复学一般需在规定时间内向所在学院提交申请及证明材料，经学院与教务处审批备案后恢复学籍。建议提前核对材料清单并保留办理回执。' },
    { id:'k2', cat:'复学流程', title:'学分与选课衔接', src:'教务工作指引（示例）',
      text:'复学前应与教务老师确认需要补修的课程、学分认定方式与选课安排。把不确定事项列成清单逐项确认，可降低复学初期的未知感。' },
    { id:'k3', cat:'复学流程', title:'与辅导员沟通准备', src:'学生工作手册（示例）',
      text:'沟通前可准备：复学后的学习计划、希望获得的支持、担心的问题。明确表达需求有助于获得更具体的帮助。' },
    { id:'k4', cat:'自助方法', title:'规律作息重建', src:'心理科普知识库（示例）',
      text:'逐步固定起床与就寝时间，睡前减少强光与电子屏刺激，白天适度日照与活动。作息调整宜循序渐进，允许反复。' },
    { id:'k5', cat:'自助方法', title:'情绪调适小方法', src:'心理科普知识库（示例）',
      text:'情绪波动是常见体验。可尝试命名情绪、深呼吸、把注意力放在当下可做的一件小事。若困扰持续，建议主动联系学校心理中心。' },
    { id:'k6', cat:'自助方法', title:'人际重建', src:'心理科普知识库（示例）',
      text:'从低压力的社会接触开始，如参加一次感兴趣的社团活动或与同学简短交流。建立联结不必急于求成。' },
    { id:'k7', cat:'心理资源', title:'校内心理中心', src:'学校心理健康教育资源（示例）',
      text:'学校心理中心提供面对面咨询与预约服务，专业评估与处置由专业人员承担。可通过官网或辅导员了解预约方式。' },
    { id:'k8', cat:'转介渠道', title:'心理援助热线', src:'公开热线信息',
      text:'12356 为心理援助热线，12355 为青少年服务台，紧急情况可拨打 120 或 110。是否求助由本人自主决定。' },
    { id:'k9', cat:'转介渠道', title:'何时寻求专业帮助', src:'心理科普知识库（示例）',
      text:'当困扰持续影响学习生活、睡眠或人际，或出现伤害自己的想法时，建议尽快联系学校心理中心或拨打心理援助热线，由专业人员评估。' }
  ];

  // 领域知识图谱（节点与边）
  const KG = {
    nodes: [
      { id:'hub', label:'资源导航中枢', cat:'中枢' },
      { id:'center', label:'校内心理中心', cat:'心理资源' },
      { id:'hotline', label:'心理援助热线', cat:'转介渠道' },
      { id:'emergency', label:'120 / 110', cat:'转介渠道' },
      { id:'apply', label:'复学申请', cat:'复学流程' },
      { id:'course', label:'学分衔接', cat:'复学流程' },
      { id:'sleep', label:'作息重建', cat:'自助方法' },
      { id:'emotion', label:'情绪调适', cat:'自助方法' },
      { id:'social', label:'人际重建', cat:'自助方法' }
    ],
    links: [
      { source:'hub', target:'center' }, { source:'hub', target:'hotline' },
      { source:'hub', target:'emergency' }, { source:'hub', target:'apply' },
      { source:'hub', target:'course' }, { source:'hub', target:'sleep' },
      { source:'hub', target:'emotion' }, { source:'hub', target:'social' },
      { source:'apply', target:'course' }, { source:'emotion', target:'center' },
      { source:'emotion', target:'hotline' }, { source:'sleep', target:'emotion' }
    ]
  };

  // 同辈互助经验帖（脱敏、已审核）
  const POSTS_EXAMPLE = [
    { id:1, title:'复学第一周，我是怎么过来的', tag:'复学适应', author:'过来人·匿名', time:'3天前',
      body:'我把每天要做的事缩到很小：起床、吃早饭、去一趟教室。第一周不要求自己学多少，先把节奏找回来。允许反复，真的很重要。', likes:42, reviewed:true },
    { id:2, title:'和辅导员沟通前我准备了什么', tag:'沟通准备', author:'匿名同学', time:'5天前',
      body:'我列了三个问题：补修怎么安排、能不能慢慢增加课程、遇到难处找谁。写下来之后沟通顺畅很多。', likes:31, reviewed:true },
    { id:3, title:'作息乱了怎么办', tag:'自助方法', author:'匿名同学', time:'1周前',
      body:'我没有一下子调整，而是每三天把起床时间提早15分钟。坚持下来比一步到位更有用。', likes:58, reviewed:true }
  ];

  // 心理科普文章
  const ARTICLES = [
    { id:1, cat:'情绪调适', title:'情绪有起伏，是正常的', read:'3分钟', src:'心理科普知识库（示例）',
      summary:'情绪不是需要被消灭的敌人，而是可以被看见的信号。学会命名与接纳，是调适的第一步。',
      body:'情绪波动是许多人在压力期都会有的体验。试着给情绪命名——是紧张、失落，还是疲惫？命名本身就能降低它的强度。接着把注意力放在当下可以做的一件小事上：喝一杯水、整理桌面、走出房间晒晒太阳。如果困扰持续影响生活，主动联系学校心理中心是勇敢而明智的选择。' },
    { id:2, cat:'作息管理', title:'重建作息：从一件小事开始', read:'4分钟', src:'心理科普知识库（示例）',
      summary:'不必追求完美作息表，循序渐进、允许反复，反而更容易坚持。',
      body:'规律作息是复学适应的重要基础。可以从固定起床时间开始，每几天微调一点点；睡前减少电子屏使用；白天安排适度日照与活动。要让计划留有余地——偶尔没做到不代表失败，明天继续就好。' },
    { id:3, cat:'复学适应', title:'重返校园，如何重建人际联结', read:'4分钟', src:'学生工作手册（示例）',
      summary:'从低压力的接触开始，联结不必急于求成。',
      body:'复学后面对熟悉又陌生的环境，人际重建需要时间。可以从一次简短的问候、一场感兴趣的社团活动开始。不必强求自己立刻融入，找到一两个能说说话的人，就是很好的开始。' },
    { id:4, cat:'主动求助', title:'求助，是一种能力', read:'3分钟', src:'心理科普知识库（示例）',
      summary:'主动求助不是软弱，而是对自己负责的表现。',
      body:'很多人担心“求助=麻烦别人”。事实上，主动求助是一种重要的自我关照能力。学校心理中心、辅导员、心理援助热线都在那里提供支持。何时求助、向谁求助，由你自己决定。' }
  ];

  // 资源导航
  const RESOURCES = [
    { name:'校内心理中心', desc:'面对面咨询与预约服务', detail:'专业评估与处置由专业人员承担，可通过官网或辅导员了解预约方式。', tag:'校内', color:'#2F6FB5' },
    { name:'12356 心理援助热线', desc:'心理援助热线', detail:'全国统一心理援助热线，按当地开通情况提供服务。', tag:'热线', color:'#2AA198' },
    { name:'12355 青少年服务台', desc:'青少年综合服务', detail:'提供心理咨询、权益保护等综合服务。', tag:'热线', color:'#E07B39' },
    { name:'120 / 110', desc:'医疗急救 / 紧急报警', detail:'遇紧急情况请立即拨打，由专业机构处置。', tag:'紧急', color:'#C0392B' }
  ];

  // 每日积极提示
  const POSITIVE_TIPS = [
    '今天不必做到完美，做到一点点就很好。',
    '你走过的每一步，都算数。',
    '允许自己有反复，这也是前进的一部分。',
    '主动求助，是勇敢而不是软弱。',
    '把注意力放回当下能做的一件小事。',
    '光照进来的地方，是你愿意停下来的地方。'
  ];

  // 复学心理调整 · 统计示意案例（脱敏合成，非真实个体、非诊疗依据）
  // 每项 knobs 为默认干预强度，用户可在首页模拟器中自行调节查看趋势变化。
  const CASES = [
    { id:'c1', title:'小A · 从昼夜颠倒到规律作息', bg:'休整期，入睡常在凌晨 2 点，白天疲惫、难以集中',
      color:'#2F6FB5', tags:['作息紊乱','精力不足'],
      base:{ sleep:5.4, mood:2.6, energy:2.4, social:0.6 },
      knobs:{ routine:55, exercise:35, social:40 },
      note:'固定起床时间 + 晨间日照，循序渐进提前入睡。',
      src:'脱敏合成的统计示意（非真实个体）' },
    { id:'c2', title:'小B · 复学初期的情绪起伏', bg:'复学适应期，课程压力大，情绪波动明显、易自我怀疑',
      color:'#E07B39', tags:['情绪波动','学业压力'],
      base:{ sleep:6.6, mood:3.0, energy:2.9, social:1.0 },
      knobs:{ routine:50, exercise:45, social:60 },
      note:'情绪命名 + 小步任务 + 同辈交流，允许反复。',
      src:'脱敏合成的统计示意（非真实个体）' },
    { id:'c3', title:'小C · 从独处到重建人际联结', bg:'准备期，长期独处，担心重返校园后不知如何与人相处',
      color:'#2AA198', tags:['人际重建','社会退缩'],
      base:{ sleep:7.0, mood:3.1, energy:3.0, social:0.4 },
      knobs:{ routine:45, exercise:40, social:70 },
      note:'从低压力接触开始：一次问候、一场感兴趣的社团活动。',
      src:'脱敏合成的统计示意（非真实个体）' }
  ];

  global.ISData = {
    STAGES, STAGE_MAP, INTERESTS, EMERGENCY_TOOLS, LIGHT_TASKS, LOST_TIME,
    SOCIAL_SCENES, CIRCLES_EXAMPLE, HOLES_EXAMPLE,
    CHECKINS_EXAMPLE, MILESTONES_EXAMPLE, TASKS_EXAMPLE,
    PROCESS_GUIDE, KB, KG, POSTS_EXAMPLE, ARTICLES, RESOURCES, POSITIVE_TIPS,
    CASES
  };
})(window);
