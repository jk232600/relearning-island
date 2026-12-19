/* 后端默认脱敏示例数据（与前端 js/data.js 保持一致） */
const CHECKINS_EXAMPLE = [
  { day:1, mood:3.2, sleep:7.0, energy:3.0, social:1, text:'今天整理了一些资料，节奏还算平稳。' },
  { day:2, mood:3.0, sleep:6.5, energy:2.8, social:0, text:'有点疲惫，早点休息。' },
  { day:3, mood:3.4, sleep:7.5, energy:3.2, social:1, text:'晒了太阳，状态好一些。' },
  { day:4, mood:3.1, sleep:6.8, energy:3.0, social:0, text:'把复学流程看了一遍，没那么慌了。' },
  { day:5, mood:3.6, sleep:7.6, energy:3.6, social:1, text:'和老师沟通了选课，松了一口气。' },
  { day:6, mood:3.9, sleep:8.0, energy:3.8, social:2, text:'和同学吃了饭，聊得挺开心。' },
  { day:7, mood:3.7, sleep:7.8, energy:3.6, social:1, text:'完成了一件小事，给自己点个赞。' },
  { day:8, mood:4.1, sleep:8.2, energy:4.0, social:2, text:'第一次去自习室，感觉不错。' },
  { day:9, mood:3.8, sleep:7.5, energy:3.7, social:1, text:'有点反复，但我知道这很正常。' },
  { day:10, mood:4.2, sleep:8.0, energy:4.2, social:2, text:'课程衔接清单完成大半。' },
  { day:11, mood:4.0, sleep:7.9, energy:4.0, social:2, text:'和辅导员沟通很顺利。' },
  { day:12, mood:4.4, sleep:8.3, energy:4.4, social:3, text:'参加了读书会，认识了新的朋友。' },
  { day:13, mood:4.3, sleep:8.1, energy:4.3, social:2, text:'节奏越来越稳了。' },
  { day:14, mood:4.6, sleep:8.4, energy:4.5, social:3, text:'今天很有成就感，继续加油。' }
];
const MILESTONES_EXAMPLE = [
  { stage:'collapse', title:'决定停下来', date:'09-12', note:'办理休学，开始规律作息', badge:'🌱 勇敢接纳' },
  { stage:'breath', title:'第一缕光', date:'10-08', note:'连续打卡 14 天', badge:'🔥 坚持 14 天' },
  { stage:'breath', title:'绘制航线', date:'11-03', note:'完成学分衔接清单', badge:'🧭 规划达人' },
  { stage:'explore', title:'迈出沟通', date:'11-21', note:'与辅导员完成复学沟通', badge:'💬 主动求助' },
  { stage:'explore', title:'重返课堂', date:'12-05', note:'第一周复学适应完成', badge:'🌤️ 适应之星' },
  { stage:'swing', title:'接纳反复', date:'12-10', note:'第一次社交退缩后重新尝试', badge:'🎢 接纳自己' },
  { stage:'stable', title:'稳步前行', date:'12-16', note:'建立稳定的学习与社交节奏', badge:'⛵ 航线重启' }
];
const TASKS_EXAMPLE = [
  { id:1, stage:'breath', title:'梳理需补修课程与学分', done:true, tag:'学分衔接' },
  { id:2, stage:'breath', title:'准备与辅导员沟通清单', done:true, tag:'沟通准备' },
  { id:3, stage:'breath', title:'整理复学申请材料', done:false, tag:'申请材料' },
  { id:4, stage:'explore', title:'确认选课与课表', done:true, tag:'选课衔接' },
  { id:5, stage:'explore', title:'预约一次心理中心面谈', done:false, tag:'支持资源' },
  { id:6, stage:'explore', title:'加入一个感兴趣的社团', done:false, tag:'人际重建' },
  { id:7, stage:'swing', title:'记录一次社交后的感受', done:false, tag:'社交复盘' },
  { id:8, stage:'stable', title:'建立每周复盘习惯', done:false, tag:'节奏巩固' }
];
const POSTS_EXAMPLE = [
  { id:1, title:'复学第一周，我是怎么过来的', tag:'复学适应', author:'过来人·匿名', time:'3天前',
    body:'我把每天要做的事缩到很小：起床、吃早饭、去一趟教室。第一周不要求自己学多少，先把节奏找回来。允许反复，真的很重要。', likes:42, reviewed:true },
  { id:2, title:'和辅导员沟通前我准备了什么', tag:'沟通准备', author:'匿名同学', time:'5天前',
    body:'我列了三个问题：补修怎么安排、能不能慢慢增加课程、遇到难处找谁。写下来之后沟通顺畅很多。', likes:31, reviewed:true },
  { id:3, title:'作息乱了怎么办', tag:'自助方法', author:'匿名同学', time:'1周前',
    body:'我没有一下子调整，而是每三天把起床时间提早15分钟。坚持下来比一步到位更有用。', likes:58, reviewed:true }
];
module.exports = { CHECKINS_EXAMPLE, MILESTONES_EXAMPLE, TASKS_EXAMPLE, POSTS_EXAMPLE };
