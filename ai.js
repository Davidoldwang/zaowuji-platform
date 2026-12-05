/**
 * 造物集 · AI 生成引擎（演示模式）
 *
 * 输入结构化字段，输出三类内容：
 *   1) generateProposal(input)     —— 文创产品策划提案
 *   2) generateDesign(input)       —— 文创产品设计方案
 *   3) generateInquiryQuotes(input)—— 阿里巴巴 1688 采购询价比价（演示）
 *
 * 当前为内置「确定性模板引擎」：无需任何外部 Key，立即可用；
 * 同输入稳定产出（便于回看与复现），不同输入因关键词不同而差异化。
 *
 * 【接入真实大模型时】只需替换下方三个函数的实现，保持入参/出参结构不变：
 *   - generateProposal -> { title, text }
 *   - generateDesign    -> { title, text }
 *   - generateInquiryQuotes -> [{ supplierName, price, moq, delivery, rating, note, source }]
 * 并在 server.js 中把调用处替换为真实 LLM / 1688 开放平台接口即可。
 */

'use strict';

const esc = s => String(s == null ? '' : s).trim();

/* 确定性伪随机：同输入同输出 */
function seeded(seed) {
  let s = (Number(seed) || 0) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const hash = str => {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h;
};

/* ------------------------------------------------------------------ */
/* 1. 策划提案                                                         */
/* ------------------------------------------------------------------ */

function generateProposal(input = {}) {
  const title = esc(input.title);
  const idea = esc(input.idea) || '尚未填写核心创意';
  const culture = esc(input.culture) || '中华优秀传统文化';
  const audience = esc(input.audience) || '18-35 岁年轻消费群体';
  const priceBand = esc(input.priceBand) || '中端价位';
  const channel = esc(input.channel) || '线上电商 + 线下文旅门店';
  const budget = esc(input.budget) || '待进一步评估';
  const style = esc(input.style) || '简约雅致';

  const name = title || idea.slice(0, 14) || '未命名产品';

  const text = [
    '## 一、提案概述',
    `围绕「${name}」，以「${idea}」为核心创意，融合${culture}的文化基因，面向${audience}，打造一款兼具文化厚度与日常实用性的文创产品。整体定位${priceBand}，通过${channel}触达目标客群，以「${style}」的视觉调性建立统一且可识别的品牌识别。`,
    '',
    '## 二、目标人群画像',
    `核心用户为${audience}，具备较强的文化认同感与审美偏好，愿意为「有故事、有出处」的产品支付溢价。购买动机上自用与礼赠并存：自用看重「${style}」与实用性，礼赠则看重文化寓意与开盒仪式感，应同时兼顾两条决策链路。`,
    '',
    '## 三、产品定位与核心卖点',
    `1. 文化锚点：以${culture}为内容母体，避免元素堆砌，提炼 1-2 个可视觉化、可讲述的核心符号作为系列主视觉。`,
    '2. 功能落地：把文化元素落到日常高频载体（手账、茶器、香氛、桌面收纳等），做到「好看」之外「好用」。',
    `3. 差异记忆点：围绕「${idea}」提炼一句可传播的主张（slogan），并设计一个可拍照分享的「开盒彩蛋」，强化社交裂变。`,
    `4. 价格策略：定价覆盖${priceBand}，主推款与引流款搭配，为礼赠场景预留溢价空间。`,
    '',
    '## 四、内容与文化叙事',
    `故事线建议从${culture}中选取一个具象意象或典故，串联「溯源—转译—新生」三段式叙事，贯穿产品、包装与传播物料；包装预留文化解读卡或二维码，扫码可看典故讲解，把一次购买延展为一次文化体验。`,
    '',
    '## 五、开发计划建议',
    `建议按 7 个节点推进：产品设计 → 打样确认 → 修改优化 → 最终定稿 → 产品生产 → 包装生产 → 物流送货。设计阶段重点评审「${style}」调性是否与${culture}气质一致；打样阶段重点锁定材质质感与色彩还原。`,
    '',
    '## 六、成本与定价框架',
    `预算参考：${budget}。建议将成本拆为设计费、打样费、开模费与采购单价四部分，开模费按首批数量摊销；定价上锚定「${priceBand}」，目标零售毛利率 55%-70%，并预留渠道折扣空间。`,
    '',
    '## 七、风险与对策',
    `1. 版权授权：涉及${culture}知名符号时，务必先完成 IP / 文物元素授权，规避侵权。`,
    `2. 打样色差：「${style}」调性对材质与印刷要求高，打样阶段需锁定标准色号。`,
    `3. 库存风险：结合${channel}动销预期，建议小批量试产 + 快反补单，避免压货。`,
    '4. 渠道适配：不同渠道对包装、定价、账期要求不同，生产前需明确主渠道。',
    '',
    '## 八、推广与传播建议',
    `围绕「${idea}」做内容种草：短视频讲文化典故、图文讲产品细节、开箱视频讲仪式感；在${channel}同步铺设统一视觉物料，并预留联名、限量等营销抓手，为第二波传播蓄势。`
  ].join('\n');

  return { title: `${name} · 文创产品策划提案`, text };
}

/* ------------------------------------------------------------------ */
/* 2. 设计方案                                                         */
/* ------------------------------------------------------------------ */

function generateDesign(input = {}) {
  const title = esc(input.title);
  const type = esc(input.type) || '礼盒套装';
  const theme = esc(input.theme) || '中华传统文化元素';
  const style = esc(input.style) || '现代简约';
  const color = esc(input.color) || '低饱和自然色系';
  const material = esc(input.material) || '特种纸 / 陶瓷 / 棉麻';
  const audience = esc(input.audience) || '年轻消费群体';
  const spec = esc(input.spec) || '常规尺寸';

  const name = title || `${theme}${type}`;

  const text = [
    '## 一、设计概念',
    `以「${theme}」为灵感原点，围绕${type}的载体特性提炼核心符号做现代转译。设计主张「${style}」，拒绝元素堆砌，追求${audience}能一眼读懂、一眼记住的简洁表达。`,
    '',
    '## 二、风格定位',
    `整体风格定调为${style}，兼顾文化识别与日常使用。图形语言建议采用「抽象几何 + 局部具象」的组合，主图形承担识别、辅助图形承担延展，形成一套可跨产品复用的视觉系统。`,
    '',
    '## 三、色彩方案',
    `主色方案：${color}。建议建立「主色 + 辅助色 + 点缀色」三层结构，主色承载品牌调性，点缀色用于系列区分与节日限定，确保整体系列既统一又有变化。`,
    '',
    '## 四、材质与工艺',
    `材质建议：${material}。工艺优先平衡质感与成本——局部烫金 / 压凹 / 浮雕提升开盒仪式感，丝印 / UV 控制批量成本；涉及陶瓷、金属等材质时需提前确认打样良品率与起订量。`,
    '',
    '## 五、造型与结构要点',
    `规格参考：${spec}。结构设计需兼顾${audience}的使用场景与运输安全：主视觉面与信息面分区明确、边角圆润处理、预留礼赠场景的卡片 / 内衬位。作为${type}，需重点验证结构细节与${material}工艺的可落地性。`,
    '',
    '## 六、系列延展',
    '以主设计为母版延展 3-5 个变体：不同点缀色区分子系列、不同尺寸适配不同场景、不同文化符号呼应节气 / 节日，为持续上新与联名预留空间。',
    '',
    '## 七、落地与验收要点',
    `1. 色差：印刷与屏幕色差需在打样阶段锁定标准色号；2. 质感：小样先行，确认触感与耐久；3. 版权：涉及${theme}的知名元素需完成授权；4. 成本：工艺叠加会显著推高单价，需在「质感」与「预算」间取平衡。`
  ].join('\n');

  return { title: `${name} · 文创产品设计方案`, text };
}

/* ------------------------------------------------------------------ */
/* 3. 阿里巴巴 1688 采购询价（演示）                                    */
/* ------------------------------------------------------------------ */

const SUPPLIER_POOL = [
  '义乌星禾工艺品', '景德镇青瓷工坊', '深圳印派包装', '杭州文创供应链',
  '东莞精工模型', '广州尚品印刷', '潮州雅陶制瓷', '温州启明礼品'
];
const NOTE_POOL = ['支持打样，5 天内出样', '可开 13% 增值税专票', '起订量可谈', '现货充足，72 小时发货', '提供质检报告', '支持一件代发'];

function generateInquiryQuotes(input = {}) {
  const name = esc(input.productName) || '文创产品';
  const spec = esc(input.spec);
  const quantity = Math.max(1, Number(input.quantity) || 1000);
  const target = Number(input.targetPrice) || 0;
  const base = target > 0 ? target : 10;
  const rnd = seeded(hash(`${name}|${spec}|${quantity}|${target}`));

  // 3-5 家报价
  const count = 3 + Math.floor(rnd() * 3);
  const suppliers = SUPPLIER_POOL.slice().sort(() => 0.5 - rnd()).slice(0, count);

  return suppliers.map((supplierName, i) => {
    const ratio = 0.82 + rnd() * 0.35;                 // 目标价 0.82-1.17 倍
    const price = Math.max(0.1, Math.round(base * ratio * 100) / 100);
    const moq = Math.max(100, Math.round(quantity * (0.1 + rnd() * 0.4) / 100) * 100);
    const delivery = 7 + Math.floor(rnd() * 20);        // 7-27 天交期
    const rating = Math.round((38 + rnd() * 12) * 10) / 100; // 3.8-5.0 分
    return {
      supplierName,
      price,
      moq,
      delivery,
      rating,
      note: NOTE_POOL[Math.floor(rnd() * NOTE_POOL.length)],
      source: '1688 演示'
    };
  });
}

module.exports = { generateProposal, generateDesign, generateInquiryQuotes };
