/* ============================================================
 * 复学光屿 · 案例模拟引擎（js/sim.js）
 * ------------------------------------------------------------
 * 说明：基于脱敏合成案例的基线值，结合用户可调的干预强度，
 *       用确定性公式推演 14 天的"示意趋势"。
 *       ⚠️ 这是科普性质的统计示意，不是个体预测、不是诊疗依据。
 * ============================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /**
   * 生成案例趋势
   * @param {object} c   案例（来自 ISData.CASES）
   * @param {object} k   干预强度 {routine,exercise,social}，取值 0–100
   * @param {number} days 天数
   * @returns {object} { days:[...], mood:[...], sleep:[...], energy:[...], social:[...], summary:string, deltaMood:number }
   */
  function project(c, k, days) {
    days = days || 14;
    var routine = (k.routine || 0) / 100;
    var exercise = (k.exercise || 0) / 100;
    var social = (k.social || 0) / 100;

    // 各干预项对四个维度的敏感度（经验性示意系数）
    var w = {
      sleep:  { routine: 2.0, exercise: 0.5, social: 0.2 },
      mood:   { routine: 0.7, exercise: 0.8, social: 1.1 },
      energy: { routine: 0.9, exercise: 1.0, social: 0.4 },
      social: { routine: 0.2, exercise: 0.3, social: 1.6 }
    };
    var cap = { sleep: [4, 10], mood: [1, 5], energy: [1, 5], social: [0, 3] };
    var keys = ['sleep', 'mood', 'energy', 'social'];
    var series = { days: [], sleep: [], mood: [], energy: [], social: [] };

    for (var d = 0; d < days; d++) {
      // 随时间渐近的"适应曲线"：1 - e^(-t/τ)，τ 越小见效越快
      var t = d / (days - 1 || 1);
      var adapt = 1 - Math.exp(-3.2 * t);
      // 轻微周期性波动，模拟"允许反复"
      var wobble = Math.sin((d + 1) * 1.7) * 0.06 * (1 - t * 0.5);

      series.days.push('D' + (d + 1));
      keys.forEach(function (key) {
        var gain = w[key].routine * routine + w[key].exercise * exercise + w[key].social * social;
        // 作息对睡眠/精力是正向，情绪维度里基线偏低时增益更明显
        var base = c.base[key];
        var v = base + gain * adapt + wobble * (key === 'mood' ? 1 : 0.4);
        series[key].push(+clamp(v, cap[key][0], cap[key][1]).toFixed(2));
      });
    }

    var deltaMood = +(series.mood[series.mood.length - 1] - series.mood[0]).toFixed(2);
    var level = deltaMood >= 1.0 ? '明显改善' : deltaMood >= 0.4 ? '逐步向好' : '尚需时间';
    var summary = '在所示干预强度下，心情趋势由 ' + series.mood[0] + ' 变化至 ' +
      series.mood[series.mood.length - 1] + '（' + (deltaMood >= 0 ? '+' : '') + deltaMood +
      '），整体' + level + '。趋势为科普示意，真实恢复存在差异，允许反复。';

    return { days: series.days, sleep: series.sleep, mood: series.mood,
      energy: series.energy, social: series.social, summary: summary, deltaMood: deltaMood };
  }

  global.ISSim = { project: project };
})(window);
