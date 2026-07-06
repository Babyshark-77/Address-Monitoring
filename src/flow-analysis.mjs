export const DEFAULT_FLOW_FILTERS = {
  project: "东南亚跑分团伙监控",
  seedAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
  direction: "双向",
  hopLevel: "三跳",
  minAmount: 10000,
  timeRange: { start: "2026-06-20", end: "2026-06-29" },
  tagFilters: []
};

export const FLOW_ANALYSIS_TABS = [
  { id: "graph", label: "资金流图谱" },
  { id: "oneHop", label: "一跳关系" },
  { id: "edges", label: "边关系表" },
  { id: "paths", label: "路径列表" },
  { id: "collect", label: "归集分析" },
  { id: "distribute", label: "分发分析" },
  { id: "cashout", label: "出金分析" },
  { id: "commonCounterparties", label: "共同对手方" },
  { id: "crossProject", label: "跨项目交叉" },
  { id: "counterparties", label: "对手方汇总" }
];

export const FLOW_ANALYSIS_EXPORT_OPTIONS = [
  "一跳关系表",
  "边关系表",
  "路径列表",
  "归集分析表",
  "分发分析表",
  "出金分析表",
  "共同对手方表",
  "跨项目交叉表",
  "对手方汇总表"
];

export const flowEdgeRows = [
  {
    id: "EDGE-001",
    txHash: "0xtron-upstream-128k",
    blockTime: "2026-06-29 15:42",
    fromAddress: "TDUkx6v2Q8m3fL9Q72ZxA",
    toAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    fromShort: "TDUk...82xA",
    toShort: "TQ9m...sX",
    direction: "上游",
    hop: "一跳上游",
    chain: "TRON",
    token: "USDT",
    amount: 128000,
    amountUsd: 128000,
    project: "东南亚跑分团伙监控",
    fromTags: ["高频来源", "外部入金地址"],
    toTags: ["疑似归集地址", "重点监控"],
    edgeType: "外部流入",
    pathId: "PATH-FLOW-001",
    pathAddresses: ["TDUkx6v2Q8m3fL9Q72ZxA", "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71", "0xBinanceHotWalletD38c7E1"]
  },
  {
    id: "EDGE-002",
    txHash: "0xtron-upstream-90500",
    blockTime: "2026-06-29 13:16",
    fromAddress: "TPa8dr81A4sC21kP64c2",
    toAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    fromShort: "TPa8...44c2",
    toShort: "TQ9m...sX",
    direction: "上游",
    hop: "一跳上游",
    chain: "TRON",
    token: "USDT",
    amount: 90500,
    amountUsd: 90500,
    project: "东南亚跑分团伙监控",
    fromTags: ["高频交易地址", "外部入金地址"],
    toTags: ["疑似归集地址", "多地址汇入"],
    edgeType: "外部流入",
    pathId: "PATH-FLOW-002",
    pathAddresses: ["TPa8dr81A4sC21kP64c2", "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71"]
  },
  {
    id: "EDGE-003",
    txHash: "0xbsc-seed-distribute-187k",
    blockTime: "2026-06-29 13:09",
    fromAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    toAddress: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
    fromShort: "TQ9m...sX",
    toShort: "0x8a6f...5D71",
    direction: "下游",
    hop: "一跳下游",
    chain: "BSC",
    token: "USDT",
    amount: 187000,
    amountUsd: 187000,
    project: "东南亚跑分团伙监控",
    fromTags: ["疑似归集地址", "重点监控"],
    toTags: ["疑似跨链中转", "Bridge", "Contract"],
    edgeType: "内部互转",
    pathId: "PATH-FLOW-001",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71", "0xBinanceHotWalletD38c7E1"]
  },
  {
    id: "EDGE-004",
    txHash: "0xbsc-binance-cashout-87500",
    blockTime: "2026-06-29 13:09",
    fromAddress: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
    toAddress: "0xBinanceHotWalletD38c7E1",
    fromShort: "0x8a6f...5D71",
    toShort: "0xBina...Hot",
    direction: "下游",
    hop: "二跳",
    chain: "BSC",
    token: "USDT",
    amount: 87500,
    amountUsd: 87500,
    project: "东南亚跑分团伙监控",
    fromTags: ["疑似跨链中转", "疑似分发地址"],
    toTags: ["Exchange", "Binance", "交易所热钱包"],
    edgeType: "交易所出金",
    pathId: "PATH-FLOW-001",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71", "0xBinanceHotWalletD38c7E1"]
  },
  {
    id: "EDGE-005",
    txHash: "0xeth-bridge-hop-116k",
    blockTime: "2026-06-28 22:11",
    fromAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    toAddress: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
    fromShort: "TQ9m...sX",
    toShort: "0x40E2...29ad",
    direction: "下游",
    hop: "一跳下游",
    chain: "Ethereum",
    token: "USDC",
    amount: 116000,
    amountUsd: 116000,
    project: "东南亚跑分团伙监控",
    fromTags: ["疑似归集地址", "重点监控"],
    toTags: ["Bridge", "跨链桥", "跨链中转"],
    edgeType: "跨链桥交互",
    pathId: "PATH-FLOW-003",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad", "0xOKXDepositClusterA91c"]
  },
  {
    id: "EDGE-006",
    txHash: "0xeth-okx-82000",
    blockTime: "2026-06-28 23:02",
    fromAddress: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
    toAddress: "0xOKXDepositClusterA91c",
    fromShort: "0x40E2...29ad",
    toShort: "0xOKX...Depo",
    direction: "下游",
    hop: "二跳",
    chain: "Ethereum",
    token: "USDC",
    amount: 82000,
    amountUsd: 82000,
    project: "东南亚跑分团伙监控",
    fromTags: ["Bridge", "跨链桥"],
    toTags: ["Exchange", "OKX", "交易所充值簇"],
    edgeType: "交易所出金",
    pathId: "PATH-FLOW-003",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad", "0xOKXDepositClusterA91c"]
  },
  {
    id: "EDGE-007",
    txHash: "0xtron-mixer-360k",
    blockTime: "2026-06-28 18:32",
    fromAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    toAddress: "TMixz42p12R3ZaB",
    fromShort: "TQ9m...sX",
    toShort: "TMix...43aB",
    direction: "下游",
    hop: "一跳下游",
    chain: "TRON",
    token: "USDT",
    amount: 360000,
    amountUsd: 360000,
    project: "东南亚跑分团伙监控",
    fromTags: ["疑似归集地址", "重点监控"],
    toTags: ["OTC", "混币器关联", "异常分发"],
    edgeType: "OTC/混币交互",
    pathId: "PATH-FLOW-004",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "TMixz42p12R3ZaB", "0xWashDesk2d8F", "0xOTCDeskA771"]
  },
  {
    id: "EDGE-008",
    txHash: "0xtron-wash-180k",
    blockTime: "2026-06-28 22:06",
    fromAddress: "TMixz42p12R3ZaB",
    toAddress: "0xWashDesk2d8F",
    fromShort: "TMix...43aB",
    toShort: "0xWash...2d8F",
    direction: "下游",
    hop: "二跳",
    chain: "TRON",
    token: "USDT",
    amount: 180000,
    amountUsd: 180000,
    project: "东南亚跑分团伙监控",
    fromTags: ["OTC", "混币器关联"],
    toTags: ["OTC", "清洗中转"],
    edgeType: "OTC 中转",
    pathId: "PATH-FLOW-004",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "TMixz42p12R3ZaB", "0xWashDesk2d8F", "0xOTCDeskA771"]
  },
  {
    id: "EDGE-009",
    txHash: "0xotc-final-95000",
    blockTime: "2026-06-29 10:21",
    fromAddress: "0xWashDesk2d8F",
    toAddress: "0xOTCDeskA771",
    fromShort: "0xWash...2d8F",
    toShort: "0xOTC...A771",
    direction: "下游",
    hop: "三跳",
    chain: "TRON",
    token: "USDT",
    amount: 95000,
    amountUsd: 95000,
    project: "东南亚跑分团伙监控",
    fromTags: ["OTC", "清洗中转"],
    toTags: ["OTC", "场外出金"],
    edgeType: "OTC 出金",
    pathId: "PATH-FLOW-004",
    pathAddresses: ["TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "TMixz42p12R3ZaB", "0xWashDesk2d8F", "0xOTCDeskA771"]
  },
  {
    id: "EDGE-010",
    txHash: "0xtron-second-upstream-52000",
    blockTime: "2026-06-27 09:16",
    fromAddress: "TSourceClusterA91",
    toAddress: "TDUkx6v2Q8m3fL9Q72ZxA",
    fromShort: "TSource...A91",
    toShort: "TDUk...82xA",
    direction: "上游",
    hop: "二跳",
    chain: "TRON",
    token: "USDT",
    amount: 52000,
    amountUsd: 52000,
    project: "东南亚跑分团伙监控",
    fromTags: ["新增活跃地址", "高频来源"],
    toTags: ["高频来源", "外部入金地址"],
    edgeType: "上游来源扩展",
    pathId: "PATH-FLOW-002",
    pathAddresses: ["TSourceClusterA91", "TDUkx6v2Q8m3fL9Q72ZxA", "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX"]
  }
];

export const oneHopRows = [
  { id: "ONE-001", direction: "上游", counterparty: "TDUk...82xA", chain: "TRON", token: "USDT", amount: 128000, txCount: 18, tags: ["高频来源"], evidenceTx: "0xtron-upstream-128k" },
  { id: "ONE-002", direction: "上游", counterparty: "TPa8...44c2", chain: "TRON", token: "USDT", amount: 90500, txCount: 12, tags: ["高频交易地址"], evidenceTx: "0xtron-upstream-90500" },
  { id: "ONE-003", direction: "下游", counterparty: "0x8a6f...5D71", chain: "BSC", token: "USDT", amount: 187000, txCount: 6, tags: ["疑似跨链中转", "Bridge"], evidenceTx: "0xbsc-seed-distribute-187k" },
  { id: "ONE-004", direction: "下游", counterparty: "TMix...43aB", chain: "TRON", token: "USDT", amount: 360000, txCount: 1, tags: ["OTC", "异常分发"], evidenceTx: "0xtron-mixer-360k" }
];

export const pathRows = [
  {
    id: "PATH-FLOW-001",
    path: ["TDUk...82xA", "TQ9m...sX", "0x8a6f...5D71", "0xBina...Hot"],
    project: "东南亚跑分团伙监控",
    hopLevel: "三跳",
    pathType: "归集后交易所出金",
    endpointType: "交易所",
    chain: "TRON / BSC",
    token: "USDT",
    amount: 128000,
    txCount: 26,
    relatedTxHashes: ["0xtron-upstream-128k", "0xbsc-seed-distribute-187k", "0xbsc-binance-cashout-87500"],
    tags: ["多地址归集", "疑似分发", "Exchange"]
  },
  {
    id: "PATH-FLOW-003",
    path: ["TQ9m...sX", "0x40E2...29ad", "0xOKX...Depo"],
    project: "东南亚跑分团伙监控",
    hopLevel: "二跳",
    pathType: "跨链桥后出金",
    endpointType: "跨链桥",
    chain: "Ethereum",
    token: "USDC",
    amount: 116000,
    txCount: 8,
    relatedTxHashes: ["0xeth-bridge-hop-116k", "0xeth-okx-82000"],
    tags: ["Bridge", "Exchange"]
  },
  {
    id: "PATH-FLOW-004",
    path: ["TQ9m...sX", "TMix...43aB", "0xWash...2d8F", "0xOTC...A771"],
    project: "东南亚跑分团伙监控",
    hopLevel: "三跳",
    pathType: "OTC/混币出金",
    endpointType: "OTC",
    chain: "TRON",
    token: "USDT",
    amount: 360000,
    txCount: 14,
    relatedTxHashes: ["0xtron-mixer-360k", "0xtron-wash-180k", "0xotc-final-95000"],
    tags: ["OTC", "混币器关联"]
  }
];

export const collectCandidateRows = [
  { id: "COL-001", address: "TQ9m...sX", chain: "TRON", tags: ["疑似归集地址", "多地址集中转入"], sourceAddressCount: 18, sourceProjectCount: 2, amount: 2470000, txCount: 1286, confidence: "中 68%", evidenceTx: "0xtron-upstream-128k" },
  { id: "COL-002", address: "TV8h...2pL", chain: "TRON", tags: ["归集复核", "待观察"], sourceAddressCount: 9, sourceProjectCount: 1, amount: 682000, txCount: 314, confidence: "待复核", evidenceTx: "0xtron-upstream-90500" }
];

export const distributeCandidateRows = [
  { id: "DIS-001", address: "0x8a6f...5D71", chain: "BSC", tags: ["疑似分发", "多地址集中转出"], downstreamAddressCount: 9, downstreamProjectCount: 2, amount: 1930000, txCount: 742, confidence: "中 73%", evidenceTx: "0xbsc-seed-distribute-187k" },
  { id: "DIS-002", address: "TMix...43aB", chain: "TRON", tags: ["异常分发", "OTC"], downstreamAddressCount: 5, downstreamProjectCount: 0, amount: 360000, txCount: 12, confidence: "待复核", evidenceTx: "0xtron-mixer-360k" }
];

export const cashoutCandidateRows = [
  { id: "CASH-001", address: "0xBina...Hot", chain: "BSC", type: "交易所", tags: ["Binance", "Exchange"], amount: 87500, txCount: 11, confidence: "高 92%", source: "第三方标签库", evidenceTx: "0xbsc-binance-cashout-87500" },
  { id: "CASH-002", address: "0xOKX...Depo", chain: "Ethereum", type: "交易所", tags: ["OKX", "Exchange"], amount: 82000, txCount: 3, confidence: "高 89%", source: "第三方标签库", evidenceTx: "0xeth-okx-82000" },
  { id: "CASH-003", address: "0xOTC...A771", chain: "TRON", type: "OTC", tags: ["OTC", "场外出金"], amount: 95000, txCount: 2, confidence: "中 76%", source: "行为模式", evidenceTx: "0xotc-final-95000" }
];

export const commonCounterpartyRows = [
  { id: "COMMON-001", address: "0xBina...Hot", chain: "BSC", projects: ["东南亚跑分团伙监控", "博彩平台资金归集分析"], relatedAddressCount: 3, amount: 87500, tags: ["Exchange"], evidenceTx: "0xbsc-binance-cashout-87500" },
  { id: "COMMON-002", address: "0x40E2...29ad", chain: "Ethereum", projects: ["东南亚跑分团伙监控", "疑似交易所出金路径复核"], relatedAddressCount: 2, amount: 116000, tags: ["Bridge"], evidenceTx: "0xeth-bridge-hop-116k" }
];

export const crossProjectRows = [
  { id: "CROSS-001", address: "TQ9m...sX", chain: "TRON", projects: ["东南亚跑分团伙监控", "博彩平台资金归集分析"], globalTags: ["高频交易地址"], projectTags: ["疑似归集地址", "资金出口地址"], amount: 2468000, evidenceTx: "0xtron-upstream-128k" },
  { id: "CROSS-002", address: "0x77e0...7c7B", chain: "Polygon", projects: ["博彩平台资金归集分析", "历史黑产地址归档项目"], globalTags: ["Phishing"], projectTags: ["疑似分发地址", "历史关联地址"], amount: 438000, evidenceTx: "0xpoly-cross-project" }
];

export const counterpartyRows = [
  { id: "CP-001", address: "0xBina...Hot", chain: "BSC", type: "交易所", direction: "仅流出", tags: ["Exchange", "出金通道"], amount: 87500, txCount: 11, evidenceTx: "0xbsc-binance-cashout-87500" },
  { id: "CP-002", address: "0x40E2...29ad", chain: "Ethereum", type: "Bridge", direction: "双向", tags: ["Bridge", "跨链中转"], amount: 116000, txCount: 8, evidenceTx: "0xeth-bridge-hop-116k" },
  { id: "CP-003", address: "0xOTC...A771", chain: "TRON", type: "OTC", direction: "仅流出", tags: ["OTC", "场外出金"], amount: 95000, txCount: 2, evidenceTx: "0xotc-final-95000" }
];

const hopRank = {
  "一跳上游": 1,
  "一跳下游": 1,
  "二跳": 2,
  "三跳": 3
};

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function dayOf(value) {
  return String(value || "").slice(0, 10);
}

function hopAllowed(rowHop, hopLevel) {
  const maxHop = hopLevel === "一跳" ? 1 : hopLevel === "二跳" ? 2 : 3;
  return (hopRank[rowHop] || 0) <= maxHop;
}

function seedMatches(row, seedAddress) {
  const seed = normalize(seedAddress);
  if (!seed) return true;
  return [row.fromAddress, row.toAddress, row.fromShort, row.toShort, ...(row.pathAddresses || [])]
    .some((item) => normalize(item) === seed || normalize(item).includes(seed) || seed.includes(normalize(item)));
}

function seedCandidateMatches(seed, ...values) {
  return values
    .map(normalize)
    .filter(Boolean)
    .some((value) => value === seed || value.includes(seed) || seed.includes(value));
}

function resolveCanonicalSeedAddress(seedAddress, edges = []) {
  const seed = normalize(seedAddress);
  if (!seed) return seedAddress;
  for (const edge of edges) {
    if (seedCandidateMatches(seed, edge.fromAddress, edge.fromShort)) return edge.fromAddress;
    if (seedCandidateMatches(seed, edge.toAddress, edge.toShort)) return edge.toAddress;
    const pathAddress = (edge.pathAddresses || []).find((address) => seedCandidateMatches(seed, address));
    if (pathAddress) return pathAddress;
  }
  return seedAddress;
}

function nodeId(address) {
  return `node:${address}`;
}

function cleanItems(items = []) {
  return [...new Set(items.filter((item) => item !== undefined && item !== null && String(item).trim() !== ""))];
}

function detailValue(value) {
  if (Array.isArray(value)) return cleanItems(value).length ? cleanItems(value).join(" / ") : "-";
  if (value === undefined || value === null || value === "") return "-";
  return String(value);
}

function amountValue(value, token = "") {
  if (value === undefined || value === null || value === "") return "-";
  const amount = Number(value);
  const formatted = Number.isFinite(amount) ? amount.toLocaleString("en-US") : String(value);
  return token ? `${formatted} ${token}` : formatted;
}

function buildDetailField(label, value, options = {}) {
  return { label, value: detailValue(value), ...options };
}

function inferNodeLayer(address, seedAddress, edges) {
  if (address === seedAddress) return "seed";
  if (edges.some((edge) => edge.direction === "上游" && [edge.fromAddress, edge.toAddress].includes(address))) return "upstream";
  return "downstream";
}

function inferNodeRole(node) {
  if (node.layer === "seed") return "起点地址";
  if (node.layer === "upstream") return node.totalIn > 0 && node.totalOut > 0 ? "上游中转" : "上游地址";
  if (node.totalIn > 0 && node.totalOut > 0) return "下游中转";
  return "下游终点";
}

function sortGraphNodes(left, right) {
  const hopDiff = (left.hopRank || 0) - (right.hopRank || 0);
  if (hopDiff !== 0) return hopDiff;
  const amountDiff = (right.totalIn + right.totalOut) - (left.totalIn + left.totalOut);
  if (amountDiff !== 0) return amountDiff;
  return left.address.localeCompare(right.address);
}

export function filterFlowAnalysisEdges(filters = {}) {
  const merged = { ...DEFAULT_FLOW_FILTERS, ...filters };
  const tagFilters = Array.isArray(merged.tagFilters) ? merged.tagFilters.filter(Boolean) : [];
  return flowEdgeRows.filter((row) => {
    if (merged.project && merged.project !== "全部项目" && row.project !== merged.project) return false;
    if (!seedMatches(row, merged.seedAddress)) return false;
    if (merged.direction && merged.direction !== "双向" && row.direction !== merged.direction) return false;
    if (!hopAllowed(row.hop, merged.hopLevel || DEFAULT_FLOW_FILTERS.hopLevel)) return false;
    if (merged.minAmount && row.amount < Number(merged.minAmount)) return false;
    const day = dayOf(row.blockTime);
    if (merged.timeRange?.start && day < merged.timeRange.start) return false;
    if (merged.timeRange?.end && day > merged.timeRange.end) return false;
    if (tagFilters.length > 0) {
      const tags = new Set([...row.fromTags, ...row.toTags, row.edgeType].filter(Boolean));
      if (!tagFilters.some((tag) => tags.has(tag))) return false;
    }
    return true;
  });
}

export function buildFlowAnalysisGraph(filters = {}) {
  const merged = { ...DEFAULT_FLOW_FILTERS, ...filters };
  const edges = filterFlowAnalysisEdges(merged);
  const canonicalSeedAddress = resolveCanonicalSeedAddress(merged.seedAddress, edges);
  const nodeMap = new Map();

  const ensureNode = (address) => {
    const id = nodeId(address);
    if (!nodeMap.has(id)) {
      const layer = inferNodeLayer(address, canonicalSeedAddress, edges);
      nodeMap.set(id, {
        id,
        address,
        shortAddress: address,
        role: "",
        layer,
        chains: new Set(),
        tags: new Set(),
        totalIn: 0,
        totalOut: 0,
        txCount: 0,
        relatedEdgeIds: [],
        pathIds: new Set(),
        hopLabels: new Set(),
        hopRank: 99
      });
    }
    return nodeMap.get(id);
  };

  const graphEdges = edges.map((row) => {
    const fromNode = ensureNode(row.fromAddress);
    const toNode = ensureNode(row.toAddress);
    const rank = hopRank[row.hop] || 99;

    fromNode.shortAddress = row.fromShort || fromNode.shortAddress;
    toNode.shortAddress = row.toShort || toNode.shortAddress;
    fromNode.chains.add(row.chain);
    toNode.chains.add(row.chain);
    row.fromTags.forEach((tag) => fromNode.tags.add(tag));
    row.toTags.forEach((tag) => toNode.tags.add(tag));
    fromNode.totalOut += Number(row.amountUsd || row.amount || 0);
    toNode.totalIn += Number(row.amountUsd || row.amount || 0);
    fromNode.relatedEdgeIds.push(row.id);
    toNode.relatedEdgeIds.push(row.id);
    fromNode.pathIds.add(row.pathId);
    toNode.pathIds.add(row.pathId);
    fromNode.hopLabels.add(row.hop);
    toNode.hopLabels.add(row.hop);
    fromNode.hopRank = Math.min(fromNode.hopRank, rank);
    toNode.hopRank = Math.min(toNode.hopRank, rank);

    return {
      ...row,
      fromNodeId: fromNode.id,
      toNodeId: toNode.id,
      layer: row.direction === "上游" ? "upstream" : "downstream",
      amountDisplay: amountValue(row.amount, row.token),
      nodeIds: [fromNode.id, toNode.id]
    };
  });

  const nodes = [...nodeMap.values()].map((node) => {
    const normalized = {
      ...node,
      chains: cleanItems([...node.chains]),
      tags: cleanItems([...node.tags]),
      relatedEdgeIds: cleanItems(node.relatedEdgeIds),
      pathIds: cleanItems([...node.pathIds]),
      hopLabels: cleanItems([...node.hopLabels]),
      txCount: cleanItems(node.relatedEdgeIds).length
    };
    return { ...normalized, role: inferNodeRole(normalized) };
  });

  const pathIdSet = new Set(graphEdges.map((edge) => edge.pathId).filter(Boolean));
  const paths = [...pathIdSet].map((pathId) => {
    const row = pathRows.find((item) => item.id === pathId);
    const relatedEdges = graphEdges.filter((edge) => edge.pathId === pathId);
    const relatedTxHashes = row?.relatedTxHashes || relatedEdges.map((edge) => edge.txHash);
    const nodeIds = cleanItems(relatedEdges.flatMap((edge) => edge.nodeIds));
    return {
      id: pathId,
      path: row?.path || cleanItems(relatedEdges.flatMap((edge) => [edge.fromShort || edge.fromAddress, edge.toShort || edge.toAddress])),
      hopLevel: row?.hopLevel || relatedEdges.at(-1)?.hop,
      pathType: row?.pathType || "-",
      endpointType: row?.endpointType || "-",
      chain: row?.chain || cleanItems(relatedEdges.map((edge) => edge.chain)).join(" / "),
      token: row?.token || cleanItems(relatedEdges.map((edge) => edge.token)).join(" / "),
      amount: row?.amount ?? relatedEdges.reduce((sum, edge) => sum + Number(edge.amountUsd || edge.amount || 0), 0),
      txCount: row?.txCount ?? relatedEdges.length,
      relatedTxHashes,
      relatedEdgeIds: relatedEdges.map((edge) => edge.id),
      nodeIds,
      tags: row?.tags || []
    };
  });

  const layerDefs = [
    { id: "upstream", label: "上游", description: "资金来源与扩展来源" },
    { id: "seed", label: "起点", description: "当前研判起点地址" },
    { id: "downstream", label: "下游", description: "多跳中转与出金去向" }
  ];

  return {
    seedAddress: canonicalSeedAddress,
    nodes,
    edges: graphEdges,
    paths,
    layers: layerDefs.map((layer) => ({
      ...layer,
      nodes: nodes.filter((node) => node.layer === layer.id).sort(sortGraphNodes)
    }))
  };
}

export function buildFlowSelectionDetail(graph, selection = {}) {
  const safeGraph = {
    nodes: graph?.nodes || [],
    edges: graph?.edges || [],
    paths: graph?.paths || []
  };

  if (selection.type === "edge") {
    const edge = safeGraph.edges.find((item) => item.id === selection.id);
    if (!edge) return buildFlowSelectionDetail(safeGraph, {});
    return {
      type: "edge",
      title: "边详情",
      subtitle: `${detailValue(edge.fromShort || edge.fromAddress)} → ${detailValue(edge.toShort || edge.toAddress)}`,
      highlight: {
        nodeIds: cleanItems([edge.fromNodeId, edge.toNodeId]),
        edgeIds: [edge.id],
        pathId: edge.pathId || null
      },
      fields: [
        buildDetailField("from", edge.fromAddress),
        buildDetailField("to", edge.toAddress),
        buildDetailField("链", edge.chain),
        buildDetailField("币种", edge.token),
        buildDetailField("金额", amountValue(edge.amount, edge.token)),
        buildDetailField("交易哈希", edge.txHash, { copyable: true }),
        buildDetailField("区块时间", edge.blockTime),
        buildDetailField("路径ID", edge.pathId),
        buildDetailField("边类型", edge.edgeType)
      ]
    };
  }

  if (selection.type === "path") {
    const path = safeGraph.paths.find((item) => item.id === selection.id);
    if (!path) return buildFlowSelectionDetail(safeGraph, {});
    return {
      type: "path",
      title: "路径详情",
      subtitle: path.id,
      highlight: {
        nodeIds: path.nodeIds || [],
        edgeIds: path.relatedEdgeIds || [],
        pathId: path.id
      },
      fields: [
        buildDetailField("路径ID", path.id),
        buildDetailField("路径", (path.path || []).join(" → ")),
        buildDetailField("层级", path.hopLevel),
        buildDetailField("终点类型", path.endpointType),
        buildDetailField("累计金额", amountValue(path.amount, path.token)),
        buildDetailField("关联交易哈希", path.relatedTxHashes)
      ]
    };
  }

  if (selection.type === "node") {
    const node = safeGraph.nodes.find((item) => item.id === selection.id);
    if (!node) return buildFlowSelectionDetail(safeGraph, {});
    return {
      type: "node",
      title: "节点详情",
      subtitle: detailValue(node.shortAddress || node.address),
      highlight: {
        nodeIds: [node.id],
        edgeIds: node.relatedEdgeIds || [],
        pathId: null
      },
      fields: [
        buildDetailField("地址", node.address),
        buildDetailField("角色", node.role),
        buildDetailField("链", node.chains),
        buildDetailField("标签", node.tags),
        buildDetailField("累计流入", amountValue(node.totalIn)),
        buildDetailField("累计流出", amountValue(node.totalOut)),
        buildDetailField("交易笔数", node.txCount),
        buildDetailField("关联边", node.relatedEdgeIds)
      ]
    };
  }

  const seedNode = safeGraph.nodes.find((node) => node.role === "起点地址") || safeGraph.nodes[0];
  if (seedNode) return buildFlowSelectionDetail(safeGraph, { type: "node", id: seedNode.id });
  return {
    type: "empty",
    title: "节点/边详情",
    subtitle: "请选择图谱节点、边或路径关系",
    highlight: { nodeIds: [], edgeIds: [], pathId: null },
    fields: [
      buildDetailField("地址", "-"),
      buildDetailField("角色", "-"),
      buildDetailField("链", "-")
    ]
  };
}

export function getFlowAnalysisSummary(filters = {}) {
  const edges = filterFlowAnalysisEdges(filters);
  const edgePathIds = new Set(edges.map((row) => row.pathId));
  const matchedPaths = pathRows.filter((path) => edgePathIds.has(path.id));
  return {
    transactionCount: edges.length,
    edgeCount: edges.length,
    pathCount: matchedPaths.length,
    oneHopCount: oneHopRows.length,
    collectCount: collectCandidateRows.length,
    distributeCount: distributeCandidateRows.length,
    cashoutCount: cashoutCandidateRows.length,
    commonCounterpartyCount: commonCounterpartyRows.length,
    crossProjectCount: crossProjectRows.length,
    totalAmount: edges.reduce((sum, row) => sum + row.amountUsd, 0)
  };
}

export function getFlowAnalysisProcessSteps(filters = {}) {
  const summary = getFlowAnalysisSummary(filters);
  return [
    { label: "交易明细", count: summary.transactionCount },
    { label: "from/to 边关系", count: summary.edgeCount },
    { label: "项目范围过滤", count: summary.edgeCount },
    { label: "地址标签匹配", count: collectCandidateRows.length + distributeCandidateRows.length + cashoutCandidateRows.length },
    { label: "一跳关系查询", count: summary.oneHopCount },
    { label: "多跳路径扩展", count: summary.pathCount },
    { label: "模式分析", count: summary.collectCount + summary.distributeCount + summary.cashoutCount + summary.commonCounterpartyCount + summary.crossProjectCount },
    { label: "导出资金流结果", count: FLOW_ANALYSIS_EXPORT_OPTIONS.length }
  ];
}

export function buildFlowAnalysisExportSummary({ filters = DEFAULT_FLOW_FILTERS, selectedExports = FLOW_ANALYSIS_EXPORT_OPTIONS } = {}) {
  return {
    format: "Excel",
    selectedExports,
    project: filters.project,
    seedAddress: filters.seedAddress,
    direction: filters.direction,
    hopLevel: filters.hopLevel,
    minAmount: filters.minAmount,
    timeRange: filters.timeRange,
    rowEstimate: filterFlowAnalysisEdges(filters).length
  };
}
