export const DASHBOARD_METRIC_LABELS = ["项目总数", "监控地址数", "交易明细数", "当前余额估值"];

export const dashboardOverviewMetrics = {
  projectTotal: 5,
  activeProjects: 2,
  pausedProjects: 1,
  monitorAddressTotal: 1124,
  todayNewAddresses: 46,
  transactionDetailTotal: 172931,
  todayNewTransactionDetails: 1284,
  balanceEstimate: 2013500,
  majorAssets: "USDT / USDC 为主"
};

export const dashboardFundTrend = [
  { day: "06-23", externalIn: 320000, externalOut: 180000, internalTransfer: 92000 },
  { day: "06-24", externalIn: 410000, externalOut: 260000, internalTransfer: 128000 },
  { day: "06-25", externalIn: 380000, externalOut: 220000, internalTransfer: 116000 },
  { day: "06-26", externalIn: 520000, externalOut: 430000, internalTransfer: 162000 },
  { day: "06-27", externalIn: 460000, externalOut: 390000, internalTransfer: 148000 },
  { day: "06-28", externalIn: 610000, externalOut: 570000, internalTransfer: 211000 },
  { day: "06-29", externalIn: 740000, externalOut: 680000, internalTransfer: 244000 }
];

export const CHAIN_SYNC_STATUS_LABELS = {
  normal: "正常",
  retrying: "重试中",
  abnormal: "异常",
  paused: "暂停"
};

export const chainSyncRows = [
  {
    chain: "TRON",
    status: "normal",
    latestSyncedAt: "刚刚",
    currentBlockHeight: 63290811,
    pendingTasks: 0,
    errorSummary: ""
  },
  {
    chain: "Ethereum",
    status: "retrying",
    latestSyncedAt: "2 分钟前",
    currentBlockHeight: 22671230,
    pendingTasks: 3,
    errorSummary: "RPC timeout，正在第 2 次重试"
  },
  {
    chain: "BSC",
    status: "normal",
    latestSyncedAt: "刚刚",
    currentBlockHeight: 51288902,
    pendingTasks: 0,
    errorSummary: ""
  },
  {
    chain: "Polygon",
    status: "abnormal",
    latestSyncedAt: "18 分钟前",
    currentBlockHeight: 72201333,
    pendingTasks: 7,
    errorSummary: "节点返回 503，需要人工处理"
  },
  {
    chain: "BASE",
    status: "paused",
    latestSyncedAt: "1 小时前",
    currentBlockHeight: 18492301,
    pendingTasks: 0,
    errorSummary: "同步任务已人工暂停"
  }
];

export const riskSummaryItems = [
  { label: "大额交易", value: 38, targetPage: "transactions" },
  { label: "余额清空", value: 12, targetPage: "addresses" },
  { label: "多地址集中转入", value: 9, targetPage: "flow" },
  { label: "多地址集中转出", value: 7, targetPage: "flow" },
  { label: "交易所交互", value: 24, targetPage: "transactions" },
  { label: "风险标签命中", value: 31, targetPage: "tags" }
];

const statisticTypes = [
  "大额交易",
  "新增活跃地址",
  "地址首次使用",
  "地址最后活跃",
  "余额清空",
  "高频交易地址",
  "多地址集中转入",
  "多地址集中转出",
  "交易所交互",
  "多项目交叉地址",
  "风险标签命中"
];

export const STATISTIC_EVENT_TYPES = ["全部统计类型", ...statisticTypes];
export const STATISTIC_EVENT_TIME_RANGES = ["最近 24 小时", "最近 7 天"];

const statisticEventExplorerHosts = {
  TRON: "https://tronscan.org/#/transaction/",
  Ethereum: "https://etherscan.io/tx/",
  BSC: "https://bscscan.com/tx/",
  Polygon: "https://polygonscan.com/tx/",
  BASE: "https://basescan.org/tx/"
};

export function getStatisticEventExplorerUrl(event) {
  const host = statisticEventExplorerHosts[event?.chain] || "https://blockscan.com/tx/";
  return `${host}${event?.txHash || ""}`;
}

export const statisticEventRows = [
  {
    id: "STAT-20260629-001",
    statType: "大额交易",
    project: "东南亚跑分团伙监控",
    chain: "BSC",
    address: "0x8a6f...5D71",
    triggeredAt: "2026-06-29 13:09",
    txHash: "0xb9218c0d7a4e03e7f10",
    amount: "$87.5K",
    addressTags: ["疑似跨链中转", "Bridge"],
    description: "单笔交易金额超过大额阈值。",
    ruleDescription: "交易折算金额 >= $50,000。",
    txDetail: "0x8a6f...5D71 -> 0xBina...Hot / USDT / 87,500",
    recommendation: "建议复核资金去向和交易所归属。",
    within24h: true
  },
  {
    id: "STAT-20260629-002",
    statType: "新增活跃地址",
    project: "博彩平台资金归集分析",
    chain: "TRON",
    address: "TPa8...44c2",
    triggeredAt: "2026-06-29 09:24",
    txHash: "0xtron-new-active-0924",
    amount: "$9.8K",
    addressTags: ["新激活地址", "高频来源"],
    description: "新加入监控地址当日产生交易。",
    ruleDescription: "地址加入监控后 24 小时内出现资金转移。",
    txDetail: "TPa8...44c2 -> TQ9m...sX / USDT / 9,800",
    recommendation: "建议观察该地址后续归集频次。",
    within24h: true
  },
  {
    id: "STAT-20260629-003",
    statType: "地址首次使用",
    project: "疑似交易所出金路径复核",
    chain: "BASE",
    address: "0x2d9F...C91a",
    triggeredAt: "2026-06-29 08:42",
    txHash: "0xbase-first-0842",
    amount: "$3.2K",
    addressTags: ["新激活地址"],
    description: "地址首次发生链上交易。",
    ruleDescription: "当前地址历史首笔交易被监控命中。",
    txDetail: "0xFresh...88fe -> 0x2d9F...C91a / USDC / 3,200",
    recommendation: "建议确认地址来源是否与项目相关。",
    within24h: true
  },
  {
    id: "STAT-20260629-004",
    statType: "地址最后活跃",
    project: "历史黑产地址归档项目",
    chain: "TRON",
    address: "TArchive...9X",
    triggeredAt: "2026-06-28 23:40",
    txHash: "0xtron-last-active-2340",
    amount: "$1.1K",
    addressTags: ["历史归档"],
    description: "归档地址出现最近一次链上活动。",
    ruleDescription: "超过 30 天未活跃地址再次出现交易。",
    txDetail: "TArchive...9X -> TMix...43aB / USDT / 1,100",
    recommendation: "建议人工判断是否恢复监控。",
    within24h: false
  },
  {
    id: "STAT-20260629-005",
    statType: "余额清空",
    project: "东南亚跑分团伙监控",
    chain: "TRON",
    address: "TQ9m...sX",
    triggeredAt: "2026-06-29 15:42",
    txHash: "0x4ad3f0ef51c7d7b8d7c1aa6d7d7c90dbe91e8",
    amount: "$128.0K",
    addressTags: ["疑似归集地址", "重点监控"],
    description: "地址余额在交易后接近 0。",
    ruleDescription: "交易后余额低于历史余额 1%。",
    txDetail: "TQ9m...sX -> 0x8a6f...5D71 / USDT / 128,000",
    recommendation: "建议复核是否为阶段性清算。",
    within24h: true
  },
  {
    id: "STAT-20260629-006",
    statType: "高频交易地址",
    project: "博彩平台资金归集分析",
    chain: "Polygon",
    address: "0x77e0...7c7B",
    triggeredAt: "2026-06-28 18:20",
    txHash: "0xpoly-highfreq-1820",
    amount: "$6.4K",
    addressTags: ["高频交易地址"],
    description: "短时间内出现多笔小额转入转出。",
    ruleDescription: "15 分钟内交易次数 >= 20。",
    txDetail: "0x77e0...7c7B -> 0xMixer...18A / USDT / 6,400",
    recommendation: "建议结合对手方继续追踪。",
    within24h: false
  },
  {
    id: "STAT-20260629-007",
    statType: "多地址集中转入",
    project: "疑似交易所出金路径复核",
    chain: "Ethereum",
    address: "0x40E2...29ad",
    triggeredAt: "2026-06-28 22:11",
    txHash: "0xe1af9c36a8f402ac",
    amount: "$54.0K",
    addressTags: ["Exchange", "Bridge"],
    description: "短时间内多个地址向同一地址转入。",
    ruleDescription: "30 分钟内 5 个以上地址集中转入同一地址。",
    txDetail: "5 addresses -> 0x40E2...29ad / USDC / 54,000",
    recommendation: "建议识别集中来源是否同属团伙。",
    within24h: false
  },
  {
    id: "STAT-20260629-008",
    statType: "多地址集中转出",
    project: "东南亚跑分团伙监控",
    chain: "BSC",
    address: "0x8a6f...5D71",
    triggeredAt: "2026-06-28 18:32",
    txHash: "0xbsc-fanout-1832",
    amount: "$187.0K",
    addressTags: ["疑似分发", "Contract"],
    description: "同一地址向多个地址集中转出。",
    ruleDescription: "30 分钟内转出到 6 个以上地址。",
    txDetail: "0x8a6f...5D71 -> 6 addresses / USDT / 187,000",
    recommendation: "建议查看资金流路径下游节点。",
    within24h: false
  },
  {
    id: "STAT-20260629-009",
    statType: "交易所交互",
    project: "东南亚跑分团伙监控",
    chain: "BSC",
    address: "0xBina...Hot",
    triggeredAt: "2026-06-29 13:09",
    txHash: "0xbsc-exchange-1309",
    amount: "$87.5K",
    addressTags: ["Exchange", "交易所热钱包"],
    description: "与交易所热钱包发生交易。",
    ruleDescription: "对手方命中 Exchange / VASP 标签。",
    txDetail: "0x8a6f...5D71 -> 0xBina...Hot / USDT / 87,500",
    recommendation: "建议记录疑似出金路径。",
    within24h: true
  },
  {
    id: "STAT-20260629-010",
    statType: "多项目交叉地址",
    project: "博彩平台资金归集分析",
    chain: "TRON",
    address: "TQ9m...sX",
    triggeredAt: "2026-06-29 11:18",
    txHash: "0xtron-cross-project-1118",
    amount: "$22.0K",
    addressTags: ["多项目交叉地址", "疑似归集地址"],
    description: "同一地址命中多个项目。",
    ruleDescription: "地址同时属于 2 个以上项目。",
    txDetail: "TPa8...44c2 -> TQ9m...sX / USDT / 22,000",
    recommendation: "建议合并项目线索或建立关联备注。",
    within24h: true
  },
  {
    id: "STAT-20260629-011",
    statType: "风险标签命中",
    project: "疑似交易所出金路径复核",
    chain: "Ethereum",
    address: "0xOKX...Addr",
    triggeredAt: "2026-06-28 20:15",
    txHash: "0xeth-risk-tag-2015",
    amount: "$15.0K",
    addressTags: ["OKX", "第三方风险标签"],
    description: "地址命中第三方风险标签。",
    ruleDescription: "交易对手方命中高风险或第三方标签。",
    txDetail: "0x40E2...29ad -> 0xOKX...Addr / USDC / 15,000",
    recommendation: "建议人工确认标签可信度。",
    within24h: false
  }
];

export function applyStatisticEventFilters(rows, filters = {}) {
  const statType = filters.statType || STATISTIC_EVENT_TYPES[0];
  const timeRange = filters.timeRange || STATISTIC_EVENT_TIME_RANGES[1];

  return rows.filter((row) => {
    if (statType !== STATISTIC_EVENT_TYPES[0] && row.statType !== statType) return false;
    if (timeRange === "最近 24 小时" && !row.within24h) return false;
    return true;
  });
}
