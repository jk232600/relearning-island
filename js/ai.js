/* ============================================================
 * 复学光屿 · 智能辅助引擎（低风险 · 可降级演示）
 * 边界：仅作参考，不诊断、不咨询陪伴、不输出疗效结论、不贴疾病标签。
 * 演示模式：规则 + 脱敏模拟数据；预留真实 API 接口（本原型不调用）。
 * ============================================================ */
(function (global) {
  'use strict';
  const D = global.ISData;

  // ---------- 高风险表达：温和提示，不自动上报 ----------
  const RISK_PATTERNS = [
    /不想活|活不下去|结束生命|自杀|伤害自己|自残|自我了结/,
    /没有希望|彻底绝望|撑不下去/,
    /万能钥匙|安眠药.*(吃|量)|割腕/
  ];
  function detectHighRisk(text) {
    if (!text) return false;
    return RISK_PATTERNS.some(re => re.test(text));
  }
  const GENTLE_MSG = '谢谢你说出来。你此刻的感受很重要。如果你正在经历很难的时刻，建议尽快联系学校心理中心或拨打 12356 心理援助热线，让专业人员陪你一起面对。是否求助由你自主决定，这里不会自动上报，也不会公开你的身份。';

  // ---------- NLP 情感倾向（规则降级，仅统计，不贴标签） ----------
  const POS_WORDS = ['开心','高兴','顺利','不错','好一些','成就感','舒服','放松','希望','加油','稳定','进步','喜欢','开心','满意','开心','感谢','开心','好','棒','踏实'];
  const NEG_WORDS = ['疲惫','难受','低落','焦虑','慌','压力','烦','失眠','没意思','累','担心','反复','沮丧','孤独','无聊','痛苦','烦人'];
  function analyzeTendency(text) {
    if (!text || !text.trim()) return { label:'中性', score:0, detail:'暂无内容' };
    let pos=0, neg=0;
    POS_WORDS.forEach(w => { pos += (text.split(w).length - 1); });
    NEG_WORDS.forEach(w => { neg += (text.split(w).length - 1); });
    const diff = pos - neg;
    let label = '中性';
    if (diff >= 2) label = '偏积极';
    else if (diff <= -2) label = '偏消极';
    return {
      label, score: diff,
      detail: '积极词 ' + pos + ' / 消极词 ' + neg + '（仅供个人趋势回看，不构成任何评估结论）'
    };
  }

  // ---------- 简易中文分词（按字/词粗切，用于检索匹配） ----------
  function tokens(text) {
    text = (text || '').toLowerCase();
    const words = text.match(/[一-龥]{2,4}|[a-z0-9]+/g) || [];
    const out = new Set(words);
    for (let i=0;i<text.length-1;i++){
      const bi = text.substr(i,2);
      if (/[一-龥]{2}/.test(bi)) out.add(bi);
    }
    return Array.from(out);
  }

  // ---------- RAG 模拟检索（本地知识库，附来源） ----------
  function retrieve(query, topK) {
    topK = topK || 2;
    const q = tokens(query);
    const scored = D.KB.map(item => {
      const base = tokens(item.title + item.text + item.cat);
      let hit = 0;
      q.forEach(t => { if (base.some(b => b===t || (b.indexOf(t)>=0 && t.length>=2))) hit++; });
      return { item, hit };
    }).filter(x => x.hit>0).sort((a,b)=>b.hit-a.hit);
    const picked = scored.slice(0, topK).map(x=>x.item);
    // 命中不足时，给一条通用兜底，仍附来源
    if (picked.length===0) picked.push(D.KB[4], D.KB[6]);
    return picked;
  }

  // 基于检索片段的“生成”——模板化拼接，明确“参考”定位
  function generateAdvice(query, docs) {
    const points = docs.map(d => '· ' + d.text).join('\n');
    const srcs = docs.map(d => d.title + '（来源：' + d.src + '）').join('；');
    return {
      answer: '根据公开流程与科普资料，为你整理如下参考建议：\n' + points +
              '\n\n以上内容仅供参考，不构成专业意见。具体安排请以学校规定为准，必要时联系辅导员或学校心理中心。',
      sources: srcs
    };
  }

  // ---------- 统一问答入口：先做高风险识别，再做检索生成 ----------
  function ask(query) {
    if (detectHighRisk(query)) {
      return { type:'gentle', answer: GENTLE_MSG, sources:'资源：校内心理中心 / 12356 / 12355 / 120·110',
               mode:'安全提示', highRisk:true };
    }
    const docs = retrieve(query, 2);
    const gen = generateAdvice(query, docs);
    return { type:'advice', answer: gen.answer, sources: gen.sources, mode:'辅助参考', highRisk:false, docs };
  }

  // 预留：真实 LLM / RAG API 接口（原型不调用，仅示例签名）
  // async function askRemote(query, { endpoint, key }) { ... }

  global.ISAI = { detectHighRisk, GENTLE_MSG, analyzeTendency, retrieve, generateAdvice, ask, tokens };
})(window);
