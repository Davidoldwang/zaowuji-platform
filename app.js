/* 造物集 · 文创产品开发进度管理平台
 * 纯前端本地持久化版本：数据保存在浏览器 localStorage。
 * 业务主键：客户 clientId / 产品 productId / 项目 projectId。
 */
'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const DAY = 86400000;
const now = new Date();
const iso = (offset = 0) => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const uid = prefix => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const money = (value, compact = false) => {
  const n = Number(value) || 0;
  if (compact && Math.abs(n) >= 10000) return `¥${(n / 10000).toFixed(n % 10000 ? 1 : 0)}万`;
  return `¥${n.toLocaleString('zh-CN', {maximumFractionDigits: 2})}`;
};
const dateShort = value => value ? value.slice(5).replace('-', '/') : '—';
const daysFromToday = value => Math.ceil((new Date(`${value}T00:00:00`) - new Date(`${iso()}T00:00:00`)) / DAY);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  route: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8"/><path d="m15 14 3 3-3 3"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  box: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v8l9 5 9-5V8M12 13v8"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  spark: '<path d="m12 3-1.6 4.4L6 9l4.4 1.6L12 15l1.6-4.4L18 9l-4.4-1.6L12 3Z"/><path d="m5 15-.8 2.2L2 18l2.2.8L5 21l.8-2.2L8 18l-2.2-.8L5 15Z"/>',
  more: '<circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  logout: '<path d="M15 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h9"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M17 4h4v4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wallet: '<path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12"/><path d="M16 11h6v5h-6a2.5 2.5 0 0 1 0-5Z"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
  warning: '<path d="M10.3 3.7 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/>',
  tag: '<path d="M20 13 13 20l-9-9V4h7l9 9Z"/><circle cx="8.5" cy="8.5" r="1"/>',
  receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2Z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  inbound: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 15v5h16v-5"/>',
  outbound: '<path d="M12 15V3m0 0 4 4m-4-4L8 7"/><path d="M4 15v5h16v-5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  shuffle: '<path d="M4 7h4l8 10h4M4 17h4l2-2.5M15 7h5"/><path d="m17 4 3 3-3 3M17 14l3 3-3 3"/>',
  credit: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  truck: '<path d="M1 4h14v12H1z"/><path d="M15 9h4l4 4v3h-8z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12h11l2.4-9H6"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.6-1 1.2-1 2.1h-5c0-.9-.3-1.5-1-2.1A6 6 0 0 1 12 3Z"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a1.5 1.5 0 0 0 0-3H12a1.5 1.5 0 0 1 0-3h1a2 2 0 0 0 2-2V9a6 6 0 0 0-3-6Z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  wand: '<path d="M12 4l1.8 4.2L18 10l-4.2 1.8L12 16l-1.8-4.2L6 10l4.2-1.8L12 4Z"/><path d="M5 3l.8 1.9 1.9.8-1.9.8L5 8.4l-.8-1.9-1.9-.8 1.9-.8L5 3Z"/><path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8L19 15Z"/>',
  star: '<path d="m12 3 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.1l5.8-.8L12 3Z"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.box}</svg>`;

const STAGES = ['产品设计', '打样确认', '修改优化', '最终定稿', '产品生产', '包装生产', '物流送货'];
const seed = {
  version: 1,
  clients: [
    {id:'c1',name:'陈婉清',company:'江南博物院',phone:'138 0168 5521',contact:'陈婉清 · 文创部',needs:'宋韵文化系列礼盒，用于秋季馆庆及会员礼赠。',budget:260000,payment:'30% 预付款 + 70% 验收款',credit:true,creditLimit:200000,creditUsed:66000,createdAt:iso(-120)},
    {id:'c2',name:'周明远',company:'山海文化集团',phone:'186 2177 0930',contact:'周明远 · 采购中心',needs:'山海经 IP 潮玩盲盒及主题陈列包装。',budget:480000,payment:'月结 30 天',credit:true,creditLimit:350000,creditUsed:228000,createdAt:iso(-210)},
    {id:'c3',name:'许知夏',company:'城市漫游计划',phone:'135 6440 1288',contact:'许知夏 · 品牌主理人',needs:'城市漫步手账、贴纸与城市路线地图套装。',budget:90000,payment:'全款预付',credit:false,creditLimit:0,creditUsed:0,createdAt:iso(-75)},
    {id:'c4',name:'赵景行',company:'敦煌艺术馆',phone:'139 1986 7302',contact:'赵景行 · 衍生品部',needs:'敦煌壁画主题丝巾、艺术微喷与礼赠包装。',budget:180000,payment:'40% 预付款 + 60% 发货前',credit:true,creditLimit:120000,creditUsed:36000,createdAt:iso(-160)},
    {id:'c5',name:'宋妍',company:'拾光书店',phone:'177 2110 6642',contact:'宋妍 · 联合创始人',needs:'书店十周年纪念冰箱贴及文具周边。',budget:65000,payment:'货到付款',credit:false,creditLimit:0,creditUsed:0,createdAt:iso(-90)}
  ],
  products: [
    {id:'p1',code:'ZW-GIFT-001',name:'宋韵四季礼盒',type:'礼盒套装',material:'特种纸 / 陶瓷 / 棉麻',quantity:1000,designFee:18000,sampleFee:4500,moldFee:0,unitCost:68,retail:198,discount:0.85,initialStock:120,minStock:80},
    {id:'p2',code:'ZW-TEA-002',name:'汝窑天青茶杯',type:'茶器',material:'高温陶瓷',quantity:1200,designFee:12000,sampleFee:2800,moldFee:15000,unitCost:42,retail:129,discount:0.9,initialStock:180,minStock:100},
    {id:'p3',code:'ZW-TOY-003',name:'山海经神兽盲盒',type:'潮玩',material:'PVC / ABS',quantity:5000,designFee:35000,sampleFee:8000,moldFee:68000,unitCost:22,retail:79,discount:0.8,initialStock:860,minStock:300},
    {id:'p4',code:'ZW-BOOK-004',name:'城市漫步手账',type:'文具',material:'环保纸 /  PU 封面',quantity:2000,designFee:9000,sampleFee:1600,moldFee:0,unitCost:16,retail:59,discount:0.88,initialStock:320,minStock:120},
    {id:'p5',code:'ZW-SILK-005',name:'敦煌万象丝巾',type:'服饰',material:'桑蚕丝',quantity:800,designFee:15000,sampleFee:3600,moldFee:0,unitCost:55,retail:239,discount:0.9,initialStock:20,minStock:30},
    {id:'p6',code:'ZW-MAG-006',name:'拾光金属冰箱贴',type:'家居',material:'锌合金 / 珐琅',quantity:1500,designFee:6000,sampleFee:1200,moldFee:8500,unitCost:9,retail:39,discount:0.85,initialStock:260,minStock:100}
  ],
  projects: [
    {id:'j1',code:'PRJ-2026-018',name:'宋韵四季文创礼盒',clientId:'c1',productIds:['p1','p2'],manager:'林然',amount:186000,received:120000,deadline:iso(18),status:'进行中',stages:[
      {name:'产品设计',plan:iso(-42),actual:iso(-41),owner:'顾清',status:'已完成'},
      {name:'打样确认',plan:iso(-30),actual:iso(-29),owner:'顾清',status:'已完成'},
      {name:'修改优化',plan:iso(-23),actual:iso(-22),owner:'顾清',status:'已完成'},
      {name:'最终定稿',plan:iso(-14),actual:iso(-14),owner:'陈婉清',status:'已完成'},
      {name:'产品生产',plan:iso(-2),actual:'',owner:'宋恺',status:'进行中'},
      {name:'包装生产',plan:iso(5),actual:'',owner:'宋恺',status:'未开始'},
      {name:'物流送货',plan:iso(15),actual:'',owner:'赵库',status:'未开始'}]},
    {id:'j2',code:'PRJ-2026-021',name:'山海经神兽盲盒系列',clientId:'c2',productIds:['p3'],manager:'周舟',amount:328000,received:100000,deadline:iso(10),status:'进行中',stages:[
      {name:'产品设计',plan:iso(-48),actual:iso(-48),owner:'江离',status:'已完成'},
      {name:'打样确认',plan:iso(-34),actual:iso(-33),owner:'江离',status:'已完成'},
      {name:'修改优化',plan:iso(-24),actual:iso(-23),owner:'江离',status:'已完成'},
      {name:'最终定稿',plan:iso(-18),actual:iso(-17),owner:'周明远',status:'已完成'},
      {name:'产品生产',plan:iso(-5),actual:iso(-4),owner:'宋恺',status:'已完成'},
      {name:'包装生产',plan:iso(1),actual:'',owner:'宋恺',status:'进行中'},
      {name:'物流送货',plan:iso(8),actual:'',owner:'赵库',status:'未开始'}]},
    {id:'j3',code:'PRJ-2026-025',name:'城市漫游手账计划',clientId:'c3',productIds:['p4'],manager:'林然',amount:76000,received:76000,deadline:iso(30),status:'进行中',stages:[
      {name:'产品设计',plan:iso(-20),actual:iso(-20),owner:'顾清',status:'已完成'},
      {name:'打样确认',plan:iso(-10),actual:iso(-9),owner:'顾清',status:'已完成'},
      {name:'修改优化',plan:iso(2),actual:'',owner:'顾清',status:'进行中'},
      {name:'最终定稿',plan:iso(7),actual:'',owner:'许知夏',status:'未开始'},
      {name:'产品生产',plan:iso(15),actual:'',owner:'宋恺',status:'未开始'},
      {name:'包装生产',plan:iso(21),actual:'',owner:'宋恺',status:'未开始'},
      {name:'物流送货',plan:iso(28),actual:'',owner:'赵库',status:'未开始'}]},
    {id:'j4',code:'PRJ-2026-028',name:'敦煌万象艺术丝巾',clientId:'c4',productIds:['p5'],manager:'周舟',amount:142000,received:56800,deadline:iso(42),status:'进行中',stages:[
      {name:'产品设计',plan:iso(3),actual:'',owner:'江离',status:'进行中'},
      {name:'打样确认',plan:iso(12),actual:'',owner:'江离',status:'未开始'},
      {name:'修改优化',plan:iso(18),actual:'',owner:'江离',status:'未开始'},
      {name:'最终定稿',plan:iso(22),actual:'',owner:'赵景行',status:'未开始'},
      {name:'产品生产',plan:iso(30),actual:'',owner:'宋恺',status:'未开始'},
      {name:'包装生产',plan:iso(35),actual:'',owner:'宋恺',status:'未开始'},
      {name:'物流送货',plan:iso(40),actual:'',owner:'赵库',status:'未开始'}]},
    {id:'j5',code:'PRJ-2026-009',name:'拾光书店十周年周边',clientId:'c5',productIds:['p6'],manager:'林然',amount:58000,received:58000,deadline:iso(-12),status:'已完成',stages:STAGES.map((name,i)=>({name,plan:iso(-55+i*6),actual:iso(-55+i*6),owner:i<4?'顾清':i<6?'宋恺':'赵库',status:'已完成'}))}
  ],
  tasks: [
    {id:'t1',title:'确认宋韵礼盒烫金工艺与生产色差',role:'设计师',owner:'顾清',due:iso(0),progress:70,status:'进行中',projectId:'j1',priority:'紧急'},
    {id:'t2',title:'跟进山海经盲盒外箱印刷排期',role:'商务',owner:'周舟',due:iso(1),progress:55,status:'进行中',projectId:'j2',priority:'高'},
    {id:'t3',title:'整理城市手账内页第二轮修改意见',role:'设计师',owner:'顾清',due:iso(2),progress:30,status:'进行中',projectId:'j3',priority:'普通'},
    {id:'t4',title:'拍摄宋韵四季礼盒产品场景图',role:'新媒体',owner:'夏禾',due:iso(5),progress:0,status:'待开始',projectId:'j1',priority:'普通'},
    {id:'t5',title:'核对冰箱贴到货数量并安排上架',role:'库管',owner:'赵库',due:iso(-1),progress:80,status:'进行中',projectId:'j5',priority:'高'},
    {id:'t6',title:'敦煌丝巾首轮图案方向提案',role:'设计师',owner:'江离',due:iso(3),progress:45,status:'进行中',projectId:'j4',priority:'高'},
    {id:'t7',title:'准备山海文化集团阶段验收资料',role:'商务',owner:'周舟',due:iso(-2),progress:100,status:'已完成',projectId:'j2',priority:'普通'},
    {id:'t8',title:'小红书馆藏文创内容选题排期',role:'新媒体',owner:'夏禾',due:iso(7),progress:0,status:'待开始',projectId:'j1',priority:'普通'},
    {id:'t9',title:'完成宋韵项目首批尾款对账',role:'商务',owner:'林然',due:iso(4),progress:0,status:'待开始',projectId:'j1',priority:'高'},
    {id:'t10',title:'低库存产品补货需求汇总',role:'库管',owner:'赵库',due:iso(0),progress:20,status:'进行中',projectId:'j4',priority:'紧急'}
  ],
  movements: [
    {id:'m1',type:'in',productId:'p1',quantity:300,date:iso(-20),operator:'赵库',projectId:'j1',note:'首批大货验收入库'},
    {id:'m2',type:'out',productId:'p1',quantity:145,date:iso(-7),operator:'赵库',projectId:'j1',note:'馆庆会员礼赠发货'},
    {id:'m3',type:'in',productId:'p2',quantity:500,date:iso(-18),operator:'赵库',projectId:'j1',note:'陶瓷杯验收入库'},
    {id:'m4',type:'out',productId:'p2',quantity:230,date:iso(-5),operator:'赵库',projectId:'j1',note:'线下门店铺货'},
    {id:'m5',type:'in',productId:'p3',quantity:1800,date:iso(-9),operator:'赵库',projectId:'j2',note:'盲盒第一批次'},
    {id:'m6',type:'out',productId:'p3',quantity:640,date:iso(-3),operator:'赵库',projectId:'j2',note:'经销商渠道出货'},
    {id:'m7',type:'in',productId:'p4',quantity:600,date:iso(-15),operator:'赵库',projectId:'j3',note:'手账首批入库'},
    {id:'m8',type:'out',productId:'p4',quantity:180,date:iso(-4),operator:'赵库',projectId:'j3',note:'城市漫游活动'},
    {id:'m9',type:'out',productId:'p5',quantity:12,date:iso(-2),operator:'赵库',projectId:'j4',note:'客户样品寄送'},
    {id:'m10',type:'in',productId:'p6',quantity:1000,date:iso(-30),operator:'赵库',projectId:'j5',note:'十周年大货入库'},
    {id:'m11',type:'out',productId:'p6',quantity:750,date:iso(-12),operator:'赵库',projectId:'j5',note:'书店活动交付'},
    {id:'m12',type:'out',productId:'p6',quantity:85,date:iso(-1),operator:'赵库',projectId:'j5',note:'线上订单发货'}
  ],
  invoices: [
    {id:'i1',clientId:'c1',projectId:'j1',amount:55800,date:iso(-32),number:'INV-2026-0092',status:'已开票'},
    {id:'i2',clientId:'c2',projectId:'j2',amount:98400,date:iso(-28),number:'INV-2026-0105',status:'已开票'},
    {id:'i3',clientId:'c4',projectId:'j4',amount:56800,date:iso(-6),number:'INV-2026-0131',status:'已开票'},
    {id:'i4',clientId:'c3',projectId:'j3',amount:76000,date:'',number:'',status:'待开票'},
    {id:'i5',clientId:'c1',projectId:'j1',amount:64200,date:'',number:'',status:'待开票'}
  ],
  payments: [],
  staff: [
    {id:'s1',name:'林然',role:'商务',phone:'138 0000 1122',status:'在职',joinedAt:iso(-420),note:'商务负责人，对接重点客户'},
    {id:'s2',name:'周舟',role:'商务',phone:'138 0000 2233',status:'在职',joinedAt:iso(-380),note:'负责山海文化集团与渠道客户'},
    {id:'s3',name:'顾清',role:'设计师',phone:'138 0000 3344',status:'在职',joinedAt:iso(-360),note:'宋韵系列主设'},
    {id:'s4',name:'江离',role:'设计师',phone:'138 0000 4455',status:'在职',joinedAt:iso(-300),note:'潮玩与丝巾品类设计'},
    {id:'s5',name:'夏禾',role:'新媒体',phone:'138 0000 5566',status:'在职',joinedAt:iso(-210),note:'内容选题与产品拍摄'},
    {id:'s6',name:'宋恺',role:'生产',phone:'138 0000 6677',status:'在职',joinedAt:iso(-500),note:'大货生产与包装排期'},
    {id:'s7',name:'赵库',role:'库管',phone:'138 0000 7788',status:'在职',joinedAt:iso(-450),note:'仓储与出入库经办'}
  ],
  handovers: []
};

/* ---------------- 账号会话与云端数据 ---------------- */
const SESSION_KEY = 'zwj_session_v1';
const EMPTY_DB = () => ({clients:[],products:[],projects:[],tasks:[],movements:[],invoices:[],payments:[],staff:[],handovers:[],suppliers:[],inquiries:[],proposals:[],designs:[]});
const readSession = () => {
  try { const raw = localStorage.getItem(SESSION_KEY); return raw ? JSON.parse(raw) : null; }
  catch (error) { return null; }
};
const clearSession = () => localStorage.removeItem(SESSION_KEY);

let session = readSession();
let db = EMPTY_DB();
let saveTimer = null;
let savingPending = false;
let resaveAfter = false;

/* ---------------- 角色与权限 ----------------
 * admin   企业管理员：全部权限，含员工账号管理
 * manager 店长：可查看与编辑业务数据，所有查看与修改写入操作记录
 * staff   员工：只读，仅可更新自己负责任务的进度
 */
const ROLE_LABEL = {admin:'企业管理员', manager:'店长', staff:'员工'};
const ROLE_ENTRY = {admin:'企业入口', manager:'员工入口', staff:'员工入口'};
const roleOf = () => (session && session.user && session.user.role) || 'staff';
const isAdmin = () => roleOf() === 'admin';
const isManager = () => roleOf() === 'manager';
const isStaff = () => roleOf() === 'staff';
const canEdit = () => !isStaff();            // 可编辑业务数据
const canManageAccounts = () => isAdmin();   // 可管理登录账号
const canViewLogs = () => !isStaff();        // 可查看操作记录

const PAGE_LABEL = {dashboard:'综合看板',projects:'开发进度',tasks:'员工工作',staff:'员工管理',clients:'客户管理',products:'产品信息',inventory:'库存管理',logs:'修改记录',suppliers:'供应商管理',inquiries:'采购询价',proposals:'策划提案',designs:'产品设计'};
const ACTION_LABEL = {view:'查看',create:'新增',update:'修改',delete:'删除',login:'登录',logout:'退出',account:'账号'};

// 未登录时带上当前页面，登录后原路返回
const goLogin = () => {
  const here = location.pathname.split('/').pop() || 'index.html';
  location.replace(`login.html?next=${encodeURIComponent(here)}`);
};

async function apiFetch(pathname, options = {}) {
  const headers = Object.assign({'Content-Type':'application/json'}, options.headers || {});
  if (session && session.token) headers.Authorization = `Bearer ${session.token}`;
  const res = await fetch(pathname, Object.assign({}, options, {headers}));
  let data = null;
  try { data = await res.json(); } catch (error) { data = null; }
  if (res.status === 401) {
    clearSession();
    goLogin();
    throw new Error('登录状态已失效，请重新登录');
  }
  if (!res.ok) throw new Error((data && data.error) || `请求失败（${res.status}）`);
  return data;
}

/* ---------------- 操作记录（审计留痕） ---------------- */

const auditQueue = [];
let auditTimer = null;

function flushAudit() {
  if (!auditQueue.length || !session || !session.token) return;
  const entries = auditQueue.splice(0, auditQueue.length);
  apiFetch('/api/logs', {method:'POST', body: JSON.stringify({entries})}).catch(() => {});
}

/** 记录一次业务操作；连续操作合并提交，避免刷屏式请求 */
function audit(action, target, detail = '') {
  if (!session || !session.token) return;
  auditQueue.push({action, target, detail});
  if (auditQueue.length >= 20) { clearTimeout(auditTimer); flushAudit(); return; }
  clearTimeout(auditTimer);
  auditTimer = setTimeout(flushAudit, 700);
}

/** 查看类留痕：同一对象 5 分钟内只记一条，避免反复点击刷记录 */
const viewLogAt = new Map();
function logView(target, detail = '') {
  if (!canViewLogs()) return;
  const now = Date.now();
  if (viewLogAt.get(target) && now - viewLogAt.get(target) < 5 * 60 * 1000) return;
  viewLogAt.set(target, now);
  audit('view', target, detail);
}

const normalizeDb = data => {
  const next = {
    clients: Array.isArray(data && data.clients) ? data.clients : [],
    products: Array.isArray(data && data.products) ? data.products : [],
    projects: Array.isArray(data && data.projects) ? data.projects : [],
    tasks: Array.isArray(data && data.tasks) ? data.tasks : [],
    movements: Array.isArray(data && data.movements) ? data.movements : [],
    invoices: Array.isArray(data && data.invoices) ? data.invoices : [],
    payments: Array.isArray(data && data.payments) ? data.payments : [],
    staff: Array.isArray(data && data.staff) ? data.staff : [],
    handovers: Array.isArray(data && data.handovers) ? data.handovers : [],
    suppliers: Array.isArray(data && data.suppliers) ? data.suppliers : [],
    inquiries: Array.isArray(data && data.inquiries) ? data.inquiries : [],
    proposals: Array.isArray(data && data.proposals) ? data.proposals : [],
    designs: Array.isArray(data && data.designs) ? data.designs : []
  };
  // 老数据没有员工档案：按任务、项目、流水里出现过的负责人自动建档，避免负责人丢失
  if (!next.staff.length) {
    const seen = new Map();
    const addOwner = (name, role) => {
      if (!name || seen.has(name)) return;
      seen.set(name, role || '其他');
    };
    next.tasks.forEach(t => addOwner(t.owner, t.role));
    next.projects.forEach(p => { addOwner(p.manager, '商务'); p.stages.forEach(s => addOwner(s.owner, '')); });
    next.movements.forEach(m => addOwner(m.operator, '库管'));
    next.staff = [...seen.entries()].map(([name, role], index) => ({
      id: `s${index + 1}`, name, role, phone: '', status: '在职', joinedAt: '', note: '由历史数据自动建档'
    }));
  }
  return next;
};

const isDbEmpty = () => ['clients','products','projects','tasks','movements','invoices'].every(key => !db[key].length);

// 保存节流：连续操作只提交最后一次，避免频繁写库
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(persistNow, 450); };

async function persistNow() {
  if (!canEdit()) { syncBadge('只读账号'); return; }
  if (savingPending) { resaveAfter = true; return; }
  savingPending = true;
  try {
    await apiFetch('/api/data', {method:'PUT', body: JSON.stringify(db)});
    syncBadge('已同步到云端');
  } catch (error) {
    if (error.message.indexOf('登录状态') === -1) {
      syncBadge('保存失败', true);
      toast(`保存失败：${error.message}`, true);
    }
  } finally {
    savingPending = false;
    if (resaveAfter) { resaveAfter = false; save(); }
  }
}

function syncBadge(text, isError = false) {
  const chip = $('#syncBadge');
  if (!chip) return;
  chip.textContent = text;
  chip.classList.toggle('error', isError);
  clearTimeout(syncBadge.timer);
  if (!isError) syncBadge.timer = setTimeout(() => { chip.textContent = '云端已同步'; }, 2000);
}

function applyAccountUI() {
  const user = session && session.user;
  if (!user) return;
  const name = user.displayName || user.username;
  const companyName = (session.company && session.company.name) || '未命名公司';
  const roleName = ROLE_LABEL[user.role] || '员工';
  window.__companyName = companyName;
  window.__roleName = roleName;
  const avatar = $('.profile .avatar'); if (avatar) avatar.textContent = roleOf() === 'admin' ? '管' : roleOf() === 'manager' ? '店' : name.slice(0,1);
  const strong = $('.profile strong'); if (strong) strong.textContent = `${name} · ${roleName}`;
  const small = $('.profile small'); if (small) small.textContent = companyName;
  const sub = $('#mHeaderSub'); if (sub) sub.textContent = `${companyName} · ${roleName}`;
  const chip = $('#syncBadge'); if (chip) chip.textContent = canEdit() ? '云端已同步' : '只读账号';
  document.body.dataset.role = roleOf();
  // 员工没有账号管理与修改记录，直接隐藏入口
  const staffNav = $('.nav-item[data-nav="staff"]'); if (staffNav) staffNav.classList.toggle('hidden', isStaff());
  const logsNav = $('.nav-item[data-nav="logs"]'); if (logsNav) logsNav.classList.toggle('hidden', !canViewLogs());
  const mStaffNav = $('.m-bottom-nav [data-mnav="staff"]'); if (mStaffNav) mStaffNav.classList.toggle('hidden', isStaff());
  // 只读账号隐藏顶栏 / 底栏的新增入口
  const quickAdd = $('#quickAddBtn'); if (quickAdd) quickAdd.classList.toggle('hidden', !canEdit());
  const mAdd = $('.m-add-btn'); if (mAdd) mAdd.classList.toggle('hidden', !canEdit());
}

async function logout() {
  flushAudit();
  try { await apiFetch('/api/logout', {method:'POST'}); } catch (error) { /* 本地清理即可 */ }
  clearSession();
  location.replace('login.html');
}

/** 切换账号：清掉本地会话后回到登录页，可选择企业或员工入口重新登录 */
async function switchAccount() {
  flushAudit();
  try { await apiFetch('/api/logout', {method:'POST'}); } catch (error) { /* ignore */ }
  clearSession();
  location.replace('login.html?switch=1');
}

/** 通用确认弹窗 */
function openConfirm({title, subtitle = '', text, label = '确认', action, id = '', danger = false, extra = ''}) {
  openModal({title, subtitle, eyebrow:'PLEASE CONFIRM', body:`
    <div class="form-body"><p class="confirm-text">${text}</p>${extra}</div>
    <div class="form-footer"><button class="secondary-btn" data-close="modal">取消</button><button class="primary-btn ${danger?'danger':''}" data-action="${action}" data-id="${id}">${icon(danger?'trash':'check')}${label}</button></div>`});
}

/** 账号信息面板：查看当前身份、切换账号、退出登录 */
function openAccountPanel() {
  const user = (session && session.user) || {};
  const companyName = (session.company && session.company.name) || '未命名公司';
  const roleName = ROLE_LABEL[user.role] || '员工';
  const email = user.email || '';
  const phone = user.phone || '';
  const perms = {
    admin: ['查看全部业务数据', '新增 / 修改 / 删除业务数据', '管理员工与登录账号', '查看操作记录'],
    manager: ['查看全部业务数据', '新增 / 修改 / 删除业务数据', '查看操作记录（每次查看与修改都会留痕）', '不含账号管理权限'],
    staff: ['查看业务数据（只读）', '更新自己负责任务的进度与状态', '不含经营数据与员工档案的修改权限']
  }[roleOf()] || [];
  openModal({title:'账号信息', subtitle:'登录状态、角色权限、修改密码与退出入口', eyebrow:'ACCOUNT CENTER', body:`
    <div class="account-hero">
      <span class="account-avatar">${esc((user.displayName || user.username || '—').slice(0,1))}</span>
      <div><h3>${esc(user.displayName || user.username || '未登录')}</h3><p>${esc(companyName)} · ${esc(roleName)}</p></div>
      <span class="badge ${roleOf()==='admin'?'green':roleOf()==='manager'?'blue':'gray'}">${esc(roleName)}</span>
    </div>
    <div class="detail-meta-grid account-meta">
      <div><span>登录入口</span><strong>${esc(ROLE_ENTRY[roleOf()] || '员工入口')}</strong></div>
      <div><span>登录账号</span><strong>${esc(user.username || '—')}</strong></div>
      <div><span>找回邮箱</span><strong>${esc(email || '未绑定')}</strong></div>
      <div><span>手机号</span><strong>${esc(phone || '未绑定')}</strong></div>
    </div>
    ${!email ? `<div class="account-hint">${icon('warning')}尚未绑定找回邮箱，忘记密码时将无法自助找回，可点下方「联系方式」补充。</div>` : ''}
    ${!phone ? `<div class="account-hint">${icon('warning')}尚未绑定手机号，绑定后登录将开启短信验证码二次验证。</div>` : ''}
    <div class="detail-section"><h4>当前角色权限</h4><ul class="perm-list">${perms.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>
    <div class="form-footer">
      <button class="secondary-btn" data-action="change-password">${icon('key')}修改密码</button>
      <button class="secondary-btn" data-action="edit-contact">${icon('mail')}联系方式</button>
      <button class="secondary-btn" data-action="switch-account">${icon('swap')}切换账号</button>
      <button class="primary-btn danger" data-action="logout-confirm">${icon('logout')}退出登录</button>
    </div>`});
}

function openChangePassword() {
  openModal({title:'修改登录密码', subtitle:'修改后其它已登录设备会退出，需重新登录', eyebrow:'SECURITY', body:formShell(`
    ${inputField('原密码','oldPassword','',{type:'password',required:true,full:true})}
    ${inputField('新密码（至少 6 位）','newPassword','',{type:'password',required:true,full:true})}
    ${inputField('确认新密码','newPassword2','',{type:'password',required:true,full:true})}`,'确认修改')});
}

function openContactForm() {
  const user = (session && session.user) || {};
  openModal({title:'修改联系方式', subtitle:'用于忘记密码时接收验证码，请填写常用邮箱', eyebrow:'RECOVERY CONTACT', body:formShell(`
    ${inputField('找回邮箱','email',user.email||'',{type:'email',full:true,placeholder:'name@company.com'})}
    ${inputField('手机号（选填）','phone',user.phone||'',{full:true,placeholder:'11 位手机号'})}`,'保存')});
}

/** 把 /api/me 的返回同步回本地会话，账号面板即时刷新 */
function patchSessionUser(patch) {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const s = raw ? JSON.parse(raw) : null;
    if (s && s.user) { Object.assign(s.user, patch); localStorage.setItem(SESSION_KEY, JSON.stringify(s)); session = s; }
  } catch (error) { /* ignore */ }
}

const ui = {page:'dashboard',taskView:'team',inventoryTab:'stock',filters:{},modalDirty:false,
  logs:[],logsLoading:false,members:[],membersLoaded:false};
const clientById = id => db.clients.find(x => x.id === id);
const productById = id => db.products.find(x => x.id === id);
const projectById = id => db.projects.find(x => x.id === id);
const productCost = p => p.unitCost + (Number(p.designFee) + Number(p.sampleFee) + Number(p.moldFee)) / Math.max(1, Number(p.quantity));
const productMargin = p => p.retail ? (p.retail - productCost(p)) / p.retail * 100 : 0;
const stockOf = id => {
  const p = productById(id);
  return (Number(p?.initialStock) || 0) + db.movements.filter(m => m.productId === id).reduce((sum,m) => sum + (m.type === 'in' ? Number(m.quantity) : -Number(m.quantity)),0);
};
const movementTotal = (id,type) => db.movements.filter(m => m.productId === id && m.type === type).reduce((sum,m)=>sum+Number(m.quantity),0);
const projectProgress = p => Math.round(p.stages.filter(s=>s.status==='已完成').length / p.stages.length * 100);
const projectDelayed = p => p.status !== '已完成' && p.stages.some(s=>s.status!=='已完成' && daysFromToday(s.plan)<0);
const projectStatus = p => p.status === '已完成' ? '已完成' : projectDelayed(p) ? '存在延期' : '进行中';
const currentStage = p => p.stages.find(s=>s.status!=='已完成') || p.stages[p.stages.length-1];
const roleOptions = ['商务','设计师','新媒体','库管','生产','其他'];
const staffList = () => db.staff.filter(s => s.status !== '停用');
const staffNames = () => {
  const set = new Set(staffList().map(s => s.name));
  // 兼容历史数据中未建档的负责人，保证下拉框不丢人
  db.tasks.forEach(t => { if (t.owner) set.add(t.owner); });
  db.projects.forEach(p => { if (p.manager) set.add(p.manager); p.stages.forEach(s => { if (s.owner) set.add(s.owner); }); });
  return [...set];
};
const staffOwnerOptions = () => staffNames();
const staffByName = name => db.staff.find(s => s.name === name);
const staffById = id => db.staff.find(s => s.id === id);
const supplierById = id => db.suppliers.find(s => s.id === id);
const inquiryById = id => db.inquiries.find(q => q.id === id);
const proposalById = id => db.proposals.find(p => p.id === id);
const designById = id => db.designs.find(d => d.id === id);
/** 登录账号与员工档案的对应关系 */
const memberById = id => (ui.members || []).find(m => m.id === id);
const memberByStaff = staffId => (ui.members || []).find(m => m.staffId === staffId);
const memberRoleLabel = role => ROLE_LABEL[role] || '员工';
/** 当前登录员工对应的档案 */
const currentStaff = () => {
  const staffId = session && session.user && session.user.staffId;
  if (staffId && staffById(staffId)) return staffById(staffId);
  const display = (session && session.user && session.user.displayName) || '';
  return db.staff.find(s => s.name === display) || null;
};
/** 员工改名时，把任务、项目、节点、流水里的负责人一起改掉 */
const renameOwner = (from, to) => {
  db.tasks.forEach(t => { if (t.owner === from) t.owner = to; });
  db.projects.forEach(p => { if (p.manager === from) p.manager = to; p.stages.forEach(s => { if (s.owner === from) s.owner = to; }); });
  db.movements.forEach(m => { if (m.operator === from) m.operator = to; });
};
/** 某位员工当前手头的工作：未完成任务、未完成项目节点、在管项目 */
const staffWorkload = name => {
  const tasks = db.tasks.filter(t => t.owner === name && t.status !== '已完成');
  const stages = [];
  db.projects.filter(p => p.status !== '已完成').forEach(p => {
    p.stages.forEach((s, index) => {
      if (s.owner === name && s.status !== '已完成') stages.push({ project: p, stage: s, index });
    });
  });
  const managed = db.projects.filter(p => p.manager === name && p.status !== '已完成');
  const overdue = tasks.filter(t => daysFromToday(t.due) < 0).length;
  return { tasks, stages, managed, overdue, total: tasks.length + stages.length + managed.length };
};
/** 当前登录人对应的员工档案，用于「我的工作」视图 */
const currentStaffName = () => {
  const mine = currentStaff();
  if (mine) return mine.name;
  const display = (session && session.user && (session.user.displayName || session.user.username)) || '';
  const hit = db.staff.find(s => s.name === display);
  if (hit) return hit.name;
  const first = staffList()[0];
  return first ? first.name : display;
};
const statusBadge = status => {
  const map = {'已完成':'green','进行中':'blue','存在延期':'red','延期':'red','未开始':'gray','待开始':'gray','已开票':'green','待开票':'orange','低库存':'red','充足':'green','在职':'green','停用':'gray','合作中':'green','待考察':'orange','已暂停':'gray','询价中':'blue','已比价':'orange','已定标':'green','已关闭':'gray','草稿':'gray','已生成':'blue','已采纳':'green'};
  return `<span class="badge ${map[status]||'gray'}">${esc(status)}</span>`;
};
const ownerHtml = name => `<span class="owner"><i class="mini-avatar">${esc(name.slice(0,1))}</i>${esc(name)}</span>`;
const emptyState = (title='暂无匹配数据',text='试试调整搜索词或筛选条件') => `<div class="empty-state"><span>${icon('search')}</span><strong>${title}</strong><p>${text}</p></div>`;
const pageHeading = (eyebrow,title,desc,actions='') => `<div class="page-heading"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${desc}</p></div><div class="heading-actions">${actions}</div></div>`;
/** 只读角色（员工）只保留查看按钮，编辑按钮直接不渲染 */
const actionButton = (action,id,type='view') => (type==='edit' && !canEdit())
  ? ''
  : `<button data-action="${action}" data-id="${id}" title="${type==='edit'?'编辑':'查看'}">${icon(type==='edit'?'edit':'eye')}</button>`;
const readOnlyChip = () => canEdit() ? '' : `<span class="readonly-chip">${icon('eye')}只读账号</span>`;
const editOnly = html => canEdit() ? html : '';
const filterBar = (page,placeholder,options='') => {
  const f = ui.filters[page] || {};
  return `<div class="filter-bar"><label class="filter-search">${icon('search')}<input data-filter-search="${page}" value="${esc(f.search||'')}" placeholder="${placeholder}"></label>${options}<span class="filter-count" id="filterCount"></span></div>`;
};
const selectFilter = (page,key,values,current) => {
  const labels={type:'全部类型',status:'全部状态',role:'全部岗位',client:'全部客户',product:'全部产品',time:'全部时间',manager:'全部负责人'};
  return `<select class="select-control" data-filter-key="${key}" data-filter-page="${page}"><option value="">${labels[key]||'全部'}</option>${values.map(item=>{const value=Array.isArray(item)?item[0]:item,label=Array.isArray(item)?item[1]:item;return `<option value="${esc(value)}" ${current===String(value)?'selected':''}>${esc(label)}</option>`}).join('')}</select>`;
};

function getReminders() {
  const reminders = [];
  db.projects.forEach(p => {
    if (p.status === '已完成') return;
    p.stages.forEach((s,index) => {
      if (s.status === '已完成') return;
      const days = daysFromToday(s.plan);
      if (days < 0) reminders.push({kind:'project',level:'red',icon:'warning',title:`${p.name} · ${s.name}已延期`,desc:`计划 ${dateShort(s.plan)} 完成，已延期 ${Math.abs(days)} 天 · 负责人 ${s.owner}`,page:'projects',id:p.id});
      else if (days <= 3) reminders.push({kind:'project',level:'orange',icon:'clock',title:`${p.name} · ${s.name}`,desc:`${days===0?'今天':`${days} 天后`}到计划节点 · 负责人 ${s.owner}`,page:'projects',id:p.id});
    });
  });
  db.tasks.filter(t=>t.status!=='已完成').forEach(t => {
    const days = daysFromToday(t.due);
    if (days <= 1) reminders.push({kind:'task',level:days<0?'red':'orange',icon:'check',title:t.title,desc:`${days<0?`已逾期 ${Math.abs(days)} 天`:days===0?'今天截止':'明天截止'} · ${t.owner} · ${projectById(t.projectId)?.name||'无关联项目'}`,page:'tasks',id:t.id});
  });
  db.products.forEach(p => {
    if (stockOf(p.id) <= p.minStock) reminders.push({kind:'stock',level:'red',icon:'box',title:`${p.name}库存偏低`,desc:`当前 ${stockOf(p.id)} 件，安全库存 ${p.minStock} 件，请及时安排补货`,page:'inventory',id:p.id});
  });
  db.clients.filter(c=>c.credit && c.creditLimit>0 && c.creditUsed/c.creditLimit>=.6).forEach(c => reminders.push({kind:'credit',level:'orange',icon:'credit',title:`${c.company}授信使用较高`,desc:`已使用 ${money(c.creditUsed)} / ${money(c.creditLimit)}，剩余 ${money(c.creditLimit-c.creditUsed)}`,page:'clients',id:c.id}));
  db.invoices.filter(i=>i.status==='待开票').forEach(i => reminders.push({kind:'invoice',level:'orange',icon:'receipt',title:`${clientById(i.clientId)?.company||'客户'}有待开票记录`,desc:`${projectById(i.projectId)?.name||''} · 待开 ${money(i.amount)}`,page:'clients',id:i.clientId}));
  return reminders;
}

function updateShell() {
  $('#projectNavCount').textContent = db.projects.filter(p=>p.status!=='已完成').length;
  $('#taskNavCount').textContent = db.tasks.filter(t=>t.status!=='已完成').length;
  $('#notificationDot').classList.toggle('show',getReminders().length>0);
  $$('.nav-item').forEach(item=>item.classList.toggle('active',item.dataset.nav===ui.page));
  $('#todayLabel').textContent = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'short'}).format(now);
}

function renderDashboard() {
  const f=ui.filters.dashboard||{};
  const scopedProjects=db.projects.filter(p=>(!f.search||`${p.name}${p.code}${clientById(p.clientId)?.company}`.toLowerCase().includes(f.search.toLowerCase()))&&(!f.client||p.clientId===f.client)&&(!f.product||p.productIds.includes(f.product))&&(!f.manager||p.manager===f.manager)&&(!f.time||(daysFromToday(p.deadline)>=0&&daysFromToday(p.deadline)<=Number(f.time))));
  const projectIds=scopedProjects.map(p=>p.id);
  const scopedProducts=f.product?db.products.filter(p=>p.id===f.product):db.products;
  const scopedClients=f.client?db.clients.filter(c=>c.id===f.client):db.clients;
  const active = scopedProjects.filter(p=>p.status!=='已完成');
  const received = scopedProjects.reduce((s,p)=>s+Number(p.received),0);
  const contract = scopedProjects.reduce((s,p)=>s+Number(p.amount),0);
  const totalStock = scopedProducts.reduce((s,p)=>s+stockOf(p.id),0);
  const pendingTasks = db.tasks.filter(t=>t.status!=='已完成'&&projectIds.includes(t.projectId));
  const totalCredit = scopedClients.reduce((s,c)=>s+Number(c.creditLimit),0);
  const usedCredit = scopedClients.reduce((s,c)=>s+Number(c.creditUsed),0);
  const creditRate = totalCredit ? usedCredit/totalCredit*100 : 0;
  const paymentRate = contract ? received/contract*100 : 0;
  const salesValues = [32,48,43,66,58,82];
  const prevValues = [27,36,40,49,52,61];
  const monthLabels = Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);return `${d.getMonth()+1}月`;});
  const focus = getReminders().filter(r=>(r.kind==='project'&&projectIds.includes(r.id))||(r.kind==='task'&&pendingTasks.some(t=>t.id===r.id))).slice(0,4);
  const welcome = (isDbEmpty() && canEdit()) ? `<section class="welcome-panel"><div><span class="eyebrow">GET STARTED</span><h2>这家公司还没有业务数据</h2><p>先到「客户管理」建一条客户，再新建项目；也可以载入一套示例数据，熟悉流程后再清空重录。</p></div><div class="welcome-actions"><button class="primary-btn" data-action="add-client">${icon('plus')}新增客户</button><button class="secondary-btn" data-action="load-demo">${icon('spark')}载入示例数据</button></div></section>` : '';
  return `${pageHeading('WORKSPACE OVERVIEW','把每一个好创意，稳稳落地。','项目、产品、协作与经营数据，今天也一目了然。',`<span class="date-chip">数据更新于刚刚</span><button class="secondary-btn" data-action="export" data-type="dashboard">${icon('download')}导出经营简报</button>`)}
  ${welcome}
  ${filterBar('dashboard','快速查询项目、编号或客户…',selectFilter('dashboard','client',db.clients.map(c=>[c.id,c.company]),f.client)+selectFilter('dashboard','product',db.products.map(p=>[p.id,p.name]),f.product)+selectFilter('dashboard','time',[['7','近 7 天交付'],['30','近 30 天交付'],['90','近 90 天交付']],f.time)+selectFilter('dashboard','manager',staffOwnerOptions(),f.manager))}
  <section class="stats-grid">
    <div class="stat-card"><div class="stat-top"><span>进行中项目</span><i class="stat-icon">${icon('route')}</i></div><div class="stat-value">${active.length}<small>个</small></div><div class="stat-foot"><span class="trend-warm">${active.filter(projectDelayed).length} 个存在延期</span><span>· 共 ${scopedProjects.length} 个项目</span></div></div>
    <div class="stat-card"><div class="stat-top"><span>累计项目回款</span><i class="stat-icon blue">${icon('wallet')}</i></div><div class="stat-value">${money(received,true)}</div><div class="stat-foot"><span class="trend-up">${Math.round(paymentRate)}%</span><span>合同额 ${money(contract,true)}</span></div></div>
    <div class="stat-card"><div class="stat-top"><span>产品实时库存</span><i class="stat-icon orange">${icon('box')}</i></div><div class="stat-value">${totalStock.toLocaleString()}<small>件</small></div><div class="stat-foot"><span class="trend-warm">${scopedProducts.filter(p=>stockOf(p.id)<=p.minStock).length} 款低于安全库存</span></div></div>
    <div class="stat-card"><div class="stat-top"><span>团队待办任务</span><i class="stat-icon red">${icon('check')}</i></div><div class="stat-value">${pendingTasks.length}<small>项</small></div><div class="stat-foot"><span class="trend-warm">${pendingTasks.filter(t=>daysFromToday(t.due)<=1).length} 项临近截止</span><span>· 今日需关注</span></div></div>
  </section>
  <div class="dashboard-grid">
    <section class="card"><div class="card-header"><div class="card-title"><h3>项目推进概览</h3><p>优先关注延期与临近交付项目</p></div><button class="card-link" data-nav="projects">全部项目 ${icon('arrow')}</button></div><div class="table-wrap"><table><thead><tr><th>项目 / 客户</th><th>当前阶段</th><th>整体进度</th><th>负责人</th><th>交付日期</th></tr></thead><tbody>${active.slice(0,4).map(p=>`<tr data-action="view-project" data-id="${p.id}" style="cursor:pointer"><td><div class="project-cell"><span class="project-code">${esc(p.name.slice(0,1))}</span><div><span class="cell-main">${esc(p.name)}</span><span class="cell-sub">${esc(clientById(p.clientId)?.company)}</span></div></div></td><td>${statusBadge(projectDelayed(p)?'存在延期':currentStage(p).name)}</td><td><div class="progress-cell"><div class="progress-track"><i class="progress-fill ${projectDelayed(p)?'orange':''}" style="width:${projectProgress(p)}%"></i></div><span>${projectProgress(p)}%</span></div></td><td>${ownerHtml(p.manager)}</td><td><span class="cell-main">${dateShort(p.deadline)}</span><span class="cell-sub">${daysFromToday(p.deadline)>=0?`剩 ${daysFromToday(p.deadline)} 天`:'已到期'}</span></td></tr>`).join('')}</tbody></table></div></section>
    <section class="card"><div class="card-header"><div class="card-title"><h3>今日聚焦</h3><p>${getReminders().length} 个关键节点需要关注</p></div><button class="icon-btn" data-action="open-reminders">${icon('more')}</button></div><div class="focus-list">${focus.length?focus.map(r=>{const d=r.kind==='project'?(projectById(r.id)?.stages.find(s=>r.title.includes(s.name))?.plan):db.tasks.find(t=>t.id===r.id)?.due;return `<div class="focus-item ${r.level==='red'?'urgent':''}"><div class="focus-date"><strong>${d?d.slice(-2):'!'}</strong><small>${d?`${Number(d.slice(5,7))}月`:'提醒'}</small></div><div class="focus-info"><strong>${esc(r.title)}</strong><p>${esc(r.desc)}</p></div></div>`}).join(''):emptyState('今日无紧急事项','所有关键节点均在按计划推进')}</div><div class="focus-footer"><button class="secondary-btn" data-action="open-reminders">查看全部提醒 ${icon('arrow')}</button></div></section>
  </div>
  <div class="dashboard-grid equal">
    <section class="card"><div class="card-header"><div class="card-title"><h3>产品销售趋势</h3><p>近 6 个月销售额（万元）</p></div><div class="chart-legend"><span><i></i>本年度</span><span><i></i>去年同期</span></div></div><div class="card-body"><div class="sales-chart"><div class="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div class="bar-area">${salesValues.map((v,i)=>`<div class="bar-group"><div class="bars"><i class="bar prev" style="height:${prevValues[i]}%"></i><i class="bar" style="height:${v}%"></i></div><span class="bar-label">${monthLabels[i]}</span></div>`).join('')}</div></div></div></section>
    <section class="card"><div class="card-header"><div class="card-title"><h3>库存健康度</h3><p>按实时库存与安全库存监测</p></div><button class="card-link" data-nav="inventory">库存明细 ${icon('arrow')}</button></div><div class="inventory-mini-list">${scopedProducts.slice(0,4).map(p=>{const stock=stockOf(p.id);const low=stock<=p.minStock;return `<div class="inventory-mini"><div><strong>${esc(p.name)}</strong><small>${esc(p.code)}</small></div><div class="progress-cell"><div class="progress-track"><i class="progress-fill ${low?'orange':''}" style="width:${clamp(stock/(p.minStock*3)*100,4,100)}%"></i></div></div><div class="stock-number" style="color:${low?'var(--red)':'var(--ink)'}">${stock}<small> 件</small><small>${low?'需要补货':'库存充足'}</small></div></div>`}).join('')}</div></section>
  </div>
  <div class="dashboard-grid equal">
    <section class="card"><div class="card-header"><div class="card-title"><h3>回款与开票</h3><p>项目资金流与票据状态</p></div><button class="card-link" data-nav="clients">客户账款 ${icon('arrow')}</button></div><div class="card-body"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:18px"><div><span class="cell-sub">合同总额</span><strong style="font-size:18px">${money(contract,true)}</strong></div><div><span class="cell-sub">待回款</span><strong style="font-size:18px;color:var(--orange)">${money(contract-received,true)}</strong></div><div><span class="cell-sub">待开票</span><strong style="font-size:18px">${money(db.invoices.filter(i=>i.status==='待开票').reduce((s,i)=>s+i.amount,0),true)}</strong></div></div><div class="progress-track" style="height:8px"><i class="progress-fill" style="width:${paymentRate}%"></i></div><div class="stat-foot" style="justify-content:space-between;margin-top:9px"><span>整体回款率 ${Math.round(paymentRate)}%</span><span>${db.invoices.filter(i=>i.status==='已开票').length} 张已开票</span></div></div></section>
    <section class="card"><div class="card-header"><div class="card-title"><h3>客户授信使用</h3><p>${db.clients.filter(c=>c.credit).length} 家授信客户</p></div><button class="card-link" data-nav="clients">查看详情 ${icon('arrow')}</button></div><div class="card-body credit-body"><div class="donut"><svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="48"/><circle class="value" cx="60" cy="60" r="48" stroke-dasharray="${creditRate/100*301.6} 301.6"/></svg><div class="donut-text"><strong>${Math.round(creditRate)}%</strong><small>授信使用率</small></div></div><div class="credit-list"><div class="credit-row"><span>授信总额</span><strong>${money(totalCredit)}</strong></div><div class="credit-row"><span>已使用额度</span><strong>${money(usedCredit)}</strong></div><div class="credit-row"><span>剩余可用</span><strong style="color:var(--green)">${money(totalCredit-usedCredit)}</strong></div><div class="credit-row"><span>风险提示</span><strong style="color:var(--orange)">${db.clients.filter(c=>c.creditLimit&&c.creditUsed/c.creditLimit>=.6).length} 家需关注</strong></div></div></div></section>
  </div>`;
}

function renderClients() {
  const f = ui.filters.clients || {};
  const rows = db.clients.filter(c => (!f.search || `${c.name}${c.company}${c.phone}${c.needs}`.toLowerCase().includes(f.search.toLowerCase())) && (!f.status || (f.status==='授信客户'?c.credit:!c.credit)) && (!f.client || c.id===f.client));
  const invoiced = db.invoices.filter(i=>i.status==='已开票').reduce((s,i)=>s+i.amount,0);
  return `${pageHeading('CLIENT RELATIONSHIP','客户管理','沉淀客户需求、项目合作与账款信用的完整档案。',`<button class="secondary-btn" data-action="export" data-type="clients">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-client">${icon('plus')}新增客户</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>合作客户</span><i class="stat-icon">${icon('users')}</i></div><div class="stat-value">${db.clients.length}<small>家</small></div><div class="stat-foot">${db.clients.filter(c=>c.credit).length} 家授信客户</div></div><div class="stat-card"><div class="stat-top"><span>客户预算总额</span><i class="stat-icon blue">${icon('trend')}</i></div><div class="stat-value">${money(db.clients.reduce((s,c)=>s+c.budget,0),true)}</div><div class="stat-foot">覆盖 ${db.projects.length} 个开发项目</div></div><div class="stat-card"><div class="stat-top"><span>累计已开票</span><i class="stat-icon orange">${icon('receipt')}</i></div><div class="stat-value">${money(invoiced,true)}</div><div class="stat-foot">${db.invoices.filter(i=>i.status==='待开票').length} 笔待开票</div></div><div class="stat-card"><div class="stat-top"><span>剩余授信额度</span><i class="stat-icon red">${icon('credit')}</i></div><div class="stat-value">${money(db.clients.reduce((s,c)=>s+c.creditLimit-c.creditUsed,0),true)}</div><div class="stat-foot">额度使用实时可见</div></div></section>
  ${filterBar('clients','搜索客户姓名、单位、联系方式或需求…',selectFilter('clients','status',['授信客户','非授信客户'],f.status))}
  <section class="table-card"><div class="table-wrap"><table><thead><tr><th>客户 / 单位</th><th>联系方式</th><th>开发需求</th><th>费用预算</th><th>付款方式</th><th>授信 / 剩余额度</th><th>开票状态</th><th>关联项目</th><th>操作</th></tr></thead><tbody>${rows.map(c=>{const ps=db.projects.filter(p=>p.clientId===c.id);const pending=db.invoices.some(i=>i.clientId===c.id&&i.status==='待开票');return `<tr><td><span class="cell-main">${esc(c.company)}</span><span class="cell-sub">${esc(c.name)} · ${esc(c.contact)}</span></td><td>${esc(c.phone)}</td><td><span title="${esc(c.needs)}" style="display:block;max-width:190px;overflow:hidden;text-overflow:ellipsis">${esc(c.needs)}</span></td><td><span class="cell-main">${money(c.budget)}</span></td><td>${esc(c.payment)}</td><td>${c.credit?`<span class="cell-main">${money(c.creditLimit-c.creditUsed)}</span><span class="cell-sub">总额 ${money(c.creditLimit)}</span>`:'<span class="badge gray no-dot">未授信</span>'}</td><td>${statusBadge(pending?'待开票':'已开票')}</td><td><button class="card-link" data-action="view-client" data-id="${c.id}">${ps.length} 个项目 ${icon('chevron')}</button></td><td><div class="table-actions">${actionButton('view-client',c.id)}${actionButton('edit-client',c.id,'edit')}</div></td></tr>`}).join('')}</tbody></table></div>${!rows.length?emptyState():''}</section>`;
}

function renderProducts() {
  const f = ui.filters.products || {};
  const types = [...new Set(db.products.map(p=>p.type))];
  const rows = db.products.filter(p=>(!f.search||`${p.name}${p.code}${p.material}`.toLowerCase().includes(f.search.toLowerCase()))&&(!f.type||p.type===f.type));
  const stockValue = db.products.reduce((s,p)=>s+stockOf(p.id)*productCost(p),0);
  const avgMargin = db.products.reduce((s,p)=>s+productMargin(p),0)/db.products.length;
  return `${pageHeading('PRODUCT LIBRARY','产品信息管理','从成本测算到零售定价，让每一款产品的经营价值清晰可见。',`<button class="secondary-btn" data-action="export" data-type="products">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-product">${icon('plus')}新增产品</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>产品档案</span><i class="stat-icon">${icon('box')}</i></div><div class="stat-value">${db.products.length}<small>款</small></div><div class="stat-foot">${types.length} 个产品类型</div></div><div class="stat-card"><div class="stat-top"><span>库存成本价值</span><i class="stat-icon blue">${icon('wallet')}</i></div><div class="stat-value">${money(stockValue,true)}</div><div class="stat-foot">按实时库存 × 单件综合成本</div></div><div class="stat-card"><div class="stat-top"><span>平均零售毛利率</span><i class="stat-icon orange">${icon('trend')}</i></div><div class="stat-value">${avgMargin.toFixed(1)}<small>%</small></div><div class="stat-foot">已计入设计与开模摊销</div></div><div class="stat-card"><div class="stat-top"><span>累计出入库</span><i class="stat-icon red">${icon('layers')}</i></div><div class="stat-value">${db.movements.length}<small>笔</small></div><div class="stat-foot">完整流水可追溯</div></div></section>
  ${filterBar('products','搜索产品名称、编号或材质…',selectFilter('products','type',types,f.type))}
  <section class="table-card"><div class="table-wrap"><table><thead><tr><th>产品编号 / 名称</th><th>类型 / 材质</th><th>计划数量</th><th>成本构成</th><th>单件综合成本</th><th>零售价 / 毛利率</th><th>进货 / 出货</th><th>实时库存</th><th>操作</th></tr></thead><tbody>${rows.map(p=>{const cost=productCost(p),margin=productMargin(p),stock=stockOf(p.id);return `<tr><td><span class="cell-sub" style="margin:0 0 4px;color:var(--green)">${esc(p.code)}</span><span class="cell-main">${esc(p.name)}</span></td><td><span class="cell-main" style="font-weight:500">${esc(p.type)}</span><span class="cell-sub">${esc(p.material)}</span></td><td>${Number(p.quantity).toLocaleString()} 件</td><td><span title="设计费 / 打样费 / 开模费 / 采购单价">${money(p.designFee,true)} / ${money(p.sampleFee,true)} / ${money(p.moldFee,true)} / ${money(p.unitCost)}</span></td><td><span class="cell-main">${money(cost)}</span><span class="cell-sub">总投入 ${money(cost*p.quantity,true)}</span></td><td><span class="cell-main">${money(p.retail)}</span><span class="cell-sub" style="color:var(--green)">毛利 ${margin.toFixed(1)}%</span></td><td><span style="color:var(--green)">+${movementTotal(p.id,'in')}</span> / <span style="color:var(--orange)">-${movementTotal(p.id,'out')}</span></td><td><span class="cell-main" style="color:${stock<=p.minStock?'var(--red)':'var(--ink)'}">${stock} 件</span><span class="cell-sub">安全库存 ${p.minStock}</span></td><td><div class="table-actions">${actionButton('edit-product',p.id,'edit')}${canEdit()?`<button data-action="add-movement" data-id="${p.id}" title="出入库">${icon('inbound')}</button>`:''}</div></td></tr>`}).join('')}</tbody></table></div>${!rows.length?emptyState():''}</section>`;
}

function renderProjects() {
  const f = ui.filters.projects || {};
  const rows = db.projects.filter(p=>(!f.search||`${p.name}${p.code}${clientById(p.clientId)?.company}`.toLowerCase().includes(f.search.toLowerCase()))&&(!f.status||(f.status==='存在延期'?projectDelayed(p):p.status===f.status))&&(!f.manager||p.manager===f.manager)&&(!f.client||p.clientId===f.client));
  return `${pageHeading('DEVELOPMENT PIPELINE','开发进度管理','从设计到交付，七个关键阶段清晰可见，风险节点提前介入。',`<button class="secondary-btn" data-action="export" data-type="projects">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-project">${icon('plus')}新建项目</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>全部项目</span><i class="stat-icon">${icon('route')}</i></div><div class="stat-value">${db.projects.length}<small>个</small></div><div class="stat-foot">${db.projects.filter(p=>p.status==='已完成').length} 个已完成交付</div></div><div class="stat-card"><div class="stat-top"><span>按计划推进</span><i class="stat-icon blue">${icon('checkCircle')}</i></div><div class="stat-value">${db.projects.filter(p=>p.status!=='已完成'&&!projectDelayed(p)).length}<small>个</small></div><div class="stat-foot">关键节点运行正常</div></div><div class="stat-card"><div class="stat-top"><span>存在延期</span><i class="stat-icon red">${icon('warning')}</i></div><div class="stat-value">${db.projects.filter(projectDelayed).length}<small>个</small></div><div class="stat-foot">请优先协调相关资源</div></div><div class="stat-card"><div class="stat-top"><span>30 天内交付</span><i class="stat-icon orange">${icon('calendar')}</i></div><div class="stat-value">${db.projects.filter(p=>p.status!=='已完成'&&daysFromToday(p.deadline)<=30).length}<small>个</small></div><div class="stat-foot">做好生产与物流衔接</div></div></section>
  ${filterBar('projects','搜索项目名称、编号或客户…',selectFilter('projects','status',['进行中','存在延期','已完成'],f.status)+selectFilter('projects','client',db.clients.map(c=>[c.id,c.company]),f.client)+selectFilter('projects','manager',staffOwnerOptions(),f.manager))}
  <section class="project-grid">${rows.map(p=>`<article class="project-card" data-action="view-project" data-id="${p.id}"><div class="project-card-top"><span class="project-card-code">${esc(p.code)}</span>${statusBadge(projectStatus(p))}</div><h3>${esc(p.name)}</h3><span class="project-client">${icon('building')}${esc(clientById(p.clientId)?.company)}</span><div class="project-stage-preview">${p.stages.map(s=>{const delayed=s.status!=='已完成'&&daysFromToday(s.plan)<0;const cls=s.status==='已完成'?'done':delayed?'delay':s.status==='进行中'?'current':'';return `<div class="stage-dot ${cls}" title="${esc(s.name)} · 计划 ${s.plan}"><i></i><span>${esc(s.name.replace('确认','').replace('优化','').replace('最终',''))}</span></div>`}).join('')}</div><div class="project-progress-line"><span>当前：${esc(currentStage(p).name)}</span><strong>${projectProgress(p)}%</strong></div><div class="progress-track"><i class="progress-fill ${projectDelayed(p)?'orange':''}" style="width:${projectProgress(p)}%"></i></div><div class="project-card-bottom"><span>${ownerHtml(p.manager)}</span><span>${icon('calendar')}${dateShort(p.deadline)} 交付</span></div></article>`).join('')}</section>${!rows.length?emptyState():''}`;
}

function renderTasks() {
  const f = ui.filters.tasks || {};
  const me = currentStaffName();
  let rows = db.tasks.filter(t=>(!f.search||`${t.title}${t.owner}${projectById(t.projectId)?.name}`.toLowerCase().includes(f.search.toLowerCase()))&&(!f.role||t.role===f.role)&&(!f.status||t.status===f.status)&&(!f.manager||t.owner===f.manager));
  if(ui.taskView==='personal') rows=rows.filter(t=>t.owner===me);
  const completed=db.tasks.filter(t=>t.status==='已完成').length;
  const columns=['待开始','进行中','已完成'];
  return `${pageHeading('TEAM COLLABORATION','员工工作管理','任务与项目自动关联，个人节奏和团队负载同样清楚。',`<div class="segment-control"><button data-action="task-view" data-view="team" class="${ui.taskView==='team'?'active':''}">团队视图</button><button data-action="task-view" data-view="personal" class="${ui.taskView==='personal'?'active':''}">我的工作</button></div>${canEdit()?`<button class="primary-btn" data-action="add-task">${icon('plus')}分配任务</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>${ui.taskView==='personal'?`${esc(me)}的任务`:'团队任务'}</span><i class="stat-icon">${icon('check')}</i></div><div class="stat-value">${ui.taskView==='personal'?db.tasks.filter(t=>t.owner===me).length:db.tasks.length}<small>项</small></div><div class="stat-foot">完成率 ${Math.round(completed/db.tasks.length*100)}%</div></div><div class="stat-card"><div class="stat-top"><span>正在推进</span><i class="stat-icon blue">${icon('clock')}</i></div><div class="stat-value">${db.tasks.filter(t=>t.status==='进行中').length}<small>项</small></div><div class="stat-foot">平均进度 ${Math.round(db.tasks.filter(t=>t.status==='进行中').reduce((s,t)=>s+t.progress,0)/Math.max(1,db.tasks.filter(t=>t.status==='进行中').length))}%</div></div><div class="stat-card"><div class="stat-top"><span>临期 / 已逾期</span><i class="stat-icon red">${icon('warning')}</i></div><div class="stat-value">${db.tasks.filter(t=>t.status!=='已完成'&&daysFromToday(t.due)<=1).length}<small>项</small></div><div class="stat-foot">今日请优先处理</div></div><div class="stat-card"><div class="stat-top"><span>参与成员</span><i class="stat-icon orange">${icon('users')}</i></div><div class="stat-value">${new Set(db.tasks.map(t=>t.owner)).size}<small>人</small></div><div class="stat-foot">覆盖 ${new Set(db.tasks.map(t=>t.role)).size} 类岗位</div></div></section>
  ${filterBar('tasks','搜索工作内容、负责人或关联项目…',selectFilter('tasks','role',roleOptions,f.role)+selectFilter('tasks','status',columns,f.status)+selectFilter('tasks','manager',staffOwnerOptions(),f.manager))}
  <div class="kanban">${columns.map(col=>{const items=rows.filter(t=>t.status===col);return `<section class="kanban-column ${col==='进行中'?'doing':col==='已完成'?'done':''}"><div class="kanban-header"><strong>${col}</strong><span>${items.length}</span></div>${items.map(t=>{const overdue=t.status!=='已完成'&&daysFromToday(t.due)<0;return `<article class="task-card" data-action="edit-task" data-id="${t.id}"><div class="task-card-top"><span class="role-tag">${esc(t.role)}</span><span class="task-priority">${t.priority==='普通'?'':esc(t.priority)+'优先'}</span></div><h4>${esc(t.title)}</h4><div class="task-project">${icon('route')}${esc(projectById(t.projectId)?.name||'未关联项目')}</div><div class="progress-cell"><div class="progress-track"><i class="progress-fill ${overdue?'orange':''}" style="width:${t.progress}%"></i></div><span>${t.progress}%</span></div><div class="task-card-bottom">${ownerHtml(t.owner)}<span class="task-due ${overdue?'overdue':''}">${icon('calendar')}${overdue?'已逾期':daysFromToday(t.due)===0?'今天截止':dateShort(t.due)}</span></div></article>`}).join('')||'<div class="empty-state" style="padding:30px 10px"><p>暂无任务</p></div>'}</section>`}).join('')}</div>`;
}

function renderInventory() {
  const f=ui.filters.inventory||{};
  const stockRows=db.products.filter(p=>(!f.search||`${p.name}${p.code}${p.type}`.toLowerCase().includes(f.search.toLowerCase()))&&(!f.type||p.type===f.type)&&(!f.status||(f.status==='低库存'?stockOf(p.id)<=p.minStock:stockOf(p.id)>p.minStock)));
  const movementRows=db.movements.filter(m=>{const p=productById(m.productId);return (!f.search||`${p?.name}${p?.code}${m.operator}${m.note}`.toLowerCase().includes(f.search.toLowerCase()))&&(!f.status||m.type===f.status)}).sort((a,b)=>b.date.localeCompare(a.date));
  const inQty=db.movements.filter(m=>m.type==='in').reduce((s,m)=>s+Number(m.quantity),0),outQty=db.movements.filter(m=>m.type==='out').reduce((s,m)=>s+Number(m.quantity),0);
  return `${pageHeading('INVENTORY CONTROL','库存管理','库存随流水自动更新，每一次入库与出库都有据可查。',`<button class="secondary-btn" data-action="export" data-type="movements">${icon('download')}导出流水</button>${canEdit()?`<button class="secondary-btn" data-action="add-movement" data-type="out">${icon('outbound')}出库登记</button><button class="primary-btn" data-action="add-movement" data-type="in">${icon('inbound')}入库登记</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>实时库存总量</span><i class="stat-icon">${icon('layers')}</i></div><div class="stat-value">${db.products.reduce((s,p)=>s+stockOf(p.id),0).toLocaleString()}<small>件</small></div><div class="stat-foot">${db.products.length} 款在售产品</div></div><div class="stat-card"><div class="stat-top"><span>累计入库</span><i class="stat-icon blue">${icon('inbound')}</i></div><div class="stat-value">+${inQty.toLocaleString()}<small>件</small></div><div class="stat-foot">${db.movements.filter(m=>m.type==='in').length} 笔入库流水</div></div><div class="stat-card"><div class="stat-top"><span>累计出库</span><i class="stat-icon orange">${icon('outbound')}</i></div><div class="stat-value">-${outQty.toLocaleString()}<small>件</small></div><div class="stat-foot">${db.movements.filter(m=>m.type==='out').length} 笔出库流水</div></div><div class="stat-card"><div class="stat-top"><span>低库存预警</span><i class="stat-icon red">${icon('warning')}</i></div><div class="stat-value">${db.products.filter(p=>stockOf(p.id)<=p.minStock).length}<small>款</small></div><div class="stat-foot">低于产品安全库存线</div></div></section>
  ${filterBar('inventory',ui.inventoryTab==='stock'?'搜索产品编号、名称或类型…':'搜索产品、经办人或备注…',ui.inventoryTab==='stock'?selectFilter('inventory','status',['充足','低库存'],f.status):selectFilter('inventory','status',[['in','入库'],['out','出库']],f.status))}
  <div class="inventory-tabs"><button data-action="inventory-tab" data-tab="stock" class="${ui.inventoryTab==='stock'?'active':''}">库存总览</button><button data-action="inventory-tab" data-tab="movements" class="${ui.inventoryTab==='movements'?'active':''}">出入库流水（${db.movements.length}）</button></div>
  <section class="table-card" style="border-radius:0 0 13px 13px">${ui.inventoryTab==='stock'?`<div class="table-wrap"><table><thead><tr><th>产品编号 / 名称</th><th>类型</th><th>零售价</th><th>综合成本价</th><th>折扣率</th><th>实时库存</th><th>安全库存</th><th>库存状态</th><th>快捷操作</th></tr></thead><tbody>${stockRows.map(p=>{const stock=stockOf(p.id),low=stock<=p.minStock;return `<tr><td><span class="cell-sub" style="margin:0 0 4px;color:var(--green)">${esc(p.code)}</span><span class="cell-main">${esc(p.name)}</span></td><td>${esc(p.type)}</td><td>${money(p.retail)}</td><td>${money(productCost(p))}</td><td>${Math.round(p.discount*100)}%</td><td><div class="stock-hero ${low?'low':''}"><strong>${stock}</strong><div class="stock-meter"><i style="width:${clamp(stock/(p.minStock*3)*100,3,100)}%"></i></div></div></td><td>${p.minStock} 件</td><td>${statusBadge(low?'低库存':'充足')}</td><td><div class="table-actions">${canEdit()?`<button data-action="add-movement" data-id="${p.id}" data-type="in" title="入库">${icon('inbound')}</button><button data-action="add-movement" data-id="${p.id}" data-type="out" title="出库">${icon('outbound')}</button>`:'<span class="cell-sub" style="margin:0">只读</span>'}</div></td></tr>`}).join('')}</tbody></table></div>${!stockRows.length?emptyState():''}`:`<div class="table-wrap"><table><thead><tr><th>流水类型</th><th>产品编号 / 名称</th><th>数量</th><th>发生时间</th><th>经办人</th><th>关联项目</th><th>备注</th><th>流水号</th></tr></thead><tbody>${movementRows.map(m=>{const p=productById(m.productId);return `<tr><td><span class="movement-type ${m.type}">${icon(m.type==='in'?'inbound':'outbound')}${m.type==='in'?'入库':'出库'}</span></td><td><span class="cell-main">${esc(p?.name)}</span><span class="cell-sub">${esc(p?.code)}</span></td><td><span class="movement-qty">${m.type==='in'?'+':'-'}${m.quantity}</span></td><td>${esc(m.date)}</td><td>${ownerHtml(m.operator)}</td><td>${esc(projectById(m.projectId)?.name||'—')}</td><td>${esc(m.note||'—')}</td><td><span class="cell-sub" style="margin:0">${esc(m.id.toUpperCase())}</span></td></tr>`}).join('')}</tbody></table></div>${!movementRows.length?emptyState():''}`}</section>`;
}

function renderStaff() {
  const f = ui.filters.staff || {};
  const rows = db.staff.filter(s => {
    const text = `${s.name}${s.role}${s.phone || ''}${s.note || ''}`.toLowerCase();
    if (f.search && !text.includes(f.search.toLowerCase())) return false;
    if (f.role && s.role !== f.role) return false;
    if (f.status === '在职' && s.status === '停用') return false;
    if (f.status === '停用' && s.status !== '停用') return false;
    return true;
  });
  const active = db.staff.filter(s => s.status !== '停用');
  const pendingTasks = db.tasks.filter(t => t.status !== '已完成');
  const overdue = pendingTasks.filter(t => daysFromToday(t.due) < 0).length;
  const avgLoad = active.length ? (pendingTasks.length / active.length).toFixed(1) : '0';
  const cards = rows.map(s => {
    const w = staffWorkload(s.name);
    const off = s.status === '停用';
    const member = memberByStaff(s.id);
    // 登录账号只由企业管理员维护，店长/员工看不到账号区块
    const accountBlock = !canManageAccounts() ? '' : member
      ? `<div class="staff-account ${member.status === 'disabled' ? 'off' : ''}">
          <span class="account-dot"></span>
          <div><strong>${esc(member.username)}</strong><small>${esc(memberRoleLabel(member.role))} · ${member.status === 'disabled' ? '已停用' : '可登录'}</small></div>
          ${canManageAccounts() ? `<div class="staff-account-actions">
            <button class="ghost-btn" data-action="reset-member" data-id="${member.id}">重置密码</button>
            <button class="ghost-btn" data-action="toggle-member" data-id="${member.id}">${member.status === 'disabled' ? '启用' : '停用'}</button>
            <button class="ghost-btn danger" data-action="remove-member" data-id="${member.id}">删除账号</button>
          </div>` : ''}
        </div>`
      : `<div class="staff-account empty">
          <span class="account-dot"></span>
          <div><strong>未开通登录账号</strong><small>${canManageAccounts() ? '开通后可使用「员工登录」入口' : '请联系企业管理员开通'}</small></div>
          ${canManageAccounts() ? `<button class="ghost-btn" data-action="add-member" data-id="${s.id}">${icon('key')}开通账号</button>` : ''}
        </div>`;
    return `<article class="staff-card ${off ? 'inactive' : ''}">
      <div class="staff-card-top">
        <span class="staff-avatar">${esc(s.name.slice(0, 1))}</span>
        <div class="staff-identity"><h3>${esc(s.name)}</h3><span class="staff-role">${esc(s.role || '未填岗位')}</span></div>
        ${statusBadge(off ? '停用' : '在职')}
      </div>
      <p class="staff-contact">${icon('phone')}${esc(s.phone || '未填联系方式')}</p>
      ${s.note ? `<p class="staff-note">${esc(s.note)}</p>` : ''}
      <div class="staff-metrics">
        <div><strong>${w.tasks.length}</strong><span>待办任务</span></div>
        <div class="${w.overdue ? 'danger' : ''}"><strong>${w.overdue}</strong><span>已逾期</span></div>
        <div><strong>${w.stages.length}</strong><span>项目节点</span></div>
        <div><strong>${w.managed.length}</strong><span>在管项目</span></div>
      </div>
      ${accountBlock}
      <div class="staff-actions">
        ${canEdit() ? `<button class="secondary-btn small" data-action="handover-staff" data-id="${s.id}">${icon('shuffle')}交接工作</button>
        <button class="secondary-btn small" data-action="edit-staff" data-id="${s.id}">${icon('edit')}编辑</button>
        <button class="ghost-btn" data-action="toggle-staff" data-id="${s.id}">${off ? '恢复在职' : '停用'}</button>
        <button class="ghost-btn danger" data-action="remove-staff" data-id="${s.id}">删除</button>` : `<span class="form-hint">当前为只读账号，无法修改员工档案</span>`}
      </div>
    </article>`;
  }).join('');
  const logs = db.handovers.slice(0, 6).map(h => `<div class="handover-row"><span class="handover-flow">${esc(h.from)} <i>→</i> ${esc(h.to)}</span><span class="handover-detail">${h.tasks || 0} 项任务 · ${h.stages || 0} 个项目节点${h.removed ? ' · 已同步删除原员工' : ''}</span><span class="handover-date">${esc(h.date)}</span></div>`).join('');
  const accountCount = (ui.members || []).filter(m => m.role !== 'admin').length;
  return `${pageHeading('TEAM ROSTER','员工管理','维护员工档案，任务与项目节点在这里分配，也能一键交接给同事。',`${canEdit()?`<button class="secondary-btn" data-action="export" data-type="staff">${icon('download')}导出员工</button><button class="primary-btn" data-action="add-staff">${icon('plus')}新增员工</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>在职员工</span><i class="stat-icon">${icon('users')}</i></div><div class="stat-value">${active.length}<small>人</small></div><div class="stat-foot">共 ${db.staff.length} 份员工档案</div></div><div class="stat-card"><div class="stat-top"><span>待办任务</span><i class="stat-icon blue">${icon('check')}</i></div><div class="stat-value">${pendingTasks.length}<small>项</small></div><div class="stat-foot">人均 ${avgLoad} 项</div></div><div class="stat-card"><div class="stat-top"><span>逾期任务</span><i class="stat-icon red">${icon('warning')}</i></div><div class="stat-value">${overdue}<small>项</small></div><div class="stat-foot">建议优先交接或调整排期</div></div><div class="stat-card"><div class="stat-top"><span>已开通登录账号</span><i class="stat-icon orange">${icon('key')}</i></div><div class="stat-value">${accountCount}<small>个</small></div><div class="stat-foot">${(ui.members||[]).filter(m=>m.role==='manager').length} 位店长 · ${(ui.members||[]).filter(m=>m.role==='staff').length} 位员工</div></div></section>
  ${filterBar('staff','搜索姓名、岗位或联系方式…',selectFilter('staff','role',[...new Set(db.staff.map(s => s.role).filter(Boolean))],f.role)+selectFilter('staff','status',['在职','停用'],f.status))}
  <section class="staff-grid">${cards || emptyState('暂无员工档案','点右上角「新增员工」建立第一位同事')}</section>
  <section class="card"><div class="card-header"><div class="card-title"><h3>交接记录</h3><p>最近 6 条工作移交记录，便于追溯</p></div></div><div class="card-body">${logs || '<p class="form-hint">还没有交接记录。员工离职或换岗时，用「交接工作」把任务与节点转给同事。</p>'}</div></section>`;
}

/* ---------------- 供应商管理 ---------------- */

const supplierCooperation = ['合作中', '待考察', '已暂停'];
const ratingStars = n => `<span class="rating">${icon('star')}<b>${Number(n || 0).toFixed(1)}</b></span>`;

function renderSuppliers() {
  const f = ui.filters.suppliers || {};
  const rows = db.suppliers.filter(s => {
    const text = `${s.name}${s.category}${s.contact}${s.phone}${s.email}${s.address}${s.note}`.toLowerCase();
    if (f.search && !text.includes(f.search.toLowerCase())) return false;
    if (f.status && s.cooperation !== f.status) return false;
    return true;
  });
  const active = db.suppliers.filter(s => s.cooperation === '合作中');
  const pending = db.suppliers.filter(s => s.cooperation === '待考察');
  const avgRating = db.suppliers.length ? (db.suppliers.reduce((sum,s)=>sum+Number(s.rating||0),0)/db.suppliers.length).toFixed(1) : '0';
  const cats = [...new Set(db.suppliers.map(s => s.category).filter(Boolean))];
  return `${pageHeading('SUPPLIER NETWORK','供应商管理','沉淀供应商档案与合作评级，为采购询价与定标提供比价基础。',`<button class="secondary-btn" data-action="export" data-type="suppliers">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-supplier">${icon('plus')}新增供应商</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>供应商档案</span><i class="stat-icon">${icon('truck')}</i></div><div class="stat-value">${db.suppliers.length}<small>家</small></div><div class="stat-foot">${cats.length} 个主营品类</div></div><div class="stat-card"><div class="stat-top"><span>合作中</span><i class="stat-icon blue">${icon('checkCircle')}</i></div><div class="stat-value">${active.length}<small>家</small></div><div class="stat-foot">稳定供货伙伴</div></div><div class="stat-card"><div class="stat-top"><span>待考察</span><i class="stat-icon orange">${icon('clock')}</i></div><div class="stat-value">${pending.length}<small>家</small></div><div class="stat-foot">建议先小单试做</div></div><div class="stat-card"><div class="stat-top"><span>平均评分</span><i class="stat-icon red">${icon('star')}</i></div><div class="stat-value">${avgRating}<small>分</small></div><div class="stat-foot">满分 5 分</div></div></section>
  ${filterBar('suppliers','搜索供应商、主营品类或联系人…',selectFilter('suppliers','status',supplierCooperation,f.status))}
  <section class="table-card"><div class="table-wrap"><table><thead><tr><th>供应商 / 主营品类</th><th>联系人 / 联系方式</th><th>邮箱</th><th>地址</th><th>合作评分</th><th>合作状态</th><th>操作</th></tr></thead><tbody>${rows.map(s=>`<tr><td><span class="cell-main">${esc(s.name)}</span><span class="cell-sub">${esc(s.category||'未填品类')}</span></td><td><span class="cell-main" style="font-weight:500">${esc(s.contact||'—')}</span><span class="cell-sub">${esc(s.phone||'')}</span></td><td>${esc(s.email||'—')}</td><td><span title="${esc(s.address||'')}" style="display:block;max-width:170px;overflow:hidden;text-overflow:ellipsis">${esc(s.address||'—')}</span></td><td>${ratingStars(s.rating)}</td><td>${statusBadge(s.cooperation||'待考察')}</td><td><div class="table-actions">${actionButton('edit-supplier',s.id,'edit')}${canEdit()?`<button data-action="remove-supplier" data-id="${s.id}" title="删除">${icon('trash')}</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>${!rows.length?emptyState('暂无供应商档案','点右上角「新增供应商」建立第一家供应商'):''}</section>`;
}

/* ---------------- 采购询价（1688 演示） ---------------- */

function quoteRow(q, quote) {
  const chosen = q.chosenQuoteId === quote.id;
  return `<tr class="${chosen ? 'quote-chosen' : ''}">
    <td><span class="cell-main">${esc(quote.supplierName)}</span><span class="cell-sub">${esc(quote.source||'')}</span></td>
    <td><span class="cell-main" style="color:${chosen?'var(--green)':'var(--ink)'}">${money(quote.price)}</span></td>
    <td>${Number(quote.moq).toLocaleString()} 件</td>
    <td>${quote.delivery} 天</td>
    <td>${ratingStars(quote.rating)}</td>
    <td><span class="cell-sub" style="margin:0;max-width:150px;overflow:hidden;text-overflow:ellipsis" title="${esc(quote.note||'')}">${esc(quote.note||'—')}</span></td>
    <td>${chosen ? `<span class="badge green">已定标</span>` : (q.status!=='已定标'&&canEdit() ? `<button class="ghost-btn" data-action="choose-quote" data-id="${q.id}" data-quote="${quote.id}">定标</button>` : '')}</td>
  </tr>`;
}

function renderInquiries() {
  const f = ui.filters.inquiries || {};
  const rows = db.inquiries.filter(q => {
    const text = `${q.title}${q.productName}${q.spec}`.toLowerCase();
    if (f.search && !text.includes(f.search.toLowerCase())) return false;
    if (f.status && q.status !== f.status) return false;
    return true;
  }).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  const stats = ['询价中','已比价','已定标','已关闭'];
  return `${pageHeading('PROCUREMENT INQUIRY','采购询价','向阿里巴巴 1688 发起询价，多家供应商比价后一键定标（当前为演示模式）。',`<button class="secondary-btn" data-action="export" data-type="inquiries">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-inquiry">${icon('plus')}发起询价</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>询价单</span><i class="stat-icon">${icon('cart')}</i></div><div class="stat-value">${db.inquiries.length}<small>张</small></div><div class="stat-foot">累计采购询价</div></div><div class="stat-card"><div class="stat-top"><span>询价中</span><i class="stat-icon blue">${icon('clock')}</i></div><div class="stat-value">${db.inquiries.filter(q=>q.status==='询价中').length}<small>张</small></div><div class="stat-foot">待发起 1688 询价</div></div><div class="stat-card"><div class="stat-top"><span>已比价</span><i class="stat-icon orange">${icon('layers')}</i></div><div class="stat-value">${db.inquiries.filter(q=>q.status==='已比价').length}<small>张</small></div><div class="stat-foot">报价待定标</div></div><div class="stat-card"><div class="stat-top"><span>已定标</span><i class="stat-icon red">${icon('checkCircle')}</i></div><div class="stat-value">${db.inquiries.filter(q=>q.status==='已定标').length}<small>张</small></div><div class="stat-foot">锁定最优供应商</div></div></section>
  ${filterBar('inquiries','搜索询价产品、规格或编号…',selectFilter('inquiries','status',stats,f.status))}
  <section class="inquiry-list">${rows.map(q=>{
    const best = q.quotes.length ? [...q.quotes].sort((a,b)=>a.price-b.price)[0] : null;
    return `<article class="inquiry-card">
      <div class="inquiry-head">
        <div class="inquiry-title"><span class="inquiry-icon">${icon('cart')}</span><div><h3>${esc(q.title||q.productName)}</h3><p>${esc(q.productName)}${q.spec?` · ${esc(q.spec)}`:''} · 数量 ${Number(q.quantity||0).toLocaleString()} 件${q.targetPrice?` · 目标价 ${money(q.targetPrice)}`:''}</p></div></div>
        <div class="inquiry-right">${statusBadge(q.status)}<span class="cell-sub" style="margin:0">截止 ${esc(q.deadline||'—')}</span></div>
      </div>
      ${q.quotes.length?`<div class="table-wrap quote-table"><table><thead><tr><th>供应商</th><th>报价</th><th>起订量</th><th>交期</th><th>评分</th><th>备注</th><th>操作</th></tr></thead><tbody>${q.quotes.map(quote=>quoteRow(q,quote)).join('')}</tbody></table></div>`:(q.status==='询价中'?'<div class="inquiry-empty">尚未发起询价，点击下方「1688 询价」获取多家供应商报价。</div>':'<div class="inquiry-empty">暂无报价记录。</div>')}
      ${best && q.status!=='已定标' ? `<div class="inquiry-hint">${icon('trend')}当前最低报价：${esc(best.supplierName)} · ${money(best.price)}（建议定标）</div>`:''}
      <div class="inquiry-actions">
        ${canEdit()?`<button class="secondary-btn small" data-action="run-inquiry" data-id="${q.id}" ${q.quotes.length?'':'style="font-weight:700"'}>${icon('wand')}${q.quotes.length?'重新 1688 询价':'1688 询价'}</button><button class="secondary-btn small" data-action="edit-inquiry" data-id="${q.id}">${icon('edit')}编辑</button><button class="ghost-btn danger" data-action="remove-inquiry" data-id="${q.id}">删除</button>`:`<span class="form-hint">只读账号</span>`}
      </div>
    </article>`;
  }).join('')}</section>${!rows.length?emptyState('暂无询价单','点右上角「发起询价」创建第一张询价单'):''}`;
}

/* ---------------- 策划提案 / 产品设计（AI 专家生成） ---------------- */

const renderContent = text => String(text || '').split('\n').map(line => {
  const t = line.trim();
  if (!t) return '';
  if (t.startsWith('## ')) return `<h4 class="content-h4">${esc(t.slice(3))}</h4>`;
  return `<p class="content-p">${esc(t)}</p>`;
}).join('');

function proposalCard(p) {
  return `<article class="creative-card" data-action="view-proposal" data-id="${p.id}">
    <div class="creative-card-top"><span class="creative-tag">${icon('bulb')}策划提案</span>${statusBadge(p.status||'草稿')}</div>
    <h3>${esc(p.title||p.idea||'未命名提案')}</h3>
    <p class="creative-idea">${esc(p.idea||'')}</p>
    <div class="creative-meta">${p.culture?`<span>${icon('spark')}${esc(p.culture)}</span>`:''}${p.audience?`<span>${icon('users')}${esc(p.audience)}</span>`:''}${p.priceBand?`<span>${icon('tag')}${esc(p.priceBand)}</span>`:''}</div>
    <div class="creative-foot"><span class="cell-sub">${esc(p.createdAt||'')}</span><span class="cell-sub">${p.content?'已含 AI 生成内容':'尚未生成'}</span></div>
  </article>`;
}

function renderProposals() {
  const f = ui.filters.proposals || {};
  const rows = db.proposals.filter(p => {
    const text = `${p.title}${p.idea}${p.culture}${p.audience}`.toLowerCase();
    if (f.search && !text.includes(f.search.toLowerCase())) return false;
    if (f.status && p.status !== f.status) return false;
    return true;
  }).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  return `${pageHeading('CREATIVE PROPOSAL','策划提案','输入创意灵感，AI 专家生成结构化策划提案，为产品立项提供完整依据。',`<button class="secondary-btn" data-action="export" data-type="proposals">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-proposal">${icon('plus')}新建提案</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>策划提案</span><i class="stat-icon">${icon('bulb')}</i></div><div class="stat-value">${db.proposals.length}<small>份</small></div><div class="stat-foot">产品立项策划</div></div><div class="stat-card"><div class="stat-top"><span>草稿</span><i class="stat-icon blue">${icon('file')}</i></div><div class="stat-value">${db.proposals.filter(p=>p.status==='草稿').length}<small>份</small></div><div class="stat-foot">待完善创意信息</div></div><div class="stat-card"><div class="stat-top"><span>已生成</span><i class="stat-icon orange">${icon('wand')}</i></div><div class="stat-value">${db.proposals.filter(p=>p.status==='已生成').length}<small>份</small></div><div class="stat-foot">含 AI 生成内容</div></div><div class="stat-card"><div class="stat-top"><span>已采纳</span><i class="stat-icon red">${icon('checkCircle')}</i></div><div class="stat-value">${db.proposals.filter(p=>p.status==='已采纳').length}<small>份</small></div><div class="stat-foot">进入立项开发</div></div></section>
  ${filterBar('proposals','搜索提案标题、创意或文化元素…',selectFilter('proposals','status',['草稿','已生成','已采纳'],f.status))}
  <section class="creative-grid">${rows.map(proposalCard).join('')}</section>${!rows.length?emptyState('暂无策划提案','点右上角「新建提案」，输入创意信息后由 AI 专家生成'):''}`;
}

function designCard(d) {
  return `<article class="creative-card" data-action="view-design" data-id="${d.id}">
    <div class="creative-card-top"><span class="creative-tag design">${icon('palette')}设计方案</span>${statusBadge(d.status||'草稿')}</div>
    <h3>${esc(d.title||d.theme||'未命名设计')}</h3>
    <p class="creative-idea">${esc(d.theme||'')}</p>
    <div class="creative-meta">${d.type?`<span>${icon('box')}${esc(d.type)}</span>`:''}${d.style?`<span>${icon('palette')}${esc(d.style)}</span>`:''}${d.color?`<span>${icon('spark')}${esc(d.color)}</span>`:''}</div>
    <div class="creative-foot"><span class="cell-sub">${esc(d.createdAt||'')}</span><span class="cell-sub">${d.proposalId?`关联提案：${esc(proposalById(d.proposalId)?.title||'')}`:'未关联提案'}</span></div>
  </article>`;
}

function renderDesigns() {
  const f = ui.filters.designs || {};
  const rows = db.designs.filter(d => {
    const text = `${d.title}${d.theme}${d.type}${d.style}`.toLowerCase();
    if (f.search && !text.includes(f.search.toLowerCase())) return false;
    if (f.status && d.status !== f.status) return false;
    return true;
  }).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  return `${pageHeading('PRODUCT DESIGN','产品设计','从策划提案到落地设计，AI 专家生成设计方案与工艺要点。',`<button class="secondary-btn" data-action="export" data-type="designs">${icon('download')}导出</button>${canEdit()?`<button class="primary-btn" data-action="add-design">${icon('plus')}新建设计</button>`:readOnlyChip()}`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>设计方案</span><i class="stat-icon">${icon('palette')}</i></div><div class="stat-value">${db.designs.length}<small>份</small></div><div class="stat-foot">产品视觉方案</div></div><div class="stat-card"><div class="stat-top"><span>草稿</span><i class="stat-icon blue">${icon('file')}</i></div><div class="stat-value">${db.designs.filter(d=>d.status==='草稿').length}<small>份</small></div><div class="stat-foot">待补充设计方向</div></div><div class="stat-card"><div class="stat-top"><span>已生成</span><i class="stat-icon orange">${icon('wand')}</i></div><div class="stat-value">${db.designs.filter(d=>d.status==='已生成').length}<small>份</small></div><div class="stat-foot">含 AI 生成方案</div></div><div class="stat-card"><div class="stat-top"><span>已采纳</span><i class="stat-icon red">${icon('checkCircle')}</i></div><div class="stat-value">${db.designs.filter(d=>d.status==='已采纳').length}<small>份</small></div><div class="stat-foot">进入打样阶段</div></div></section>
  ${filterBar('designs','搜索设计主题、类型或风格…',selectFilter('designs','status',['草稿','已生成','已采纳'],f.status))}
  <section class="creative-grid">${rows.map(designCard).join('')}</section>${!rows.length?emptyState('暂无设计方案','点右上角「新建设计」，输入设计方向后由 AI 专家生成'):''}`;
}


/* ---------------- 修改记录（操作留痕） ---------------- */

const logTime = value => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function renderLogs() {
  const f = ui.filters.logs || {};
  const all = ui.logs || [];
  const rows = all.filter(item => {
    const text = `${item.actor || ''}${item.target || ''}${item.detail || ''}`.toLowerCase();
    if (f.search && !text.includes(f.search.toLowerCase())) return false;
    if (f.action && item.action !== f.action) return false;
    if (f.role && item.role !== f.role) return false;
    return true;
  });
  const todayKey = iso();
  const today = all.filter(item => String(item.at || '').slice(0, 10) === todayKey).length;
  const edits = all.filter(item => ['create','update','delete','account'].includes(item.action)).length;
  const views = all.filter(item => item.action === 'view').length;
  const staffWrite = all.filter(item => item.role === 'manager').length;
  const body = rows.map(item => `<tr>
      <td><span class="cell-main">${esc(logTime(item.at))}</span></td>
      <td>${ownerHtml(item.actor || '—')}</td>
      <td><span class="badge ${item.role==='admin'?'green':item.role==='manager'?'blue':'gray'}">${esc(ROLE_LABEL[item.role] || '员工')}</span></td>
      <td><span class="log-action ${item.action}">${esc(ACTION_LABEL[item.action] || item.action)}</span></td>
      <td><span class="cell-main">${esc(item.target || '—')}</span></td>
      <td><span class="cell-sub" style="margin:0">${esc(item.detail || '—')}</span></td>
    </tr>`).join('');
  return `${pageHeading('AUDIT TRAIL','修改记录','店长的每一次查看与修改都会自动留痕，谁在什么时候改了什么一目了然。',`<button class="secondary-btn" data-action="reload-logs">${icon('history')}刷新记录</button><button class="secondary-btn" data-action="export" data-type="logs">${icon('download')}导出记录</button>`)}
  <section class="stats-grid"><div class="stat-card"><div class="stat-top"><span>今日记录</span><i class="stat-icon">${icon('history')}</i></div><div class="stat-value">${today}<small>条</small></div><div class="stat-foot">累计 ${all.length} 条操作记录</div></div><div class="stat-card"><div class="stat-top"><span>查看留痕</span><i class="stat-icon blue">${icon('eye')}</i></div><div class="stat-value">${views}<small>条</small></div><div class="stat-foot">页面与详情查看记录</div></div><div class="stat-card"><div class="stat-top"><span>内容修改</span><i class="stat-icon orange">${icon('edit')}</i></div><div class="stat-value">${edits}<small>条</small></div><div class="stat-foot">新增 / 修改 / 删除 / 账号</div></div><div class="stat-card"><div class="stat-top"><span>店长操作</span><i class="stat-icon red">${icon('shield')}</i></div><div class="stat-value">${staffWrite}<small>条</small></div><div class="stat-foot">店长查看与编辑全部留痕</div></div></section>
  ${filterBar('logs','搜索操作人、对象或说明…',selectFilter('logs','action',[['view','查看'],['create','新增'],['update','修改'],['delete','删除'],['account','账号操作'],['login','登录'],['logout','退出']],f.action)+selectFilter('logs','role',[['admin','企业管理员'],['manager','店长'],['staff','员工']],f.role))}
  <section class="table-card"><div class="table-wrap"><table><thead><tr><th style="width:110px">时间</th><th>操作人</th><th>角色</th><th>动作</th><th>对象</th><th>说明</th></tr></thead><tbody>${body}</tbody></table></div>${rows.length?'':emptyState('暂无操作记录','店长登录并操作后，这里会自动生成记录')}</section>`;
}

async function loadLogs() {
  if (!canViewLogs()) return;
  const f = ui.filters.logs || {};
  const query = new URLSearchParams({limit:'300'});
  if (f.action) query.set('action', f.action);
  if (f.search) query.set('keyword', f.search);
  ui.logsLoading = true;
  try {
    const data = await apiFetch(`/api/logs?${query.toString()}`);
    ui.logs = Array.isArray(data.logs) ? data.logs : [];
  } catch (error) {
    if (error.message.indexOf('登录状态') === -1) toast(`读取操作记录失败：${error.message}`, true);
  } finally {
    ui.logsLoading = false;
  }
}

async function loadMembers() {
  if (!canManageAccounts()) { ui.members = []; ui.membersLoaded = true; return; }
  try {
    const data = await apiFetch('/api/members');
    ui.members = Array.isArray(data.members) ? data.members : [];
  } catch (error) {
    ui.members = [];
  } finally {
    ui.membersLoaded = true;
  }
}

function render() {
  updateShell();
  const pages={dashboard:renderDashboard,clients:renderClients,products:renderProducts,projects:renderProjects,tasks:renderTasks,inventory:renderInventory,staff:renderStaff,logs:renderLogs,suppliers:renderSuppliers,inquiries:renderInquiries,proposals:renderProposals,designs:renderDesigns};
  $('#pageContent').innerHTML=(pages[ui.page]||renderDashboard)();
  const count=$$('.table-card tbody tr').length + $$('.project-card').length + $$('.task-card').length + $$('.staff-card').length + $$('.creative-card').length + $$('.inquiry-card').length;
  if($('#filterCount')) $('#filterCount').textContent=`共 ${count} 条记录`;
  window.scrollTo({top:0,behavior:'instant'});
}

function navigate(page) {
  ui.page=page;
  if(page==='logs'){ loadLogs().then(()=>{ if(ui.page==='logs') render(); }); }
  render();
  $('#sidebar').classList.remove('show');
  $('#mobileMask').classList.remove('show');
  if(page!=='logs') logView(`页面 · ${PAGE_LABEL[page]||page}`, '进入页面查看');
}

function toast(message,error=false) {
  const node=document.createElement('div');
  node.className=`toast${error?' error':''}`;
  node.innerHTML=`${icon(error?'warning':'checkCircle')}<span>${esc(message)}</span>`;
  $('#toastContainer').appendChild(node);
  setTimeout(()=>{node.style.opacity='0';node.style.transform='translateY(5px)';setTimeout(()=>node.remove(),250)},2800);
}

function openModal({title,subtitle='',eyebrow='BUSINESS FORM',body='',wide=false}) {
  $('#modalTitle').textContent=title;
  $('#modalSubtitle').textContent=subtitle;
  $('#modalEyebrow').textContent=eyebrow;
  $('#modalBody').innerHTML=body;
  const businessForm=$('#businessForm');
  if(businessForm)businessForm.addEventListener('submit',handleSubmit);
  $('#modal').classList.toggle('wide',wide);
  $('#modalMask').classList.add('show');
  document.body.style.overflow='hidden';
  setTimeout(()=>$('#modalBody input:not([type=radio]),#modalBody select')?.focus(),150);
}
function closeModal() { $('#modalMask').classList.remove('show');document.body.style.overflow=''; }
function formShell(content,submit='保存',wide=false) { return `<form id="businessForm"><div class="form-body"><div class="form-grid">${content}</div></div><div class="form-footer"><button type="button" class="secondary-btn" data-close="modal">取消</button><button type="submit" class="primary-btn">${icon('check')}${submit}</button></div></form>`; }
const inputField=(label,name,value='',opts={})=>`<div class="form-group ${opts.full?'full':''}"><label>${label}${opts.required?'<em>*</em>':''}</label><input name="${name}" type="${opts.type||'text'}" value="${esc(value)}" ${opts.required?'required':''} ${opts.min!==undefined?`min="${opts.min}"`:''} ${opts.max!==undefined?`max="${opts.max}"`:''} ${opts.step?`step="${opts.step}"`:''} ${opts.placeholder?`placeholder="${opts.placeholder}"`:''} ${opts.disabled?'disabled':''}>${opts.hint?`<span class="form-hint">${opts.hint}</span>`:''}</div>`;
const selectField=(label,name,options,value='',opts={})=>`<div class="form-group ${opts.full?'full':''}"><label>${label}${opts.required?'<em>*</em>':''}</label><select name="${name}" ${opts.required?'required':''}>${options.map(o=>{const val=Array.isArray(o)?o[0]:o,text=Array.isArray(o)?o[1]:o;return `<option value="${esc(val)}" ${String(val)===String(value)?'selected':''}>${esc(text)}</option>`}).join('')}</select></div>`;
const textField=(label,name,value='',full=true)=>`<div class="form-group ${full?'full':''}"><label>${label}</label><textarea name="${name}">${esc(value)}</textarea></div>`;

function openClientForm(id) {
  const c=clientById(id)||{name:'',company:'',phone:'',contact:'',needs:'',budget:'',payment:'30% 预付款 + 70% 验收款',credit:false,creditLimit:0,creditUsed:0};
  openModal({title:id?'编辑客户档案':'新增客户',subtitle:'完整记录需求、预算、付款与授信信息',eyebrow:'CLIENT PROFILE',wide:true,body:formShell(`
    ${inputField('客户姓名','name',c.name,{required:true})}${inputField('单位名称','company',c.company,{required:true})}
    ${inputField('联系方式','phone',c.phone,{required:true})}${inputField('联系人 / 部门','contact',c.contact)}
    ${textField('产品开发需求','needs',c.needs)}<div class="form-section-title">费用与信用</div>
    ${inputField('费用预算（元）','budget',c.budget,{type:'number',min:0,required:true})}${inputField('付款方式','payment',c.payment,{required:true})}
    ${selectField('是否授信','credit',[['false','不授信'],['true','允许授信']],String(c.credit))}${inputField('授信额度（元）','creditLimit',c.creditLimit,{type:'number',min:0})}
    ${inputField('已使用额度（元）','creditUsed',c.creditUsed,{type:'number',min:0,hint:'剩余额度 = 授信额度 - 已使用额度'} )}
    <input type="hidden" name="id" value="${id||''}">`,'保存客户档案')});
}

function openClientDetail(id) {
  const c=clientById(id);if(!c)return;
  logView(`客户详情 · ${c.company}`, '查看客户档案与账款信息');
  const projects=db.projects.filter(p=>p.clientId===id);
  const productIds=[...new Set(projects.flatMap(p=>p.productIds))];
  const invoices=db.invoices.filter(i=>i.clientId===id);
  openModal({title:c.company,subtitle:`客户编号 ${c.id.toUpperCase()} · 建档 ${c.createdAt}`,eyebrow:'CLIENT 360°',wide:true,body:`
    <div class="detail-hero"><div class="detail-hero-top"><div><h3>${esc(c.name)}</h3><p>${esc(c.contact)} · ${esc(c.phone)}</p></div>${statusBadge(c.credit?'授信客户':'非授信客户')}</div><div class="detail-meta-grid"><div><span>费用预算</span><strong>${money(c.budget)}</strong></div><div><span>付款方式</span><strong>${esc(c.payment)}</strong></div><div><span>授信额度</span><strong>${money(c.creditLimit)}</strong></div><div><span>剩余额度</span><strong>${money(c.creditLimit-c.creditUsed)}</strong></div></div></div>
    <div class="detail-section" style="margin-top:20px"><h4>产品开发需求</h4><p style="font-size:11px;line-height:1.8;color:var(--muted);margin:0">${esc(c.needs)}</p></div>
    <div class="detail-section"><h4>关联项目（${projects.length}）</h4>${projects.length?projects.map(p=>`<button class="search-result" data-action="view-project" data-id="${p.id}"><span>${icon('route')}</span><div><strong>${esc(p.name)}</strong><small>${p.code} · ${projectProgress(p)}% · ${money(p.amount)}</small></div></button>`).join(''):'<p class="form-hint">尚未关联项目</p>'}</div>
    <div class="detail-section"><h4>关联产品（${productIds.length}）</h4><div class="detail-list">${productIds.map(pid=>`<div><span>${esc(productById(pid)?.code)}</span><strong>${esc(productById(pid)?.name)}</strong></div>`).join('')||'尚未关联产品'}</div></div>
    <div class="detail-section"><h4>开票记录（${invoices.length}）</h4>${invoices.length?invoices.map(i=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)"><div><strong style="font-size:11px">${money(i.amount)}</strong><span class="cell-sub">${esc(i.number||'尚未生成发票号')} · ${esc(i.date||'待处理')}</span></div>${statusBadge(i.status)}</div>`).join(''):'<p class="form-hint">暂无开票记录</p>'}${canEdit()?`<button class="secondary-btn" style="margin-top:12px" data-action="add-invoice" data-id="${c.id}">${icon('plus')}新增开票记录</button>`:''}</div>
    <div class="form-footer"><button class="secondary-btn" data-close="modal">关闭</button>${canEdit()?`<button class="primary-btn" data-action="edit-client" data-id="${c.id}">${icon('edit')}编辑客户</button>`:''}</div>`});
}

function openProductForm(id) {
  const p=productById(id)||{code:`ZW-NEW-${String(db.products.length+1).padStart(3,'0')}`,name:'',type:'礼盒套装',material:'',quantity:1000,designFee:0,sampleFee:0,moldFee:0,unitCost:0,retail:0,discount:1,initialStock:0,minStock:50};
  openModal({title:id?'编辑产品信息':'新增产品',subtitle:'综合成本 = 采购单价 +（设计 + 打样 + 开模）÷ 计划数量',eyebrow:'PRODUCT COSTING',wide:true,body:formShell(`
    ${inputField('产品编号','code',p.code,{required:true})}${inputField('产品名称','name',p.name,{required:true})}
    ${selectField('产品类型','type',['礼盒套装','茶器','潮玩','文具','服饰','家居','其他'],p.type)}${inputField('材质','material',p.material,{required:true})}
    ${inputField('计划生产数量','quantity',p.quantity,{type:'number',min:1,required:true})}${inputField('安全库存','minStock',p.minStock,{type:'number',min:0,required:true})}
    <div class="form-section-title">成本明细（元）</div>${inputField('设计费','designFee',p.designFee,{type:'number',min:0,step:'0.01'})}${inputField('打样费','sampleFee',p.sampleFee,{type:'number',min:0,step:'0.01'})}
    ${inputField('开模费','moldFee',p.moldFee,{type:'number',min:0,step:'0.01'})}${inputField('采购单价','unitCost',p.unitCost,{type:'number',min:0,step:'0.01',required:true})}
    <div class="form-section-title">定价与库存</div>${inputField('零售价（元）','retail',p.retail,{type:'number',min:0,step:'0.01',required:true})}${inputField('默认折扣率','discount',p.discount,{type:'number',min:0.01,max:1,step:'0.01',hint:'例如 0.85 表示 85 折'})}
    ${inputField('期初库存','initialStock',p.initialStock,{type:'number',min:0,hint:id?'调整期初值会影响实时库存，请谨慎':'仅用于首次建档，后续请通过出入库变更'})}<input type="hidden" name="id" value="${id||''}">
    <div class="calc-panel"><div><span>单件综合成本</span><strong id="calcCost">${money(productCost(p))}</strong></div><div><span>预计零售毛利率</span><strong id="calcMargin">${productMargin(p).toFixed(1)}%</strong></div><div><span>折后毛利率</span><strong id="calcDiscountMargin">${((p.retail*p.discount-productCost(p))/(p.retail*p.discount||1)*100).toFixed(1)}%</strong></div></div>`,'保存产品信息')});
}

function openProjectForm(id) {
  const p=projectById(id)||{code:`PRJ-${now.getFullYear()}-${String(db.projects.length+30).padStart(3,'0')}`,name:'',clientId:db.clients[0]?.id,productIds:[db.products[0]?.id],manager:'林然',amount:0,received:0,deadline:iso(30),status:'进行中'};
  openModal({title:id?'编辑项目':'新建开发项目',subtitle:id?'调整项目基础信息，节点请在项目详情中更新':'创建后自动生成从设计到物流的七个标准阶段',eyebrow:'PROJECT SETUP',wide:true,body:formShell(`
    ${inputField('项目编号','code',p.code,{required:true})}${inputField('项目名称','name',p.name,{required:true})}
    ${selectField('关联客户','clientId',db.clients.map(c=>[c.id,c.company]),p.clientId,{required:true})}${selectField('关联主产品','productId',db.products.map(x=>[x.id,`${x.code} · ${x.name}`]),p.productIds[0],{required:true})}
    ${selectField('项目负责人','manager',staffOwnerOptions(),p.manager)}${inputField('计划交付日期','deadline',p.deadline,{type:'date',required:true})}
    ${inputField('项目合同额（元）','amount',p.amount,{type:'number',min:0,required:true})}${inputField('已回款（元）','received',p.received,{type:'number',min:0})}
    ${selectField('项目状态','status',['进行中','已完成'],p.status)}<input type="hidden" name="id" value="${id||''}">`,id?'保存项目':'创建并生成节点')});
}

function openProjectDetail(id) {
  const p=projectById(id);if(!p)return;
  logView(`项目详情 · ${p.name}`, '查看项目节点与回款');
  const c=clientById(p.clientId);
  openModal({title:p.name,subtitle:`${p.code} · ${c?.company||''}`,eyebrow:'PROJECT MILESTONES',wide:true,body:`
    <div class="detail-hero"><div class="detail-hero-top"><div><h3>${esc(p.name)}</h3><p>${esc(c?.name)} · ${esc(c?.phone)}</p></div>${statusBadge(projectStatus(p))}</div><div class="detail-meta-grid"><div><span>项目负责人</span><strong>${esc(p.manager)}</strong></div><div><span>计划交付</span><strong>${esc(p.deadline)}</strong></div><div><span>合同金额</span><strong>${money(p.amount)}</strong></div><div><span>已回款 / 待回款</span><strong>${money(p.received)} / ${money(p.amount-p.received)}</strong></div></div><div style="margin-top:18px"><div class="project-progress-line"><span>整体完成度</span><strong>${projectProgress(p)}%</strong></div><div class="progress-track" style="background:rgba(255,255,255,.15)"><i class="progress-fill" style="width:${projectProgress(p)}%;background:#b8d9bd"></i></div></div></div>
    <div class="timeline"><div class="timeline-title"><h4>开发节点</h4><span>点击节点可更新时间与状态</span></div>${p.stages.map((s,i)=>{const delayed=s.status!=='已完成'&&daysFromToday(s.plan)<0;const cls=s.status==='已完成'?'done':delayed?'delay':s.status==='进行中'?'current':'';return `<div class="timeline-item ${cls}"><span class="timeline-marker">${s.status==='已完成'?icon('check'):i+1}</span><div class="timeline-info"><strong>${esc(s.name)}</strong><p>计划 ${s.plan}　·　实际 ${s.actual||'尚未完成'}<br>负责人 ${esc(s.owner)}</p></div><button class="timeline-status ghost-btn" data-action="edit-stage" data-id="${p.id}" data-stage="${i}">${statusBadge(delayed?'延期':s.status)}${icon('edit')}</button></div>`}).join('')}</div>
    <div class="detail-section"><h4>关联产品</h4><div class="detail-list">${p.productIds.map(pid=>{const prod=productById(pid);return `<div><span>${esc(prod?.code)} · 库存 ${stockOf(pid)}</span><strong>${esc(prod?.name)}</strong></div>`}).join('')}</div></div>
    <div class="form-footer">${canEdit()?`<button class="secondary-btn" data-action="add-payment" data-id="${p.id}">${icon('wallet')}登记回款</button><button class="secondary-btn" data-action="edit-project" data-id="${p.id}">${icon('edit')}编辑项目</button>`:''}<button class="primary-btn" data-close="modal">完成</button></div>`});
}

function openStageForm(projectId,index) {
  const p=projectById(projectId),s=p?.stages[index];if(!s)return;
  openModal({title:`更新节点 · ${s.name}`,subtitle:`${p.name} / 第 ${Number(index)+1} 阶段`,eyebrow:'MILESTONE UPDATE',body:formShell(`
    ${selectField('负责人','owner',staffOwnerOptions(),s.owner,{required:true})}${selectField('完成状态','status',['未开始','进行中','已完成'],s.status)}
    ${inputField('计划完成时间','plan',s.plan,{type:'date',required:true})}${inputField('实际完成时间','actual',s.actual,{type:'date',hint:'未完成时可留空'})}
    <input type="hidden" name="projectId" value="${projectId}"><input type="hidden" name="stageIndex" value="${index}">`,'更新节点')});
}

function openStaffForm(id) {
  const s = staffById(id) || {name:'',role:'商务',phone:'',status:'在职',joinedAt:iso(),note:''};
  openModal({title:id?'编辑员工档案':'新增员工',subtitle:'员工档案用于任务分配、项目节点负责人与工作交接',eyebrow:'STAFF PROFILE',body:formShell(`
    ${inputField('姓名','name',s.name,{required:true})}${selectField('岗位','role',roleOptions,s.role,{required:true})}
    ${inputField('联系方式','phone',s.phone,{placeholder:'手机号或内部短号'})}${inputField('入职日期','joinedAt',s.joinedAt,{type:'date'})}
    ${selectField('在职状态','status',['在职','停用'],s.status)}${inputField('备注','note',s.note,{placeholder:'擅长品类、对接客户等'})}
    <input type="hidden" name="id" value="${id||''}">`,'保存员工档案')});
}

function openHandoverForm(id, opts = {}) {
  const from = staffById(id);
  if (!from) return;
  const w = staffWorkload(from.name);
  if (!w.total && !opts.removeAfter) {
    toast(`${from.name} 当前没有在办工作，无需交接`);
    return;
  }
  const targets = staffList().filter(s => s.id !== from.id).map(s => [s.name, `${s.name} · ${s.role || '未填岗位'}`]);
  if (!targets.length) {
    toast('还没有其他在职员工，请先新增一位接收人', true);
    openStaffForm();
    return;
  }
  const picks = [];
  w.tasks.forEach(t => picks.push({
    value: `task:${t.id}`, label: t.title,
    meta: `截止 ${t.due} · ${projectById(t.projectId)?.name || '未关联项目'}`, warn: daysFromToday(t.due) < 0
  }));
  w.stages.forEach(item => picks.push({
    value: `stage:${item.project.id}:${item.index}`, label: `${item.project.name} · ${item.stage.name}`,
    meta: `计划 ${item.stage.plan} 完成`, warn: daysFromToday(item.stage.plan) < 0
  }));
  w.managed.forEach(p => picks.push({
    value: `manager:${p.id}`, label: `${p.name}（项目负责人）`, meta: `${p.code} · 交付 ${p.deadline}`, warn: false
  }));
  const removing = Boolean(opts.removeAfter);
  openModal({
    title: removing ? `删除员工 · ${from.name}` : `交接工作 · ${from.name}`,
    subtitle: removing ? '该员工还有在办工作，需先移交给同事再删除' : `${from.name} 名下有 ${w.total} 项在办工作，勾选后移交给接收人`,
    eyebrow: 'WORK HANDOVER',
    body: formShell(`
      <div class="form-group full"><label>接收人<em>*</em></label><select name="to" required>${targets.map(t=>`<option value="${esc(t[0])}">${esc(t[1])}</option>`).join('')}</select><span class="form-hint">交接后，所选任务与项目节点的负责人将立即变更</span></div>
      <div class="form-group full"><label>选择要移交的工作（${picks.length}）</label>
        <div class="pick-list">
          <label class="pick-all"><input type="checkbox" id="pickAll" checked><span>全选 / 取消全选</span></label>
          ${picks.map(p=>`<label class="pick-row"><input type="checkbox" name="pick" value="${p.value}" checked><span class="pick-text"><strong>${esc(p.label)}</strong><small class="${p.warn?'warn':''}">${esc(p.meta)}</small></span></label>`).join('')}
        </div>
      </div>
      ${inputField('交接说明','note','',{full:true,placeholder:'例如：客户对接进展、注意事项'})}
      <input type="hidden" name="staffId" value="${from.id}">
      <input type="hidden" name="from" value="${esc(from.name)}">
      <input type="hidden" name="removeAfter" value="${removing?'1':'0'}">`, removing ? '移交并删除员工' : '确认交接', true)
  });
  const all = $('#pickAll');
  if (all) all.addEventListener('change', () => { $$('#modalBody input[name="pick"]').forEach(cb => { cb.checked = all.checked; }); });
}

/* ---------------- 登录账号（店长 / 员工） ---------------- */

function suggestUsername(name) {
  const table = {林然:'linran',周舟:'zhouzhou',顾清:'guqing',江离:'jiangli',夏禾:'xiahe',宋恺:'songkai',赵库:'zhaoku'};
  return table[name] || `emp${String(db.staff.length + 1).padStart(3, '0')}`;
}

function openMemberForm(staffId) {
  const s = staffById(staffId);
  if (!s) return;
  if (!canManageAccounts()) { toast('只有企业管理员可以开通员工账号', true); return; }
  openModal({
    title: `开通登录账号 · ${s.name}`,
    subtitle: '开通后即可在登录页「员工登录」入口使用公司名称 + 账号登录',
    eyebrow: 'ACCOUNT PROVISION',
    body: formShell(`
      ${inputField('员工账号','username',suggestUsername(s.name),{required:true,hint:'2-32 位字母、数字、下划线或点，例如 linran'})}
      ${selectField('权限角色','role',[['manager','店长 · 可查看并编辑，操作留痕'],['staff','员工 · 只读 + 更新自己任务']],'staff',{required:true})}
      ${inputField('初始密码','password','',{type:'password',required:true,hint:'至少 6 位，请线下告知本人'})}
      ${inputField('登录显示名','displayName',s.name,{required:true,hint:'任务负责人、交接对象都按这个姓名匹配'})}
      ${inputField('找回邮箱','email',s.email||'',{type:'email',hint:'用于该员工忘记密码时接收验证码'})}
      ${inputField('手机号（选填）','phone',s.phone||'',{placeholder:'11 位手机号'})}
      <input type="hidden" name="staffId" value="${s.id}">`, '开通账号')
  });
}

function openMemberPassword(memberId) {
  const m = memberById(memberId);
  if (!m) return;
  openModal({
    title: `重置密码 · ${m.displayName || m.username}`,
    subtitle: `账号 ${m.username} · ${memberRoleLabel(m.role)}`,
    eyebrow: 'RESET PASSWORD',
    body: formShell(`
      ${inputField('新密码','password','',{type:'password',required:true,hint:'至少 6 位，重置后该账号需重新登录'})}
      <input type="hidden" name="memberId" value="${m.id}">
      <input type="hidden" name="username" value="${esc(m.username)}">`, '确认重置')
  });
}

function openMemberRemove(memberId) {
  const m = memberById(memberId);
  if (!m) return;
  openConfirm({
    title: '删除登录账号',
    subtitle: `账号 ${m.username} · ${memberRoleLabel(m.role)}`,
    text: `确认删除「${esc(m.displayName || m.username)}」的登录账号？删除后该员工无法再登录，员工档案与已分配的工作不受影响。`,
    label: '确认删除', action: 'confirm-remove-member', id: m.id, danger: true
  });
}

async function toggleMember(memberId) {
  const m = memberById(memberId);
  if (!m) return;
  const next = m.status === 'disabled' ? 'active' : 'disabled';
  try {
    await apiFetch(`/api/members/${encodeURIComponent(memberId)}`, {
      method:'PATCH', body: JSON.stringify({status: next, username: m.username})
    });
    await loadMembers();
    render();
    toast(next === 'disabled' ? `账号 ${m.username} 已停用` : `账号 ${m.username} 已恢复启用`);
  } catch (error) { toast(error.message, true); }
}

async function removeMember(memberId) {
  const m = memberById(memberId);
  try {
    await apiFetch(`/api/members/${encodeURIComponent(memberId)}`, {method:'DELETE'});
    await loadMembers();
    closeModal(); render();
    toast(`账号 ${m ? m.username : ''} 已删除`);
  } catch (error) { toast(error.message, true); }
}

function renderLogsReload() {
  if (!canViewLogs()) return;
  loadLogs().then(() => { if (ui.page === 'logs') render(); toast('操作记录已刷新'); });
}

function confirmLogout() {
  const user = (session && session.user) || {};
  openConfirm({
    title: '退出登录',
    subtitle: `${user.displayName || ''} · ${ROLE_LABEL[roleOf()] || ''}`,
    text: '确认退出当前账号？退出后需要重新输入账号密码才能进入工作台。',
    label: '退出登录', action: 'confirm-logout', danger: true
  });
}

function openStaffRemove(id) {
  const s = staffById(id);
  if (!s) return;
  const w = staffWorkload(s.name);
  if (w.total > 0) { openHandoverForm(id, {removeAfter:true}); return; }
  const account = memberByStaff(s.id);
  const accountTip = account
    ? `<p class="confirm-text" style="margin-top:8px;color:var(--orange)">该员工已开通登录账号「${esc(account.username)}」，删除档案后账号仍可登录，请到账号区块一并停用或删除。</p>`
    : '';
  openModal({title:'删除员工',subtitle:`${s.name} · ${s.role || '未填岗位'}`,eyebrow:'REMOVE STAFF',body:`
    <div class="form-body"><p class="confirm-text">确认删除「${esc(s.name)}」的员工档案？该员工当前没有在办工作，删除后不可恢复。</p>${accountTip}</div>
    <div class="form-footer"><button class="secondary-btn" data-close="modal">取消</button><button class="primary-btn danger" data-action="confirm-remove-staff" data-id="${s.id}">${icon('trash')}确认删除</button></div>`});
}

function removeStaff(id) {
  db.staff = db.staff.filter(s => s.id !== id);
  save(); render();
  toast('员工档案已删除');
}

function openTaskForm(id) {
  const t=db.tasks.find(x=>x.id===id)||{title:'',role:'商务',owner:currentStaffName(),due:iso(3),progress:0,status:'待开始',projectId:db.projects[0]?.id,priority:'普通'};
  // 员工登录：只能更新自己负责任务的进度与状态
  if(isStaff()) {
    if(!id) { toast('员工账号不能新建任务，请联系店长或管理员分配', true); return; }
    if(t.owner !== currentStaffName()) { toast('只能更新自己负责的任务', true); return; }
    openModal({title:'更新工作任务 · 我的任务',subtitle:`${t.title} · ${projectById(t.projectId)?.name||'未关联项目'}`,eyebrow:'MY TASK',body:formShell(`
      <div class="form-group full"><label>任务内容</label><div class="readonly-value">${esc(t.title)}</div></div>
      <div class="form-group"><label>负责人</label><div class="readonly-value">${esc(t.owner)}</div></div>
      <div class="form-group"><label>截止时间</label><div class="readonly-value">${esc(t.due)}</div></div>
      ${selectField('任务状态','status',['待开始','进行中','已完成'],t.status,{required:true})}
      ${inputField('完成进度（%）','progress',t.progress,{type:'number',min:0,max:100,required:true,hint:'本次修改会记入操作记录'})}
      <input type="hidden" name="id" value="${t.id}">`,'保存进度')});
    return;
  }
  openModal({title:id?'更新工作任务':'分配工作任务',subtitle:'任务将同步到个人视图与关键节点提醒',eyebrow:'TEAM TASK',body:formShell(`
    ${inputField('工作内容','title',t.title,{required:true,full:true})}${selectField('岗位','role',roleOptions,t.role)}${selectField('负责人','owner',staffOwnerOptions(),t.owner)}
    ${selectField('关联项目','projectId',db.projects.map(p=>[p.id,p.name]),t.projectId)}${inputField('截止时间','due',t.due,{type:'date',required:true})}
    ${selectField('任务状态','status',['待开始','进行中','已完成'],t.status)}${inputField('完成进度（%）','progress',t.progress,{type:'number',min:0,max:100,required:true})}
    ${selectField('优先级','priority',['普通','高','紧急'],t.priority)}<input type="hidden" name="id" value="${id||''}">`,id?'保存任务':'分配任务')});
}

function openMovementForm(productId,defaultType='in') {
  const selected=productId||db.products[0]?.id;
  openModal({title:'出入库登记',subtitle:'保存后自动更新实时库存，出库数量不可超过可用库存',eyebrow:'STOCK MOVEMENT',body:formShell(`
    <div class="form-group full"><label>流水类型<em>*</em></label><div class="radio-group"><label class="radio-option"><input type="radio" name="type" value="in" ${defaultType==='in'?'checked':''}><span>${icon('inbound')}产品入库</span></label><label class="radio-option out"><input type="radio" name="type" value="out" ${defaultType==='out'?'checked':''}><span>${icon('outbound')}产品出库</span></label></div></div>
    ${selectField('产品','productId',db.products.map(p=>[p.id,`${p.code} · ${p.name}`]),selected,{required:true,full:true})}
    <div class="stock-available"><span>当前实时可用库存</span><strong id="availableStock">${stockOf(selected)} 件</strong></div>
    ${inputField('数量','quantity',1,{type:'number',min:1,required:true})}${inputField('发生时间','date',iso(),{type:'date',required:true})}
    ${selectField('经办人','operator',staffOwnerOptions(),staffOwnerOptions().includes('赵库')?'赵库':staffOwnerOptions()[0])}${selectField('关联项目','projectId',[['','不关联项目'],...db.projects.map(p=>[p.id,p.name])],db.movements[0]?.projectId)}
    ${textField('备注','note','')}`,'确认登记')});
}

function openInvoiceForm(clientId) {
  const projects=db.projects.filter(p=>p.clientId===clientId);
  openModal({title:'新增开票记录',subtitle:clientById(clientId)?.company,eyebrow:'INVOICE RECORD',body:formShell(`
    ${selectField('关联项目','projectId',projects.map(p=>[p.id,p.name]),projects[0]?.id,{required:true})}${inputField('开票金额（元）','amount','',{type:'number',min:0.01,step:'0.01',required:true})}
    ${selectField('开票状态','status',['待开票','已开票'],'待开票')}${inputField('开票日期','date',iso(),{type:'date'})}
    ${inputField('发票号码','number','',{placeholder:'已开票时建议填写'})}<input type="hidden" name="clientId" value="${clientId}">`,'保存开票记录')});
}
function openPaymentForm(projectId) {
  const p=projectById(projectId);
  openModal({title:'登记项目回款',subtitle:`${p.name} · 当前待回款 ${money(p.amount-p.received)}`,eyebrow:'PAYMENT RECORD',body:formShell(`
    ${inputField('本次回款金额（元）','amount',Math.max(0,p.amount-p.received),{type:'number',min:0.01,step:'0.01',required:true})}${inputField('回款日期','date',iso(),{type:'date',required:true})}
    ${inputField('备注','note','项目回款')}<input type="hidden" name="projectId" value="${projectId}">`,'确认回款')});
}

/* ---------------- 供应商 / 采购询价 ---------------- */

function openSupplierForm(id) {
  const s = supplierById(id) || {name:'',category:'',contact:'',phone:'',email:'',address:'',rating:4,cooperation:'待考察',note:''};
  openModal({title:id?'编辑供应商':'新增供应商',subtitle:'记录供应商档案、主营品类与合作评级',eyebrow:'SUPPLIER PROFILE',body:formShell(`
    ${inputField('供应商名称','name',s.name,{required:true})}${inputField('主营品类','category',s.category,{placeholder:'例如：陶瓷 / 印刷包装'})}
    ${inputField('联系人','contact',s.contact)}${inputField('联系电话','phone',s.phone)}
    ${inputField('邮箱','email',s.email,{type:'email'})}${inputField('地址','address',s.address)}
    ${inputField('合作评分（1-5）','rating',s.rating,{type:'number',min:1,max:5,step:'0.1',required:true})}${selectField('合作状态','cooperation',supplierCooperation,s.cooperation)}
    ${textField('备注','note',s.note)}
    <input type="hidden" name="id" value="${id||''}">`,'保存供应商')});
}

function openInquiryForm(id) {
  const q = inquiryById(id) || {title:'',productName:'',spec:'',quantity:1000,targetPrice:'',deadline:iso(7),note:'',status:'询价中'};
  openModal({title:id?'编辑询价单':'发起采购询价',subtitle:'填写产品信息后，可在列表发起 1688 询价',eyebrow:'PROCUREMENT INQUIRY',wide:true,body:formShell(`
    ${inputField('询价标题','title',q.title,{required:true,placeholder:'例如：宋韵礼盒采购询价'})}${inputField('产品名称','productName',q.productName,{required:true})}
    ${inputField('规格 / 要求','spec',q.spec,{placeholder:'材质、尺寸、工艺等'})}${inputField('采购数量','quantity',q.quantity,{type:'number',min:1,required:true})}
    ${inputField('目标单价（元）','targetPrice',q.targetPrice,{type:'number',min:0,step:'0.01',hint:'用于 1688 询价比价参考'})}${inputField('询价截止日期','deadline',q.deadline,{type:'date',required:true})}
    ${textField('备注','note',q.note)}
    <input type="hidden" name="id" value="${id||''}">`, id?'保存询价单':'发起询价')});
}

async function runInquiry1688(id) {
  const q = inquiryById(id);
  if (!q) return;
  toast('正在向 1688 平台发起询价…（演示模式）');
  try {
    const res = await apiFetch('/api/ai/inquiry', {method:'POST', body: JSON.stringify({productName:q.productName, spec:q.spec, quantity:q.quantity, targetPrice:q.targetPrice})});
    q.quotes = (res.quotes || []).map(x => ({...x, id: uid('q')}));
    q.status = '已比价'; q.chosenQuoteId = '';
    audit('update', `询价 · ${q.productName}`, `1688 询价返回 ${q.quotes.length} 家报价（演示）`);
    save(); render();
    toast(`已获取 ${q.quotes.length} 家供应商报价，可在列表比价定标`);
  } catch (error) { toast(error.message, true); }
}

function chooseQuote(inquiryId, quoteId) {
  const q = inquiryById(inquiryId);
  const quote = q && (q.quotes || []).find(x => x.id === quoteId);
  if (!q || !quote) return;
  q.chosenQuoteId = quoteId; q.status = '已定标';
  audit('update', `询价 · ${q.productName}`, `定标供应商 ${quote.supplierName} · 单价 ${money(quote.price)}`);
  save(); render();
  toast(`已定标「${quote.supplierName}」· ${money(quote.price)}`);
}

/* ---------------- 策划提案 / 产品设计（AI 专家） ---------------- */

/** 通用 AI 生成：调用 /api/ai/* 后回填 content 文本域 */
async function runAiGenerate(endpoint, label) {
  const form = $('#businessForm');
  if (!form) return;
  const data = formObject(form);
  if (!data.title && !data.idea && !data.theme) { toast('请先填写创意信息', true); return; }
  const btn = $('#aiGenerateBtn');
  const old = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = `${icon('wand')}生成中…`;
  try {
    const res = await apiFetch(endpoint, {method:'POST', body: JSON.stringify(data)});
    const ta = form.querySelector('[name="content"]');
    if (ta) ta.value = res.text;
    const titleInp = form.querySelector('[name="title"]');
    if (titleInp && !titleInp.value) titleInp.value = res.title;
    const statusSel = form.querySelector('[name="status"]');
    if (statusSel) statusSel.value = '已生成';
    audit('create', `AI 生成 · ${label}`, '生成结构化内容');
    toast(`${label}已生成，可继续编辑后保存`);
  } catch (error) { toast(error.message, true); }
  finally { btn.disabled = false; btn.innerHTML = old; }
}

function openProposalForm(id) {
  const p = proposalById(id) || {title:'',idea:'',culture:'',audience:'',priceBand:'',channel:'',budget:'',style:'',content:'',status:'草稿'};
  openModal({title:id?'编辑策划提案':'新建策划提案',subtitle:'输入创意信息，AI 专家生成结构化策划提案（演示模式）',eyebrow:'CREATIVE PROPOSAL',wide:true,body:formShell(`
    ${inputField('提案标题','title',p.title,{full:true,placeholder:'例如：宋韵四季礼盒'})}
    ${textField('创意灵感 / 核心卖点','idea',p.idea)}
    ${inputField('文化元素 / IP 来源','culture',p.culture,{placeholder:'例如：宋韵文化、敦煌壁画'})}${inputField('目标人群','audience',p.audience,{placeholder:'例如：18-35 岁年轻群体'})}
    ${inputField('价格带','priceBand',p.priceBand,{placeholder:'例如：中端 50-200 元'})}${inputField('销售渠道','channel',p.channel,{placeholder:'例如：线上电商 + 文旅门店'})}
    ${inputField('预算区间','budget',p.budget,{placeholder:'例如：首批 10 万元内'})}${inputField('风格调性','style',p.style,{placeholder:'例如：简约雅致'})}
    <div class="form-group full ai-panel">
      <div class="ai-panel-head">${icon('wand')}<div><strong>AI 专家生成</strong><small>填入上方创意信息后，一键生成结构化策划提案</small></div></div>
      <button type="button" class="primary-btn" id="aiGenerateBtn">${icon('wand')}生成策划提案</button>
    </div>
    ${textField('提案内容（生成后可编辑）','content',p.content)}
    ${selectField('状态','status',['草稿','已生成','已采纳'],p.status||'草稿')}
    <input type="hidden" name="id" value="${id||''}">`, id?'保存提案':'创建提案')});
  const btn = $('#aiGenerateBtn');
  if (btn) btn.addEventListener('click', () => runAiGenerate('/api/ai/proposal', '策划提案'));
}

function openDesignForm(id) {
  const d = designById(id) || {title:'',proposalId:'',type:'礼盒套装',theme:'',style:'',color:'',material:'',audience:'',spec:'',content:'',status:'草稿'};
  openModal({title:id?'编辑设计方案':'新建设计方案',subtitle:'输入设计方向，AI 专家生成设计方案与工艺要点（演示模式）',eyebrow:'PRODUCT DESIGN',wide:true,body:formShell(`
    ${inputField('设计对象 / 产品名','title',d.title,{placeholder:'例如：宋韵四季礼盒'})}${selectField('产品类型','type',['礼盒套装','茶器','潮玩','文具','服饰','家居','其他'],d.type)}
    ${textField('设计主题 / 文化元素','theme',d.theme)}
    ${selectField('关联策划提案','proposalId',[['','不关联'],...db.proposals.map(p=>[p.id,p.title||p.idea])],d.proposalId||'')}${inputField('风格方向','style',d.style,{placeholder:'例如：现代简约、国潮'})}
    ${inputField('色彩倾向','color',d.color,{placeholder:'例如：低饱和自然色系'})}${inputField('材质偏好','material',d.material,{placeholder:'例如：特种纸 / 陶瓷'})}
    ${inputField('目标人群','audience',d.audience,{placeholder:'例如：年轻消费群体'})}${inputField('尺寸 / 规格','spec',d.spec,{placeholder:'例如：常规尺寸'})}
    <div class="form-group full ai-panel">
      <div class="ai-panel-head">${icon('wand')}<div><strong>AI 专家生成</strong><small>填入上方设计方向后，一键生成设计方案</small></div></div>
      <button type="button" class="primary-btn" id="aiGenerateBtn">${icon('wand')}生成设计方案</button>
    </div>
    ${textField('设计内容（生成后可编辑）','content',d.content)}
    ${selectField('状态','status',['草稿','已生成','已采纳'],d.status||'草稿')}
    <input type="hidden" name="id" value="${id||''}">`, id?'保存设计':'创建设计')});
  const btn = $('#aiGenerateBtn');
  if (btn) btn.addEventListener('click', () => runAiGenerate('/api/ai/design', '设计方案'));
}

function viewProposal(id) {
  const p = proposalById(id); if (!p) return;
  logView(`策划提案 · ${p.title || p.idea}`, '查看策划提案内容');
  openModal({title:p.title || '策划提案',subtitle:`${p.status || '草稿'} · 创建 ${p.createdAt || ''}`,eyebrow:'CREATIVE PROPOSAL',wide:true,body:`
    <div class="detail-meta-grid">${p.culture?`<div><span>文化元素</span><strong>${esc(p.culture)}</strong></div>`:''}${p.audience?`<div><span>目标人群</span><strong>${esc(p.audience)}</strong></div>`:''}${p.priceBand?`<div><span>价格带</span><strong>${esc(p.priceBand)}</strong></div>`:''}${p.channel?`<div><span>销售渠道</span><strong>${esc(p.channel)}</strong></div>`:''}</div>
    ${p.idea?`<div class="detail-section"><h4>创意灵感</h4><p style="font-size:11px;line-height:1.8;color:var(--muted);margin:0">${esc(p.idea)}</p></div>`:''}
    <div class="detail-section"><h4>提案内容</h4><div class="content-body">${renderContent(p.content) || '<p class="form-hint">尚未生成内容，点击「编辑提案」后用 AI 专家生成。</p>'}</div></div>
    <div class="form-footer"><button class="secondary-btn" data-close="modal">关闭</button>${canEdit()?`<button class="primary-btn" data-action="edit-proposal" data-id="${p.id}">${icon('edit')}编辑提案</button>`:''}</div>`});
}

function viewDesign(id) {
  const d = designById(id); if (!d) return;
  logView(`设计方案 · ${d.title || d.theme}`, '查看设计方案内容');
  const ref = d.proposalId ? proposalById(d.proposalId) : null;
  openModal({title:d.title || '设计方案',subtitle:`${d.status || '草稿'} · 创建 ${d.createdAt || ''}`,eyebrow:'PRODUCT DESIGN',wide:true,body:`
    <div class="detail-meta-grid">${d.type?`<div><span>产品类型</span><strong>${esc(d.type)}</strong></div>`:''}${d.style?`<div><span>风格方向</span><strong>${esc(d.style)}</strong></div>`:''}${d.color?`<div><span>色彩倾向</span><strong>${esc(d.color)}</strong></div>`:''}${d.material?`<div><span>材质偏好</span><strong>${esc(d.material)}</strong></div>`:''}</div>
    ${ref?`<div class="detail-section"><h4>关联策划提案</h4><button class="search-result" data-action="view-proposal" data-id="${ref.id}"><span>${icon('bulb')}</span><div><strong>${esc(ref.title || ref.idea)}</strong><small>点击查看提案内容</small></div></button></div>`:''}
    <div class="detail-section"><h4>设计内容</h4><div class="content-body">${renderContent(d.content) || '<p class="form-hint">尚未生成内容，点击「编辑设计」后用 AI 专家生成。</p>'}</div></div>
    <div class="form-footer"><button class="secondary-btn" data-close="modal">关闭</button>${canEdit()?`<button class="primary-btn" data-action="edit-design" data-id="${d.id}">${icon('edit')}编辑设计</button>`:''}</div>`});
}

function formObject(form) { return Object.fromEntries(new FormData(form).entries()); }
function numberFields(obj,fields) { fields.forEach(k=>obj[k]=Number(obj[k])||0);return obj; }
async function handleSubmit(event) {
  if(event.target.getAttribute('id')!=='businessForm')return;
  event.preventDefault();
  const data=formObject(event.target);
  const title=$('#modalTitle').textContent;

  // 员工为只读角色，仅允许更新自己负责的任务
  const staffTaskEdit = isStaff() && (title.includes('工作任务')||title==='分配工作任务');
  if(!canEdit() && !staffTaskEdit){ toast('当前为只读员工账号，无法修改业务数据', true); return; }

  // 账号类表单走独立接口，不写入业务数据
  if(title.startsWith('开通登录账号')||title.startsWith('重置密码')||title==='修改登录密码'||title==='修改联系方式') {
    try {
      if(title.startsWith('开通登录账号')) {
        await apiFetch('/api/members',{method:'POST',body:JSON.stringify({
          username:data.username,password:data.password,role:data.role,
          displayName:data.displayName,staffId:data.staffId,email:data.email,phone:data.phone
        })});
        await loadMembers();
        closeModal();render();
        toast(`账号 ${data.username} 已开通，可用「员工登录」入口进入`);
      } else if(title.startsWith('重置密码')) {
        await apiFetch(`/api/members/${encodeURIComponent(data.memberId)}`,{method:'PATCH',body:JSON.stringify({
          password:data.password,username:data.username
        })});
        closeModal();render();
        toast('密码已重置，该账号需重新登录');
      } else if(title==='修改登录密码') {
        if(data.newPassword.length<6) throw new Error('新密码至少 6 位');
        if(data.newPassword!==data.newPassword2) throw new Error('两次输入的新密码不一致');
        await apiFetch('/api/change-password',{method:'POST',body:JSON.stringify({oldPassword:data.oldPassword,newPassword:data.newPassword})});
        closeModal();
        toast('密码已修改，其它设备已退出登录');
      } else if(title==='修改联系方式') {
        if(data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new Error('邮箱格式不正确');
        await apiFetch('/api/me',{method:'PATCH',body:JSON.stringify({email:data.email,phone:data.phone})});
        patchSessionUser({email:data.email||'',phone:data.phone||''});
        closeModal();
        toast('联系方式已更新，找回密码验证码将发送到该邮箱');
      }
    } catch(error){ toast(error.message,true); }
    return;
  }

  try {
    if(title.includes('客户档案')||title==='新增客户') {
      numberFields(data,['budget','creditLimit','creditUsed']);data.credit=data.credit==='true';
      if(data.creditUsed>data.creditLimit && data.credit) throw new Error('已使用额度不能超过授信额度');
      if(data.id) Object.assign(clientById(data.id),data);else db.clients.push({...data,id:uid('c'),createdAt:iso()});
      audit(data.id?'update':'create',`客户 · ${data.company||data.name}`,data.id?'修改客户档案':'新增客户档案');
      toast(data.id?'客户档案已更新':'客户已创建');
    } else if(title.includes('产品信息')||title==='新增产品') {
      numberFields(data,['quantity','minStock','designFee','sampleFee','moldFee','unitCost','retail','discount','initialStock']);
      if(db.products.some(p=>p.code===data.code&&p.id!==data.id)) throw new Error('产品编号已存在，请更换');
      if(data.id) Object.assign(productById(data.id),data);else db.products.push({...data,id:uid('p')});
      audit(data.id?'update':'create',`产品 · ${data.name}`,`零售价 ${money(data.retail)} · 采购单价 ${money(data.unitCost)}`);
      toast(data.id?'产品信息已更新，成本与毛利已重算':'产品已创建');
    } else if(title.includes('开发项目')||title==='新建开发项目'||title==='编辑项目') {
      numberFields(data,['amount','received']);
      if(data.received>data.amount) throw new Error('已回款不能超过项目合同额');
      if(data.id) {const p=projectById(data.id);const oldIds=p.productIds;Object.assign(p,data,{productIds:[data.productId,...oldIds.filter(x=>x!==data.productId)]});delete p.productId;if(data.status==='已完成')p.stages.forEach(s=>{s.status='已完成';s.actual=s.actual||iso()});}
      else {const id=uid('j');db.projects.push({id,code:data.code,name:data.name,clientId:data.clientId,productIds:[data.productId],manager:data.manager,amount:data.amount,received:data.received,deadline:data.deadline,status:data.status,stages:STAGES.map((name,i)=>({name,plan:iso(i*5+3),actual:'',owner:i<4?(i===0?'顾清':'江离'):i<6?'宋恺':'赵库',status:i===0?'进行中':'未开始'}))});}
      audit(data.id?'update':'create',`项目 · ${data.name}`,`合同额 ${money(data.amount)} · 负责人 ${data.manager}`);
      toast(data.id?'项目信息已更新':'项目已创建，7 个开发节点已生成');
    } else if(title.startsWith('更新节点')) {
      const p=projectById(data.projectId),s=p.stages[Number(data.stageIndex)];Object.assign(s,{owner:data.owner,status:data.status,plan:data.plan,actual:data.actual});
      if(s.status==='已完成'&&!s.actual)s.actual=iso();if(s.status!=='已完成')s.actual='';
      if(p.stages.every(x=>x.status==='已完成'))p.status='已完成';else if(p.status==='已完成')p.status='进行中';
      audit('update',`项目节点 · ${p.name} / ${s.name}`,`状态「${s.status}」· 负责人 ${s.owner}`);
      toast('项目节点已更新，进度已同步');
      setTimeout(()=>openProjectDetail(p.id),50);
    } else if(title.includes('工作任务')||title==='分配工作任务') {
      numberFields(data,['progress']);data.progress=clamp(data.progress,0,100);if(data.status==='已完成')data.progress=100;
      if(isStaff()) {
        await apiFetch(`/api/tasks/${encodeURIComponent(data.id)}`,{method:'PATCH',body:JSON.stringify({status:data.status,progress:data.progress})});
        db=normalizeDb(await apiFetch('/api/data'));
        closeModal();render();
        toast('任务进度已更新，本次修改已记入操作记录');
        return;
      }
      if(data.id)Object.assign(db.tasks.find(t=>t.id===data.id),data);else db.tasks.push({...data,id:uid('t')});
      audit(data.id?'update':'create',`任务 · ${data.title}`,`负责人 ${data.owner} · 进度 ${data.progress}% · ${data.status}`);
      toast(data.id?'任务进度已更新':'任务已分配并通知到个人视图');
    } else if(title==='出入库登记') {
      numberFields(data,['quantity']);if(!Number.isInteger(data.quantity)||data.quantity<=0)throw new Error('出入库数量必须为正整数');
      if(data.type==='out'&&data.quantity>stockOf(data.productId))throw new Error(`出库失败：当前仅剩 ${stockOf(data.productId)} 件，库存不可为负`);
      db.movements.push({...data,id:uid('m')});
      audit('create',`库存 · ${productById(data.productId)?.name||''}`,`${data.type==='in'?'入库':'出库'} ${data.quantity} 件`);
      toast(`${data.type==='in'?'入库':'出库'}登记成功，实时库存已更新`);
    } else if(title==='新增开票记录') {
      numberFields(data,['amount']);db.invoices.push({...data,id:uid('i')});
      audit('create','开票 · 新增开票记录',`金额 ${money(data.amount)} · ${data.status}`);
      toast('开票记录已保存');
    } else if(title==='登记项目回款') {
      numberFields(data,['amount']);const p=projectById(data.projectId);if(p.received+data.amount>p.amount)throw new Error('累计回款不能超过项目合同额');p.received+=data.amount;db.payments.push({id:uid('pay'),projectId:data.projectId,amount:data.amount,date:data.date,note:data.note});
      audit('create',`回款 · ${p.name}`,`本次回款 ${money(data.amount)}`);
      toast('回款已登记，看板数据已更新');
      setTimeout(()=>openProjectDetail(p.id),50);
    } else if(title==='新增员工'||title.startsWith('编辑员工')) {
      if(db.staff.some(s=>s.name===data.name&&s.id!==data.id)) throw new Error('已存在同名员工，请用不同姓名区分');
      if(data.id) {
        const s=staffById(data.id),oldName=s.name;
        Object.assign(s,data);
        if(oldName!==data.name) renameOwner(oldName,data.name);
        audit('update',`员工 · ${data.name}`,oldName!==data.name?`改名：${oldName} → ${data.name}`:`岗位 ${data.role}`);
        toast(oldName!==data.name?'员工档案已更新，相关工作负责人已同步改名':'员工档案已更新');
      } else { db.staff.push({...data,id:uid('s')}); audit('create',`员工 · ${data.name}`,`新增员工档案 · ${data.role}`); toast('员工已添加，可在任务与开发节点中分配工作'); }
    } else if(title.startsWith('交接工作')||title.startsWith('删除员工')) {
      const picks=new FormData(event.target).getAll('pick');
      if(!picks.length) throw new Error('请至少勾选一项要移交的工作');
      const to=data.to,from=data.from;
      if(!to||to===from) throw new Error('请选择一位其他员工接收工作');
      let tasks=0,stages=0,managers=0;
      picks.forEach(item=>{
        const [kind,a,b]=String(item).split(':');
        if(kind==='task'){const t=db.tasks.find(x=>x.id===a);if(t&&t.owner===from){t.owner=to;tasks+=1;}}
        else if(kind==='stage'){const pr=projectById(a),st=pr&&pr.stages[Number(b)];if(st&&st.owner===from){st.owner=to;stages+=1;}}
        else if(kind==='manager'){const pr=projectById(a);if(pr&&pr.manager===from){pr.manager=to;managers+=1;}}
      });
      const removed=data.removeAfter==='1';
      db.handovers.unshift({id:uid('h'),from,to,date:iso(),tasks,stages,managers,note:data.note||'',removed});
      if(removed) db.staff=db.staff.filter(s=>s.id!==data.staffId);
      audit(removed?'delete':'update',`交接 · ${from} → ${to}`,`${tasks} 项任务、${stages} 个项目节点、${managers} 个在管项目`);
      toast(`已把 ${from} 的 ${tasks} 项任务、${stages} 个项目节点移交给 ${to}${removed?'，并删除原员工档案':''}`);
    } else if(title==='新增供应商'||title==='编辑供应商') {
      numberFields(data,['rating']);data.rating=clamp(Number(data.rating)||4,1,5);
      if(db.suppliers.some(s=>s.name===data.name&&s.id!==data.id)) throw new Error('已存在同名供应商');
      if(data.id) Object.assign(supplierById(data.id),data);else db.suppliers.push({...data,id:uid('sup'),createdAt:iso()});
      audit(data.id?'update':'create',`供应商 · ${data.name}`,`合作状态 ${data.cooperation}`);
      toast(data.id?'供应商档案已更新':'供应商已添加');
    } else if(title==='发起采购询价'||title==='编辑询价单') {
      numberFields(data,['quantity','targetPrice']);
      if(data.id) Object.assign(inquiryById(data.id),data);else db.inquiries.push({...data,id:uid('inq'),quotes:[],chosenQuoteId:'',createdAt:iso()});
      audit(data.id?'update':'create',`询价 · ${data.productName}`,`数量 ${data.quantity} 件`);
      toast(data.id?'询价单已更新':'询价单已创建，可在列表发起 1688 询价');
    } else if(title==='新建策划提案'||title==='编辑策划提案') {
      if(data.id) Object.assign(proposalById(data.id),data);else db.proposals.push({...data,id:uid('pro'),createdAt:iso()});
      audit(data.id?'update':'create',`提案 · ${data.title||data.idea}`,`状态 ${data.status}`);
      toast(data.id?'提案已保存':'提案已创建');
    } else if(title==='新建设计方案'||title==='编辑设计方案') {
      if(data.id) Object.assign(designById(data.id),data);else db.designs.push({...data,id:uid('des'),createdAt:iso()});
      audit(data.id?'update':'create',`设计 · ${data.title||data.theme}`,`状态 ${data.status}`);
      toast(data.id?'设计方案已保存':'设计方案已创建');
    }
    save();render();if(!title.startsWith('更新节点')&&title!=='登记项目回款')closeModal();
  } catch(error) { toast(error.message,true); }
}

function openReminders() {
  const reminders=getReminders();
  $('#reminderSummary').innerHTML=`<div><strong>${reminders.filter(r=>r.level==='red').length}</strong><small>延期 / 风险</small></div><div><strong>${reminders.filter(r=>r.kind==='task').length}</strong><small>任务提醒</small></div><div><strong>${reminders.filter(r=>['stock','credit','invoice'].includes(r.kind)).length}</strong><small>经营提醒</small></div>`;
  const groups=[['project','项目节点'],['task','工作任务'],['stock','库存预警'],['credit','授信风险'],['invoice','开票事项']];
  $('#reminderList').innerHTML=groups.map(([kind,label])=>{const items=reminders.filter(r=>r.kind===kind);return items.length?`<h4 class="reminder-group-title">${label} · ${items.length}</h4>${items.map(r=>`<div class="reminder-item"><span class="reminder-item-icon ${r.level==='red'?'red':''}">${icon(r.icon)}</span><div><strong>${esc(r.title)}</strong><p>${esc(r.desc)}</p><button data-action="reminder-go" data-page="${r.page}" data-id="${r.id}">前往处理 ${icon('arrow')}</button></div></div>`).join('')}`:''}).join('')||emptyState('暂无提醒','业务运行状态良好');
  $('#drawerMask').classList.add('show');$('#notificationDrawer').classList.add('show');
}
function closeDrawer() {$('#drawerMask').classList.remove('show');$('#notificationDrawer').classList.remove('show');}

function exportCSV(type) {
  let rows=[],name=type;
  if(type==='clients'){name='客户档案';rows=[['客户姓名','单位','联系方式','开发需求','费用预算','付款方式','是否授信','授信额度','已用额度','剩余额度'],...db.clients.map(c=>[c.name,c.company,c.phone,c.needs,c.budget,c.payment,c.credit?'是':'否',c.creditLimit,c.creditUsed,c.creditLimit-c.creditUsed])];}
  else if(type==='products'){name='产品与成本';rows=[['产品编号','名称','类型','材质','计划数量','设计费','打样费','开模费','采购单价','综合成本','零售价','毛利率','进货数','出货数','实时库存'],...db.products.map(p=>[p.code,p.name,p.type,p.material,p.quantity,p.designFee,p.sampleFee,p.moldFee,p.unitCost,productCost(p).toFixed(2),p.retail,productMargin(p).toFixed(2)+'%',movementTotal(p.id,'in'),movementTotal(p.id,'out'),stockOf(p.id)])];}
  else if(type==='projects'){name='项目开发进度';rows=[['项目编号','项目名称','客户','负责人','合同额','已回款','交付日期','项目状态','整体进度','阶段','计划时间','实际时间','阶段负责人','阶段状态'],...db.projects.flatMap(p=>p.stages.map(s=>[p.code,p.name,clientById(p.clientId)?.company,p.manager,p.amount,p.received,p.deadline,projectStatus(p),projectProgress(p)+'%',s.name,s.plan,s.actual,s.owner,s.status]))];}
  else if(type==='movements'){name='库存出入库流水';rows=[['流水号','类型','产品编号','产品名称','数量','时间','经办人','关联项目','备注'],...db.movements.map(m=>[m.id,m.type==='in'?'入库':'出库',productById(m.productId)?.code,productById(m.productId)?.name,m.quantity,m.date,m.operator,projectById(m.projectId)?.name,m.note])];}
  else if(type==='staff'){name='员工档案';rows=[['姓名','岗位','联系方式','在职状态','入职日期','待办任务','逾期任务','项目节点','在管项目','备注'],...db.staff.map(s=>{const w=staffWorkload(s.name);return [s.name,s.role,s.phone,s.status,s.joinedAt,w.tasks.length,w.overdue,w.stages.length,w.managed.length,s.note]})];}
  else if(type==='logs'){name='操作记录';rows=[['时间','操作人','角色','动作','对象','说明'],...(ui.logs||[]).map(l=>[logTime(l.at),l.actor,ROLE_LABEL[l.role]||l.role,ACTION_LABEL[l.action]||l.action,l.target,l.detail])];}
  else if(type==='suppliers'){name='供应商档案';rows=[['供应商名称','主营品类','联系人','联系电话','邮箱','地址','合作评分','合作状态','备注'],...db.suppliers.map(s=>[s.name,s.category,s.contact,s.phone,s.email,s.address,s.rating,s.cooperation,s.note])];}
  else if(type==='inquiries'){name='采购询价';rows=[['标题','产品名称','规格','数量','目标单价','截止日期','状态','定标供应商','定标单价'],...db.inquiries.map(q=>{const c=(q.quotes||[]).find(x=>x.id===q.chosenQuoteId);return [q.title,q.productName,q.spec,q.quantity,q.targetPrice,q.deadline,q.status,c?c.supplierName:'',c?c.price:'']})];}
  else if(type==='proposals'){name='策划提案';rows=[['标题','创意灵感','文化元素','目标人群','价格带','销售渠道','预算','风格','状态','提案内容'],...db.proposals.map(p=>[p.title,p.idea,p.culture,p.audience,p.priceBand,p.channel,p.budget,p.style,p.status,p.content])];}
  else if(type==='designs'){name='设计方案';rows=[['标题','产品类型','设计主题','风格','色彩','材质','目标人群','规格','状态','关联提案','设计内容'],...db.designs.map(d=>[d.title,d.type,d.theme,d.style,d.color,d.material,d.audience,d.spec,d.status,proposalById(d.proposalId)?.title||'',d.content])];}
  else {name='经营数据简报';rows=[['指标','数值'],['项目总数',db.projects.length],['进行中项目',db.projects.filter(p=>p.status!=='已完成').length],['合同总额',db.projects.reduce((s,p)=>s+p.amount,0)],['累计回款',db.projects.reduce((s,p)=>s+p.received,0)],['实时库存',db.products.reduce((s,p)=>s+stockOf(p.id),0)],['待办任务',db.tasks.filter(t=>t.status!=='已完成').length]];}
  const csv='\ufeff'+rows.map(row=>row.map(cell=>`"${String(cell??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`造物集_${name}_${iso()}.csv`;a.click();URL.revokeObjectURL(url);toast(`${name}已导出为 CSV 文件`);
}

function globalSearch(query) {
  const box=$('#searchResults');
  if(!query.trim()){box.classList.remove('show');return;}
  const q=query.toLowerCase();
  const results=[
    ...db.clients.filter(c=>`${c.company}${c.name}${c.phone}`.toLowerCase().includes(q)).map(c=>({page:'clients',id:c.id,title:c.company,sub:`客户 · ${c.name} · ${c.phone}`,icon:'users'})),
    ...db.products.filter(p=>`${p.name}${p.code}${p.type}`.toLowerCase().includes(q)).map(p=>({page:'products',id:p.id,title:p.name,sub:`产品 · ${p.code} · 库存 ${stockOf(p.id)}`,icon:'box'})),
    ...db.projects.filter(p=>`${p.name}${p.code}`.toLowerCase().includes(q)).map(p=>({page:'projects',id:p.id,title:p.name,sub:`项目 · ${p.code} · ${projectProgress(p)}%`,icon:'route'})),
    ...db.staff.filter(s=>`${s.name}${s.role}${s.phone||''}`.toLowerCase().includes(q)).map(s=>({page:'staff',id:s.id,title:s.name,sub:`员工 · ${s.role||'未填岗位'}${s.phone?` · ${s.phone}`:''}`,icon:'users'})),
    ...db.suppliers.filter(s=>`${s.name}${s.category}${s.contact||''}`.toLowerCase().includes(q)).map(s=>({page:'suppliers',id:s.id,title:s.name,sub:`供应商 · ${s.category||'未填品类'}`,icon:'truck'})),
    ...db.proposals.filter(p=>`${p.title||''}${p.idea||''}${p.culture||''}`.toLowerCase().includes(q)).map(p=>({page:'proposals',id:p.id,title:p.title||p.idea,sub:`策划提案 · ${p.status||'草稿'}`,icon:'bulb'}))
  ].slice(0,8);
  box.innerHTML=results.length?results.map(r=>`<button class="search-result" data-action="search-go" data-page="${r.page}" data-id="${r.id}"><span>${icon(r.icon)}</span><div><strong>${esc(r.title)}</strong><small>${esc(r.sub)}</small></div></button>`).join(''):'<div class="search-empty">未找到相关客户、产品或项目</div>';
  box.classList.add('show');
}

// 全局交互：统一事件委托，确保动态页面上的按钮始终可用。
const WRITE_ACTIONS = new Set(['add-client','edit-client','add-product','edit-product','add-project','edit-project',
  'edit-stage','add-task','add-staff','edit-staff','handover-staff','remove-staff','confirm-remove-staff',
  'toggle-staff','add-movement','add-invoice','add-payment','load-demo','add-member','reset-member','toggle-member','remove-member','confirm-remove-member',
  'add-supplier','edit-supplier','remove-supplier','confirm-remove-supplier',
  'add-inquiry','edit-inquiry','run-inquiry','choose-quote','remove-inquiry','confirm-remove-inquiry',
  'add-proposal','edit-proposal','remove-proposal','confirm-remove-proposal',
  'add-design','edit-design','remove-design','confirm-remove-design']);

document.addEventListener('click',event=>{
  const nav=event.target.closest('[data-nav]');if(nav){navigate(nav.dataset.nav);return;}
  const close=event.target.closest('[data-close]');if(close){close.dataset.close==='modal'?closeModal():closeDrawer();return;}
  const el=event.target.closest('[data-action]');if(!el)return;
  const {action,id}=el.dataset;

  // 只读员工只能查看，写操作在这里统一兜底拦截
  if(WRITE_ACTIONS.has(action) && !canEdit()){
    toast('当前为只读员工账号，仅可更新自己负责的任务进度', true);
    return;
  }
  if(['add-member','reset-member','toggle-member','remove-member','confirm-remove-member'].includes(action) && !canManageAccounts()){
    toast('只有企业管理员可以管理登录账号', true);
    return;
  }

  if(action==='add-client')openClientForm();  if(action==='edit-client')openClientForm(id);
  if(action==='view-client'){openClientDetail(id);}
  if(action==='add-product')openProductForm();
  if(action==='edit-product')openProductForm(id);
  if(action==='add-project')openProjectForm();
  if(action==='edit-project')openProjectForm(id);
  if(action==='view-project')openProjectDetail(id);
  if(action==='edit-stage')openStageForm(id,el.dataset.stage);
  if(action==='add-task')openTaskForm();
  if(action==='edit-task')openTaskForm(id);
  if(action==='add-staff')openStaffForm();
  if(action==='edit-staff')openStaffForm(id);
  if(action==='handover-staff')openHandoverForm(id);
  if(action==='remove-staff')openStaffRemove(id);
  if(action==='confirm-remove-staff'){removeStaff(id);closeModal();}
  if(action==='toggle-staff'){const s=staffById(id);if(s){s.status=s.status==='停用'?'在职':'停用';audit('update',`员工 · ${s.name}`,`状态改为${s.status}`);save();render();toast(`${s.name} 已设为${s.status}`);}}
  if(action==='add-member')openMemberForm(id);
  if(action==='reset-member')openMemberPassword(id);
  if(action==='toggle-member')toggleMember(id);
  if(action==='remove-member')openMemberRemove(id);
  if(action==='confirm-remove-member')removeMember(id);
  if(action==='add-movement')openMovementForm(id,el.dataset.type||'in');
  if(action==='add-invoice')openInvoiceForm(id);
  if(action==='add-payment')openPaymentForm(id);
  if(action==='add-supplier')openSupplierForm();
  if(action==='edit-supplier')openSupplierForm(id);
  if(action==='remove-supplier')openConfirm({title:'删除供应商',subtitle:supplierById(id)?.name,text:'确认删除该供应商档案？删除后不可恢复。',label:'确认删除',action:'confirm-remove-supplier',id,danger:true});
  if(action==='confirm-remove-supplier'){db.suppliers=db.suppliers.filter(s=>s.id!==id);audit('delete','供应商','删除供应商档案');save();render();closeModal();toast('供应商已删除');}
  if(action==='add-inquiry')openInquiryForm();
  if(action==='edit-inquiry')openInquiryForm(id);
  if(action==='run-inquiry')runInquiry1688(id);
  if(action==='choose-quote')chooseQuote(id,el.dataset.quote);
  if(action==='remove-inquiry')openConfirm({title:'删除询价单',subtitle:inquiryById(id)?.productName,text:'确认删除该询价单？删除后不可恢复。',label:'确认删除',action:'confirm-remove-inquiry',id,danger:true});
  if(action==='confirm-remove-inquiry'){db.inquiries=db.inquiries.filter(q=>q.id!==id);save();render();closeModal();toast('询价单已删除');}
  if(action==='add-proposal')openProposalForm();
  if(action==='edit-proposal')openProposalForm(id);
  if(action==='view-proposal')viewProposal(id);
  if(action==='remove-proposal')openConfirm({title:'删除策划提案',subtitle:proposalById(id)?.title,text:'确认删除该策划提案？删除后不可恢复。',label:'确认删除',action:'confirm-remove-proposal',id,danger:true});
  if(action==='confirm-remove-proposal'){db.proposals=db.proposals.filter(p=>p.id!==id);save();render();closeModal();toast('策划提案已删除');}
  if(action==='add-design')openDesignForm();
  if(action==='edit-design')openDesignForm(id);
  if(action==='view-design')viewDesign(id);
  if(action==='remove-design')openConfirm({title:'删除设计方案',subtitle:designById(id)?.title,text:'确认删除该设计方案？删除后不可恢复。',label:'确认删除',action:'confirm-remove-design',id,danger:true});
  if(action==='confirm-remove-design'){db.designs=db.designs.filter(d=>d.id!==id);save();render();closeModal();toast('设计方案已删除');}
  if(action==='open-reminders')openReminders();
  if(action==='load-demo'){db=normalizeDb(structuredClone(seed));audit('create','示例数据','载入整套示例数据');save();render();toast('已载入示例数据，可直接修改或清空');}
  if(action==='task-view'){ui.taskView=el.dataset.view;render();}
  if(action==='inventory-tab'){ui.inventoryTab=el.dataset.tab;ui.filters.inventory={};render();}
  if(action==='export')exportCSV(el.dataset.type||ui.page);
  if(action==='reload-logs'){renderLogsReload();}
  if(action==='account-center')openAccountPanel();
  if(action==='change-password')openChangePassword();
  if(action==='edit-contact')openContactForm();
  if(action==='switch-account')switchAccount();
  if(action==='logout-confirm')confirmLogout();
  if(action==='confirm-logout')logout();
  if(action==='reminder-go'){closeDrawer();navigate(el.dataset.page);if(el.dataset.page==='projects')setTimeout(()=>openProjectDetail(id),100);if(el.dataset.page==='clients')setTimeout(()=>openClientDetail(id),100);}
  if(action==='search-go'){$('#searchResults').classList.remove('show');$('#globalSearch').value='';navigate(el.dataset.page);if(el.dataset.page==='projects')setTimeout(()=>openProjectDetail(id),100);if(el.dataset.page==='clients')setTimeout(()=>openClientDetail(id),100);if(el.dataset.page==='products')setTimeout(()=>openProductForm(id),100);if(el.dataset.page==='staff')setTimeout(()=>openStaffForm(id),100);if(el.dataset.page==='suppliers')setTimeout(()=>openSupplierForm(id),100);if(el.dataset.page==='proposals')setTimeout(()=>viewProposal(id),100);}
});

document.addEventListener('input',event=>{
  const t=event.target;
  if(t.id==='globalSearch')globalSearch(t.value);
  if(t.dataset.filterSearch){const page=t.dataset.filterSearch;ui.filters[page]={...(ui.filters[page]||{}),search:t.value};clearTimeout(window.filterTimer);window.filterTimer=setTimeout(()=>{
    if(page==='logs'){ loadLogs().then(()=>{ if(ui.page==='logs') render(); }); }
    else render();
    const input=$(`[data-filter-search="${page}"]`);if(input){input.focus();input.setSelectionRange(input.value.length,input.value.length);}
  },180);}
  if(t.closest('#businessForm')&&$('#modalTitle').textContent.includes('产品')) {
    const d=formObject($('#businessForm'));numberFields(d,['designFee','sampleFee','moldFee','quantity','unitCost','retail','discount']);const cost=productCost(d);if($('#calcCost')){$('#calcCost').textContent=money(cost);$('#calcMargin').textContent=`${productMargin(d).toFixed(1)}%`;$('#calcDiscountMargin').textContent=`${((d.retail*d.discount-cost)/(d.retail*d.discount||1)*100).toFixed(1)}%`;}
  }
});
document.addEventListener('change',event=>{
  const t=event.target;
  if(t.dataset.filterKey){ui.filters[t.dataset.filterPage]={...(ui.filters[t.dataset.filterPage]||{}),[t.dataset.filterKey]:t.value};
    if(t.dataset.filterPage==='logs'){ loadLogs().then(()=>{ if(ui.page==='logs') render(); }); } else render();
  }
  if(t.name==='productId'&&t.closest('#businessForm')&&$('#modalTitle').textContent==='出入库登记')$('#availableStock').textContent=`${stockOf(t.value)} 件`;
});
// 表单在打开弹窗时直接绑定 submit，避免原生提交导致页面刷新。
$('#quickAddBtn').addEventListener('click',()=>openProjectForm());
$('#notificationBtn').addEventListener('click',openReminders);
$('#exportBtn').addEventListener('click',()=>exportCSV(ui.page==='inventory'?'movements':ui.page));
$('#drawerMask').addEventListener('click',closeDrawer);
$('#modalMask').addEventListener('click',e=>{if(e.target===$('#modalMask'))closeModal();});
$('#menuToggle').addEventListener('click',()=>{$('#sidebar').classList.add('show');$('#mobileMask').classList.add('show');});
$('#mobileMask').addEventListener('click',()=>{$('#sidebar').classList.remove('show');$('#mobileMask').classList.remove('show');});
$('#profileBtn').addEventListener('click',openAccountPanel);
const logoutBtn = $('#logoutBtn'); if (logoutBtn) logoutBtn.addEventListener('click', confirmLogout);
const mLogoutBtn = $('#mLogoutBtn'); if (mLogoutBtn) mLogoutBtn.addEventListener('click', confirmLogout);
document.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#globalSearch').focus();}
  if(event.key==='Escape'){closeModal();closeDrawer();$('#searchResults').classList.remove('show');}
});
document.addEventListener('click',event=>{if(!event.target.closest('.global-search'))$('#searchResults').classList.remove('show');});

// 初始化：先确认登录态，再拉取本公司数据，最后渲染首屏。
async function bootApp() {
  applyAccountUI();
  try {
    db = normalizeDb(await apiFetch('/api/data'));
  } catch (error) {
    if (error.message.indexOf('登录状态') !== -1) return;
    toast(`加载数据失败：${error.message}`, true);
  }
  await loadMembers();
  applyAccountUI();
  $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  render();
  logView(`页面 · ${PAGE_LABEL[ui.page] || ui.page}`, `以${ROLE_LABEL[roleOf()] || '员工'}身份进入`);
}

if (session && session.token) bootApp();
else goLogin();
