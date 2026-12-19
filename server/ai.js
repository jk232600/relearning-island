/* 服务端智能辅助（低风险 · 规则降级）——与前端同构，边界一致 */
'use strict';
const KB = [
  { title:'复学申请基本流程', src:'学校学籍管理规定（示例）', cat:'复学流程',
    text:'复学一般需在规定时间内向所在学院提交申请及证明材料，经学院与教务处审批备案后恢复学籍。建议提前核对材料清单并保留办理回执。' },
  { title:'学分与选课衔接', src:'教务工作指引（示例）', cat:'复学流程',
    text:'复学前应与教务老师确认需要补修的课程、学分认定方式与选课安排。把不确定事项列成清单逐项确认，可降低复学初期的未知感。' },
  { title:'与辅导员沟通准备', src:'学生工作手册（示例）', cat:'复学流程',
    text:'沟通前可准备：复学后的学习计划、希望获得的支持、担心的问题。明确表达需求有助于获得更具体的帮助。' },
  { title:'规律作息重建', src:'心理科普知识库（示例）', cat:'自助方法',
    text:'逐步固定起床与就寝时间，睡前减少强光与电子屏刺激，白天适度日照与活动。作息调整宜循序渐进，允许反复。' },
  { title:'情绪调适小方法', src:'心理科普知识库（示例）', cat:'自助方法',
    text:'情绪波动是常见体验。可尝试命名情绪、深呼吸、把注意力放在当下可做的一件小事。若困扰持续，建议主动联系学校心理中心。' },
  { title:'人际重建', src:'心理科普知识库（示例）', cat:'自助方法',
    text:'从低压力的社会接触开始，如参加一次感兴趣的社团活动或与同学简短交流。建立联结不必急于求成。' },
  { title:'校内心理中心', src:'学校心理健康教育资源（示例）', cat:'心理资源',
    text:'学校心理中心提供面对面咨询与预约服务，专业评估与处置由专业人员承担。可通过官网或辅导员了解预约方式。' },
  { title:'心理援助热线', src:'公开热线信息', cat:'转介渠道',
    text:'12356 为心理援助热线，12355 为青少年服务台，紧急情况可拨打 120 或 110。是否求助由本人自主决定。' },
  { title:'何时寻求专业帮助', src:'心理科普知识库（示例）', cat:'转介渠道',
    text:'当困扰持续影响学习生活、睡眠或人际，或出现伤害自己的想法时，建议尽快联系学校心理中心或拨打心理援助热线，由专业人员评估。' }
];
const RISK = [/不想活|活不下去|结束生命|自杀|伤害自己|自残|自我了结/,/没有希望|彻底绝望|撑不下去/,/万能钥匙|安眠药.*(吃|量)|割腕/];
const GENTLE = '谢谢你说出来。你此刻的感受很重要。如果你正在经历很难的时刻，建议尽快联系学校心理中心或拨打 12356 心理援助热线，让专业人员陪你一起面对。是否求助由你自主决定，这里不会自动上报，也不会公开你的身份。';
function tokens(t){ t=(t||'').toLowerCase(); const w=t.match(/[一-龥]{2,4}|[a-z0-9]+/g)||[]; const s=new Set(w); for(let i=0;i<t.length-1;i++){const bi=t.substr(i,2); if(/[一-龥]{2}/.test(bi)) s.add(bi);} return Array.from(s); }
function ask(q){
  if (RISK.some(re=>re.test(q||''))) return { type:'gentle', answer:GENTLE, sources:'资源：校内心理中心 / 12356 / 12355 / 120·110', mode:'安全提示', highRisk:true };
  const qt=tokens(q);
  const picked=KB.map(it=>{const base=tokens(it.title+it.text+it.cat);let hit=0;qt.forEach(t=>{if(base.some(b=>b===t||(b.indexOf(t)>=0&&t.length>=2)))hit++;});return{it,hit};})
    .filter(x=>x.hit>0).sort((a,b)=>b.hit-a.hit).slice(0,2).map(x=>x.it);
  if(!picked.length){picked.push(KB[4],KB[6]);}
  const points=picked.map(d=>'· '+d.text).join('\n');
  const srcs=picked.map(d=>d.title+'（来源：'+d.src+'）').join('；');
  return { type:'advice', answer:'根据公开流程与科普资料，为你整理如下参考建议：\n'+points+'\n\n以上内容仅供参考，不构成专业意见。具体安排请以学校规定为准，必要时联系辅导员或学校心理中心。', sources:srcs, mode:'辅助参考', highRisk:false };
}
module.exports = { ask };
