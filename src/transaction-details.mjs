const explorerBaseMap = {
  TRON: "https://tronscan.org/#/transaction/",
  Ethereum: "https://etherscan.io/tx/",
  BSC: "https://bscscan.com/tx/",
  Polygon: "https://polygonscan.com/tx/",
  BASE: "https://basescan.org/tx/"
};

function toTimestamp(value) {
  if (!value) return null;
  const normalized = String(value).includes("T") ? String(value) : String(value).replace(" ", "T");
  const time = Date.parse(normalized);
  return Number.isNaN(time) ? null : time;
}

function toNumber(value) {
  if (value == null || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function includesKeyword(target, keyword) {
  return String(target || "").toLowerCase().includes(String(keyword || "").trim().toLowerCase());
}

function uniqueValues(values) {
  return [...new Set(values.filter(Boolean))];
}

function buildHitProjectRows(hitProjects, hitAddresses) {
  return hitProjects.map((project) => {
    const matchedAddresses = hitAddresses.filter((item) => (item.project_names || []).includes(project.name));
    return {
      name: project.name,
      project_labels: uniqueValues(project.labels || []),
      hit_addresses: uniqueValues(matchedAddresses.map((item) => item.address)),
      roles: uniqueValues(matchedAddresses.map((item) => item.role)),
      address_labels: uniqueValues(matchedAddresses.flatMap((item) => item.labels || []))
    };
  });
}

function buildAssociationLabelGroups(hitProjects, hitAddresses, tags) {
  const addressLabels = uniqueValues(hitAddresses.flatMap((item) => item.labels || []));
  const projectLabels = uniqueValues(hitProjects.flatMap((item) => item.labels || []));
  const systemLabels = uniqueValues(tags || []);
  const groups = [];

  if (addressLabels.length > 0) groups.push(`命中地址标签：${addressLabels.join("、")}`);
  if (projectLabels.length > 0) groups.push(`项目内标签：${projectLabels.join("、")}`);
  if (systemLabels.length > 0) groups.push(`系统/第三方标签：${systemLabels.join("、")}`);

  return groups;
}

function resolveTransactionDirection(record) {
  if (record.direction_override) return record.direction_override;

  const hitEntries = Array.isArray(record.hit_addresses) ? record.hit_addresses : [];
  const roles = new Set(hitEntries.map((item) => item.role).filter(Boolean));

  if (roles.has("from") && roles.has("to")) return "项目内流转";
  if (roles.size > 1) return "多地址命中";
  if (roles.has("to")) return "转入";
  if (roles.has("from")) return "转出";
  return "多地址命中";
}

function buildExplorerUrl(chain, txHash) {
  return `${explorerBaseMap[chain] || "https://example.com/tx/"}${txHash}`;
}

function buildRawPayload(record) {
  return {
    tx_detail_id: record.tx_detail_id,
    chain: record.chain,
    tx_hash: record.tx_hash,
    event_index: record.event_index,
    block_number: record.block_number,
    block_time: record.block_time,
    tx_status: record.tx_status,
    confirmation_status: record.confirmation_status,
    tx_type: record.tx_type,
    from_address: record.from_address,
    to_address: record.to_address,
    token_symbol: record.token_symbol,
    token_contract: record.token_contract,
    raw_amount: record.raw_amount,
    amount: record.amount,
    amount_usd: record.amount_usd,
    native_fee: record.native_fee,
    hit_projects: record.hit_projects,
    hit_addresses: record.hit_addresses,
    tags: record.tags,
    data_source: record.data_source,
    dedupe_key: record.dedupe_key
  };
}

function normalizeTransactionDetail(record) {
  const hitProjects = Array.isArray(record.hit_projects)
    ? record.hit_projects.map((item) => typeof item === "string" ? { name: item } : item)
    : [];
  const hitAddresses = Array.isArray(record.hit_addresses)
    ? record.hit_addresses.map((item) => ({
      project_names: [],
      labels: [],
      ...item
    }))
    : [];
  const hitProjectNames = uniqueValues(hitProjects.map((item) => item.name));
  const hitAddressList = uniqueValues(hitAddresses.map((item) => item.address));
  const hitProjectRows = buildHitProjectRows(hitProjects, hitAddresses);
  const associationLabelGroups = buildAssociationLabelGroups(hitProjects, hitAddresses, record.tags || []);
  const direction = resolveTransactionDirection({ ...record, hit_addresses: hitAddresses });
  const browserUrl = record.browser_url || buildExplorerUrl(record.chain, record.tx_hash);
  const rawPayload = record.raw_payload || buildRawPayload(record);

  return {
    ...record,
    hit_projects: hitProjects,
    hit_addresses: hitAddresses,
    hit_project_names: hitProjectNames,
    hit_address_list: hitAddressList,
    hit_project_rows: hitProjectRows,
    association_label_groups: associationLabelGroups,
    direction,
    browser_url: browserUrl,
    raw_payload: rawPayload,
    hash: record.tx_hash,
    block: record.block_number,
    time: record.block_time,
    from: record.from_address,
    to: record.to_address,
    token: record.token_symbol,
    contract: record.token_contract || "--",
    usd: record.amount_usd,
    fee: record.native_fee,
    confirm: record.confirmation_status,
    type: record.tx_type,
    txStatus: record.tx_status,
    project: hitProjectNames[0] || "--",
    hit: hitAddressList[0] || "--",
    tags: record.tags || [],
    primary_hit_address: hitAddressList[0] || "--",
    hit_projects_label: hitProjectNames.length > 1 ? `${hitProjectNames.length} 个项目` : hitProjectNames[0] || "--",
    event_index_label: `#${record.event_index}`
  };
}

const baseRecords = [
  {
    tx_detail_id: "TXD-240629-001",
    raw_data_id: "RAW-240629-901",
    chain: "TRON",
    tx_hash: "0x4ad3f0ef51c7d7b8d7c1aa6d7d7c90dbe91e8a42f630ab2d5f26c2a771ef91e8",
    event_index: 0,
    block_number: 63290811,
    block_time: "2026-06-29 15:42",
    from_address: "TDUk9bS19vN1pw6Pwk1rA7yYv73Y1g82xA",
    to_address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    token_symbol: "USDT",
    token_contract: "TRC20-USDT",
    token_decimals: 6,
    raw_amount: "128000000000",
    amount: 128000,
    amount_usd: 128000,
    native_fee: 2.1,
    tx_status: "success",
    tx_type: "token",
    confirmation_status: "confirmed",
    hit_projects: [{ name: "东南亚跑分团伙监控", labels: ["重点监控项目"] }],
    hit_addresses: [
      {
        address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
        role: "to",
        project_names: ["东南亚跑分团伙监控"],
        labels: ["疑似归集地址", "重点监控地址"]
      }
    ],
    tags: ["疑似归集地址", "Exchange", "大额交易"],
    created_at: "2026-06-29 15:42:10",
    updated_at: "2026-06-29 15:42:32",
    data_source: "webhook",
    dedupe_key: "TRON:0x4ad3...91e8:0:TRC20-USDT:TDUk...82xA:TQ9m...sX:128000"
  },
  {
    tx_detail_id: "TXD-240629-002",
    raw_data_id: "RAW-240629-902",
    chain: "TRON",
    tx_hash: "0x4ad3f0ef51c7d7b8d7c1aa6d7d7c90dbe91e8a42f630ab2d5f26c2a771ef91e8",
    event_index: 1,
    block_number: 63290811,
    block_time: "2026-06-29 15:42",
    from_address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    to_address: "TY4c3ybF7k2JmZ1qL9sW4hD6cN7aP2wQh",
    token_symbol: "USDC",
    token_contract: "TRC20-USDC",
    token_decimals: 6,
    raw_amount: "54000000000",
    amount: 54000,
    amount_usd: 54000,
    native_fee: 2.1,
    tx_status: "success",
    tx_type: "token",
    confirmation_status: "confirmed",
    hit_projects: [
      { name: "东南亚跑分团伙监控", labels: ["重点监控项目"] },
      { name: "博彩平台资金归集分析", labels: ["交叉命中项目"] }
    ],
    hit_addresses: [
      {
        address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
        role: "from",
        project_names: ["东南亚跑分团伙监控", "博彩平台资金归集分析"],
        labels: ["疑似归集地址", "高频交易地址"]
      }
    ],
    tags: ["Bridge", "高频交易地址", "疑似出金"],
    created_at: "2026-06-29 15:42:11",
    updated_at: "2026-06-29 15:42:34",
    data_source: "webhook",
    dedupe_key: "TRON:0x4ad3...91e8:1:TRC20-USDC:TQ9m...sX:TY4c...wQh:54000"
  },
  {
    tx_detail_id: "TXD-240629-003",
    raw_data_id: "RAW-240629-903",
    chain: "TRON",
    tx_hash: "0x4ad3f0ef51c7d7b8d7c1aa6d7d7c90dbe91e8a42f630ab2d5f26c2a771ef91e8",
    event_index: 2,
    block_number: 63290811,
    block_time: "2026-06-29 15:42",
    from_address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    to_address: "TArchive9za1LpQ2vK7nB3rF6mD8e5wHx9X",
    token_symbol: "TRX",
    token_contract: "--",
    token_decimals: 6,
    raw_amount: "31200000000",
    amount: 31200,
    amount_usd: 31200,
    native_fee: 2.1,
    tx_status: "success",
    tx_type: "native",
    confirmation_status: "confirmed",
    hit_projects: [
      { name: "东南亚跑分团伙监控", labels: ["重点监控项目"] },
      { name: "历史黑产地址归档项目", labels: ["历史归档项目"] }
    ],
    hit_addresses: [
      {
        address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
        role: "from",
        project_names: ["东南亚跑分团伙监控"],
        labels: ["疑似归集地址"]
      },
      {
        address: "TArchive9za1LpQ2vK7nB3rF6mD8e5wHx9X",
        role: "to",
        project_names: ["历史黑产地址归档项目"],
        labels: ["历史归档"]
      }
    ],
    tags: ["项目内流转", "重点监控地址", "历史关联"],
    created_at: "2026-06-29 15:42:12",
    updated_at: "2026-06-29 15:42:35",
    data_source: "webhook",
    dedupe_key: "TRON:0x4ad3...91e8:2:TRX:TQ9m...sX:TArchive...9X:31200"
  },
  {
    tx_detail_id: "TXD-240629-004",
    raw_data_id: "RAW-240629-904",
    chain: "BSC",
    tx_hash: "0xb92184a5b4abf0b91d54193c62ef1b1237f10d3ce8925d60aa7af22b35f47f10",
    event_index: 0,
    block_number: 51288902,
    block_time: "2026-06-29 13:09",
    from_address: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
    to_address: "0xB1naF5e7D34d7Ef8b53f1f6A5B6b4B2c90dE0A55",
    token_symbol: "USDT",
    token_contract: "0x55d398326f99059fF775485246999027B3197955",
    token_decimals: 18,
    raw_amount: "87500000000000000000000",
    amount: 87500,
    amount_usd: 87500,
    native_fee: 0.46,
    tx_status: "pending_tx",
    tx_type: "internal",
    confirmation_status: "confirming",
    hit_projects: [{ name: "东南亚跑分团伙监控", labels: ["出金复核项目"] }],
    hit_addresses: [
      {
        address: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
        role: "from",
        project_names: ["东南亚跑分团伙监控"],
        labels: ["疑似跨链中转"]
      }
    ],
    tags: ["疑似出金", "交易所交互"],
    created_at: "2026-06-29 13:09:12",
    updated_at: "2026-06-29 13:10:05",
    data_source: "scanner",
    dedupe_key: "BSC:0xb921...7f10:0:0x55d398...:0x8a6f...5D71:0xB1na...0A55:87500"
  },
  {
    tx_detail_id: "TXD-240629-005",
    raw_data_id: "RAW-240629-905",
    chain: "Ethereum",
    tx_hash: "0xe1af0d2a70c53b4800f7180a9410c444b702ac1eecab20f1b9f2d4207d7702ac",
    event_index: 4,
    block_number: 22671230,
    block_time: "2026-06-28 22:11",
    from_address: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
    to_address: "0x71A5d63874067F8cb42d5A6F338C6Fd4Cc4D5A67",
    token_symbol: "USDC",
    token_contract: "0xA0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
    token_decimals: 6,
    raw_amount: "54000000000",
    amount: 54000,
    amount_usd: 54000,
    native_fee: 7.3,
    tx_status: "success",
    tx_type: "contract",
    confirmation_status: "confirmed",
    hit_projects: [{ name: "疑似交易所出金路径复核", labels: ["出金复核项目"] }],
    hit_addresses: [
      {
        address: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
        role: "from",
        project_names: ["疑似交易所出金路径复核"],
        labels: ["疑似交易所充值地址"]
      },
      {
        address: "0x71A5d63874067F8cb42d5A6F338C6Fd4Cc4D5A67",
        role: "to",
        project_names: ["疑似交易所出金路径复核"],
        labels: ["项目内路由地址"]
      }
    ],
    tags: ["项目内流转", "Contract", "疑似交易所充值地址"],
    created_at: "2026-06-28 22:11:17",
    updated_at: "2026-06-28 22:12:02",
    data_source: "API",
    dedupe_key: "ETH:0xe1af...02ac:4:USDC:0x40E2...29ad:0x71A5...5A67:54000"
  },
  {
    tx_detail_id: "TXD-240629-006",
    raw_data_id: "RAW-240629-906",
    chain: "Polygon",
    tx_hash: "0x222a9c1d15ad0c7dd8bf452f6b00d1c8a818e31d10b9a922f6e24b0cebf3818e",
    event_index: 0,
    block_number: 72201333,
    block_time: "2026-06-27 11:18",
    from_address: "0x77e031F6161b932e3F7dcA91A76Ccc495A5B7c7B",
    to_address: "0x000000000000000000000000000000000000dEaD",
    token_symbol: "USDT",
    token_contract: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    token_decimals: 6,
    raw_amount: "9800000000",
    amount: 9800,
    amount_usd: 9800,
    native_fee: 0.03,
    tx_status: "failed",
    tx_type: "token",
    confirmation_status: "confirmed",
    hit_projects: [
      { name: "博彩平台资金归集分析", labels: ["交叉命中项目"] },
      { name: "历史黑产地址归档项目", labels: ["历史归档项目"] }
    ],
    hit_addresses: [
      {
        address: "0x77e031F6161b932e3F7dcA91A76Ccc495A5B7c7B",
        role: "from",
        project_names: ["博彩平台资金归集分析", "历史黑产地址归档项目"],
        labels: ["历史关联地址", "Phishing"]
      }
    ],
    tags: ["失败交易", "多项目交叉地址", "Phishing"],
    created_at: "2026-06-27 11:18:19",
    updated_at: "2026-06-27 11:18:22",
    data_source: "manual_rescan",
    dedupe_key: "Polygon:0x222a...818e:0:USDT:0x77e0...7c7B:dead:9800"
  },
  {
    tx_detail_id: "TXD-240629-007",
    raw_data_id: "RAW-240629-907",
    chain: "BASE",
    tx_hash: "0x7cf146c8abf0991ac35ed4c4d01ecf29dd52a89f81f900dcb72d55f0e5c70c19",
    event_index: 9,
    block_number: 19488211,
    block_time: "2026-06-29 08:42",
    from_address: "0xBa7e1f19F7A86E53eC0C8E8a6f86A35Fd2253a17",
    to_address: "0x6d23F3Dd775d8C0e76591D4d2B1f247a12b7dF41",
    token_symbol: "USDC",
    token_contract: "0xd9aa3215b46cd0d6a1c0f2a4a4261ee8ea6b3ae0",
    token_decimals: 6,
    raw_amount: "18540000000",
    amount: 18540,
    amount_usd: 18540,
    native_fee: 0.11,
    tx_status: "reverted",
    tx_type: "token",
    confirmation_status: "reorged",
    direction_override: "多地址命中",
    hit_projects: [
      { name: "疑似交易所出金路径复核", labels: ["出金复核项目"] },
      { name: "东南亚跑分团伙监控", labels: ["重点监控项目"] }
    ],
    hit_addresses: [
      {
        address: "0xBa7e1f19F7A86E53eC0C8E8a6f86A35Fd2253a17",
        role: "from",
        project_names: ["疑似交易所出金路径复核"],
        labels: ["待复核地址", "跨项目命中地址"]
      },
      {
        address: "0x6d23F3Dd775d8C0e76591D4d2B1f247a12b7dF41",
        role: "to",
        project_names: ["东南亚跑分团伙监控"],
        labels: ["疑似跨链中转", "跨项目命中地址"]
      }
    ],
    tags: ["多地址命中", "Bridge", "已回滚"],
    created_at: "2026-06-29 08:42:31",
    updated_at: "2026-06-29 08:45:04",
    data_source: "scanner",
    dedupe_key: "BASE:0x7cf1...0c19:9:USDC:multi-hit:18540"
  }
];

export const transactionDetailRecords = baseRecords.map(normalizeTransactionDetail);

export const transactionExportFields = [
  "tx_detail_id",
  "chain",
  "tx_hash",
  "event_index",
  "block_number",
  "block_time",
  "from_address",
  "to_address",
  "direction",
  "token_symbol",
  "token_contract",
  "amount",
  "amount_usd",
  "native_fee",
  "tx_status",
  "confirmation_status",
  "tx_type",
  "hit_project_names",
  "hit_address_list",
  "tags",
  "raw_data_id",
  "created_at",
  "updated_at"
];

export const transactionFilterOptions = {
  chains: uniqueValues(transactionDetailRecords.map((item) => item.chain)),
  tokens: uniqueValues(transactionDetailRecords.map((item) => item.token_symbol)),
  statuses: uniqueValues(transactionDetailRecords.map((item) => item.tx_status)),
  confirmations: uniqueValues(transactionDetailRecords.map((item) => item.confirmation_status)),
  directions: uniqueValues(transactionDetailRecords.map((item) => item.direction)),
  txTypes: uniqueValues(transactionDetailRecords.map((item) => item.tx_type)),
  tags: uniqueValues(transactionDetailRecords.flatMap((item) => item.tags || [])),
  projects: uniqueValues(transactionDetailRecords.flatMap((item) => item.hit_project_names || []))
};

export function applyTransactionFilters(rows, filters = {}) {
  const minAmount = toNumber(filters.minAmount);
  const maxAmount = toNumber(filters.maxAmount);
  const minUsd = toNumber(filters.minUsd);
  const maxUsd = toNumber(filters.maxUsd);
  const minBlock = toNumber(filters.minBlock);
  const maxBlock = toNumber(filters.maxBlock);
  const startTime = toTimestamp(filters.timeStart);
  const endTime = toTimestamp(filters.timeEnd ? `${filters.timeEnd} 23:59:59` : null);
  const tagValues = Array.isArray(filters.tags)
    ? filters.tags
    : String(filters.tag || "")
      .split(/[,\s，]+/)
      .map((item) => item.trim())
      .filter(Boolean);

  return rows.filter((item) => {
    if (filters.project && !item.hit_project_names.includes(filters.project)) return false;
    if (filters.chain && item.chain !== filters.chain) return false;
    if (filters.token && item.token_symbol !== filters.token) return false;
    if (filters.status && item.tx_status !== filters.status) return false;
    if (filters.confirmationStatus && item.confirmation_status !== filters.confirmationStatus) return false;
    if (filters.direction && item.direction !== filters.direction) return false;
    if (filters.txType && item.tx_type !== filters.txType) return false;
    if (filters.contractAddress && !includesKeyword(item.token_contract, filters.contractAddress)) return false;
    if (filters.txHash && !includesKeyword(item.tx_hash, filters.txHash)) return false;
    if (filters.from && !includesKeyword(item.from_address, filters.from)) return false;
    if (filters.to && !includesKeyword(item.to_address, filters.to)) return false;
    if (filters.address) {
      const relatedAddresses = [item.from_address, item.to_address, ...(item.hit_address_list || [])];
      if (!relatedAddresses.some((value) => includesKeyword(value, filters.address))) return false;
    }
    if (filters.search) {
      const searchPool = [
        item.tx_hash,
        item.from_address,
        item.to_address,
        item.chain,
        item.token_symbol,
        ...(item.hit_address_list || []),
        ...(item.hit_project_names || [])
      ];
      if (!searchPool.some((value) => includesKeyword(value, filters.search))) return false;
    }
    if (startTime != null || endTime != null) {
      const recordTime = toTimestamp(item.block_time);
      if (recordTime == null) return false;
      if (startTime != null && recordTime < startTime) return false;
      if (endTime != null && recordTime > endTime) return false;
    }
    if (minAmount != null && item.amount < minAmount) return false;
    if (maxAmount != null && item.amount > maxAmount) return false;
    if (minUsd != null && item.amount_usd < minUsd) return false;
    if (maxUsd != null && item.amount_usd > maxUsd) return false;
    if (minBlock != null && item.block_number < minBlock) return false;
    if (maxBlock != null && item.block_number > maxBlock) return false;
    if (tagValues.length > 0 && !tagValues.every((tag) => (item.tags || []).includes(tag))) return false;
    return true;
  });
}

export function summarizeFilterRange(filters = {}) {
  if (!filters.timeStart && !filters.timeEnd) return "未限制";
  return `${filters.timeStart || "开始不限"} 至 ${filters.timeEnd || "结束不限"}`;
}

export function getTransactionById(txDetailId) {
  return transactionDetailRecords.find((item) => item.tx_detail_id === txDetailId) || null;
}
