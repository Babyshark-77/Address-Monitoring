export const TASK_LOG_CHAIN_OPTIONS = ["全部链", "TRON", "Ethereum", "BSC", "Polygon", "BASE"];

export const INGESTION_COLUMNS = [
  "批次ID",
  "来源",
  "链",
  "接收数量",
  "处理数量",
  "成功数量",
  "失败数量",
  "重复数量",
  "状态",
  "开始时间",
  "结束时间",
  "错误信息",
  "操作"
];

export const SCAN_COLUMNS = [
  "任务ID",
  "任务类型",
  "目标对象",
  "链",
  "补扫范围",
  "当前进度",
  "当前游标",
  "状态",
  "重试次数",
  "失败原因",
  "创建时间",
  "更新时间",
  "操作"
];

export const EXPORT_COLUMNS = [
  "任务ID",
  "导出类型",
  "所属项目",
  "筛选条件",
  "状态",
  "创建人",
  "创建时间",
  "完成时间",
  "文件大小",
  "失败原因",
  "操作"
];

export const INGESTION_SOURCE_OPTIONS = ["全部来源", "API / Webhook", "MQ", "补扫", "文件导入"];
export const INGESTION_STATUS_OPTIONS = ["全部状态", "接收中", "处理中", "成功", "部分成功", "失败"];
export const SCAN_STATUS_OPTIONS = ["全部状态", "等待中", "执行中", "暂停", "重试中", "成功", "失败"];
export const SCAN_TYPE_OPTIONS = ["全部任务类型", "地址首次导入补扫", "监听缺口补齐", "时间范围补扫", "区块范围补扫", "生命周期复核"];
export const EXPORT_STATUS_OPTIONS = ["全部状态", "排队中", "处理中", "成功", "失败"];
export const EXPORT_TYPE_OPTIONS = ["全部导出类型", "交易明细", "资金流路径", "项目统计", "标签清单", "地址清单"];

export const TASK_STATUS_LABELS = {
  receiving: "接收中",
  processing: "处理中",
  success: "成功",
  partial_success: "部分成功",
  failed: "失败",
  warning: "部分成功",
  pending: "等待中",
  pending_scan: "等待中",
  running: "执行中",
  paused: "暂停",
  retrying: "重试中",
  queued: "排队中"
};

export const INGESTION_PIPELINE_STEPS = [
  "保存 raw payload",
  "标准化解析",
  "事件级交易明细生成",
  "幂等去重",
  "命中项目地址识别",
  "交易明细入库",
  "更新命中表",
  "更新统计表",
  "更新资金流边表",
  "写入接入日志"
];

const ingestionSeed = [
  {
    batchId: "ING-20260706-021",
    sourceType: "MQ",
    chain: "BSC",
    receivedCount: 642,
    processedCount: 642,
    successCount: 642,
    failedCount: 0,
    duplicateCount: 0,
    status: "success",
    startedAt: "2026-07-06 09:12",
    finishedAt: "2026-07-06 09:14",
    errorMessage: "-",
    errorSummary: "全部事件已完成入库。",
    payloadSavedCount: 642,
    hitAddressCount: 27,
    storedCount: 642,
    duration: "2 分钟",
    pipelineResults: [
      { step: "保存 raw payload", status: "success", summary: "已保存 642 条原始事件。" },
      { step: "标准化解析", status: "success", summary: "642 条事件全部解析通过。" },
      { step: "事件级交易明细生成", status: "success", summary: "生成 642 条交易明细。" },
      { step: "幂等去重", status: "success", summary: "未命中重复事件。" },
      { step: "命中项目地址识别", status: "success", summary: "识别 27 条命中项目地址事件。" },
      { step: "交易明细入库", status: "success", summary: "642 条交易明细写入成功。" },
      { step: "更新命中表", status: "success", summary: "命中表已完成增量更新。" },
      { step: "更新统计表", status: "success", summary: "项目统计和地址统计已刷新。" },
      { step: "更新资金流边表", status: "success", summary: "边关系 54 条已合并更新。" },
      { step: "写入接入日志", status: "success", summary: "接入批次日志已持久化。" }
    ],
    failureDetails: [],
    duplicateDetails: [],
    rawPayloadSamples: [
      {
        label: "消息 1",
        payload: {
          chain: "BSC",
          tx_hash: "0xbsc0001",
          event_index: 0,
          from: "0x9c3a...1234",
          to: "0x8a6f...5d71",
          token_symbol: "USDT",
          amount: "18500"
        }
      }
    ]
  },
  {
    batchId: "ING-20260706-020",
    sourceType: "API / Webhook",
    chain: "TRON",
    receivedCount: 1280,
    processedCount: 1280,
    successCount: 1248,
    failedCount: 6,
    duplicateCount: 26,
    status: "partial_success",
    startedAt: "2026-07-06 08:48",
    finishedAt: "2026-07-06 08:52",
    errorMessage: "6 条事件解析失败，26 条事件命中幂等去重",
    errorSummary: "失败事件集中在标准化解析阶段，重复事件已自动跳过。",
    payloadSavedCount: 1280,
    hitAddressCount: 41,
    storedCount: 1248,
    duration: "4 分钟",
    pipelineResults: [
      { step: "保存 raw payload", status: "success", summary: "1280 条原始事件已入原始表。" },
      { step: "标准化解析", status: "warning", summary: "1274 条成功，6 条字段缺失失败。" },
      { step: "事件级交易明细生成", status: "success", summary: "生成 1274 条事件级明细。" },
      { step: "幂等去重", status: "warning", summary: "26 条事件命中去重键后跳过写入。" },
      { step: "命中项目地址识别", status: "success", summary: "识别 41 条命中项目地址事件。" },
      { step: "交易明细入库", status: "warning", summary: "1248 条写入成功，26 条因重复跳过。" },
      { step: "更新命中表", status: "success", summary: "命中表按去重结果完成更新。" },
      { step: "更新统计表", status: "success", summary: "地址/项目统计已完成补增量。" },
      { step: "更新资金流边表", status: "success", summary: "边关系 88 条已更新。" },
      { step: "写入接入日志", status: "success", summary: "批次状态已记为部分成功。" }
    ],
    failureDetails: [
      {
        index: 18,
        txHash: "0xtron-fail-001",
        eventIndex: 2,
        failedStep: "标准化解析",
        reason: "amount 字段缺失，无法生成标准金额。",
        retryable: "是"
      },
      {
        index: 204,
        txHash: "0xtron-fail-002",
        eventIndex: 0,
        failedStep: "标准化解析",
        reason: "token_contract 与 token_symbol 均为空。",
        retryable: "是"
      }
    ],
    duplicateDetails: [
      {
        txHash: "0xtron-dup-118",
        eventIndex: 0,
        dedupeKey: "TRON|0xtron-dup-118|TRC20-USDT|TFrom1|TTo1|5000|0",
        result: "已跳过"
      },
      {
        txHash: "0xtron-dup-119",
        eventIndex: 1,
        dedupeKey: "TRON|0xtron-dup-119|TRC20-USDT|TFrom2|TTo2|7600|1",
        result: "已存在"
      }
    ],
    rawPayloadSamples: [
      {
        label: "消息 1",
        payload: {
          source: "webhook",
          received_at: "2026-07-06T08:48:03+08:00",
          tx_hash: "0xtron-ok-1001",
          event_index: 0,
          from: "TA1...111",
          to: "TQ9m...sX",
          amount: "25000"
        }
      },
      {
        label: "消息 2",
        payload: {
          source: "webhook",
          received_at: "2026-07-06T08:48:05+08:00",
          tx_hash: "0xtron-fail-001",
          event_index: 2,
          from: "TA1...112",
          to: "TQ9m...sX"
        }
      }
    ]
  },
  {
    batchId: "ING-20260706-019",
    sourceType: "补扫",
    chain: "Ethereum",
    receivedCount: 412,
    processedCount: 412,
    successCount: 389,
    failedCount: 23,
    duplicateCount: 0,
    status: "failed",
    startedAt: "2026-07-06 08:16",
    finishedAt: "2026-07-06 08:28",
    errorMessage: "节点限流导致 23 条事件入库失败",
    errorSummary: "交易明细入库阶段多次触发 RPC 限流。",
    payloadSavedCount: 412,
    hitAddressCount: 12,
    storedCount: 389,
    duration: "12 分钟",
    pipelineResults: [
      { step: "保存 raw payload", status: "success", summary: "412 条补扫事件已暂存。" },
      { step: "标准化解析", status: "success", summary: "412 条事件标准化完成。" },
      { step: "事件级交易明细生成", status: "success", summary: "生成 412 条事件级明细。" },
      { step: "幂等去重", status: "success", summary: "未检测到重复事件。" },
      { step: "命中项目地址识别", status: "success", summary: "识别 12 条命中项目地址事件。" },
      { step: "交易明细入库", status: "failed", summary: "389 条成功，23 条因 RPC 限流失败。" },
      { step: "更新命中表", status: "warning", summary: "仅对成功入库数据完成更新。" },
      { step: "更新统计表", status: "warning", summary: "统计表按成功部分完成刷新。" },
      { step: "更新资金流边表", status: "warning", summary: "边关系只更新到成功入库明细。" },
      { step: "写入接入日志", status: "success", summary: "批次状态已记为失败。" }
    ],
    failureDetails: [
      {
        index: 6,
        txHash: "0xeth-fail-101",
        eventIndex: 1,
        failedStep: "交易明细入库",
        reason: "RPC timeout，重试 3 次后仍失败。",
        retryable: "是"
      },
      {
        index: 11,
        txHash: "0xeth-fail-102",
        eventIndex: 0,
        failedStep: "交易明细入库",
        reason: "节点返回 429，触发限流保护。",
        retryable: "是"
      }
    ],
    duplicateDetails: [],
    rawPayloadSamples: [
      {
        label: "消息 1",
        payload: {
          source: "backfill",
          block_number: 22710318,
          tx_hash: "0xeth-fail-101",
          event_index: 1,
          from: "0x40E2...29ad",
          to: "0xbridge...001",
          amount: "9100"
        }
      }
    ]
  },
  {
    batchId: "ING-20260706-018",
    sourceType: "文件导入",
    chain: "Polygon",
    receivedCount: 980,
    processedCount: 615,
    successCount: 603,
    failedCount: 2,
    duplicateCount: 10,
    status: "processing",
    startedAt: "2026-07-06 10:02",
    finishedAt: "-",
    errorMessage: "仍在更新统计表与资金流边表",
    errorSummary: "批次已完成主要入库，正在刷新增量统计。",
    payloadSavedCount: 980,
    hitAddressCount: 18,
    storedCount: 603,
    duration: "进行中",
    pipelineResults: [
      { step: "保存 raw payload", status: "success", summary: "980 条文件记录已保存。" },
      { step: "标准化解析", status: "success", summary: "615 条已完成解析，余下分片排队中。" },
      { step: "事件级交易明细生成", status: "success", summary: "已生成 615 条明细。" },
      { step: "幂等去重", status: "warning", summary: "发现 10 条重复数据并跳过。" },
      { step: "命中项目地址识别", status: "success", summary: "已识别 18 条命中事件。" },
      { step: "交易明细入库", status: "success", summary: "603 条已入库，2 条失败待补偿。" },
      { step: "更新命中表", status: "success", summary: "命中表增量已更新。" },
      { step: "更新统计表", status: "processing", summary: "统计表正在重算本批次增量。" },
      { step: "更新资金流边表", status: "processing", summary: "边关系写入队列处理中。" },
      { step: "写入接入日志", status: "processing", summary: "完成后将刷新批次最终状态。" }
    ],
    failureDetails: [
      {
        index: 88,
        txHash: "0xpoly-fail-001",
        eventIndex: 0,
        failedStep: "交易明细入库",
        reason: "地址字段格式非法。",
        retryable: "否"
      }
    ],
    duplicateDetails: [
      {
        txHash: "0xpoly-dup-008",
        eventIndex: 0,
        dedupeKey: "Polygon|0xpoly-dup-008|USDC|0xfrom|0xto|1200|0",
        result: "已跳过"
      }
    ],
    rawPayloadSamples: [
      {
        label: "消息 1",
        payload: {
          file_name: "polygon-events-20260706.csv",
          row_no: 12,
          tx_hash: "0xpoly-ok-001",
          event_index: 0,
          amount: "1200"
        }
      }
    ]
  },
  {
    batchId: "ING-20260706-017",
    sourceType: "API / Webhook",
    chain: "BASE",
    receivedCount: 320,
    processedCount: 0,
    successCount: 0,
    failedCount: 0,
    duplicateCount: 0,
    status: "receiving",
    startedAt: "2026-07-06 10:18",
    finishedAt: "-",
    errorMessage: "原始数据持续接收中",
    errorSummary: "当前仅完成原始 payload 接收，尚未进入解析队列。",
    payloadSavedCount: 118,
    hitAddressCount: 0,
    storedCount: 0,
    duration: "进行中",
    pipelineResults: [
      { step: "保存 raw payload", status: "processing", summary: "当前已接收 118/320 条原始事件。" },
      { step: "标准化解析", status: "pending", summary: "待接收完成后触发解析。" },
      { step: "事件级交易明细生成", status: "pending", summary: "待解析完成。" },
      { step: "幂等去重", status: "pending", summary: "待解析完成。" },
      { step: "命中项目地址识别", status: "pending", summary: "待生成事件明细后识别。" },
      { step: "交易明细入库", status: "pending", summary: "待生成事件明细后执行。" },
      { step: "更新命中表", status: "pending", summary: "待入库完成。" },
      { step: "更新统计表", status: "pending", summary: "待入库完成。" },
      { step: "更新资金流边表", status: "pending", summary: "待入库完成。" },
      { step: "写入接入日志", status: "processing", summary: "实时刷新接收进度。" }
    ],
    failureDetails: [],
    duplicateDetails: [],
    rawPayloadSamples: [
      {
        label: "消息 1",
        payload: {
          source: "api",
          received_at: "2026-07-06T10:18:10+08:00",
          batch_window: "2026-07-06T10:18",
          pending_count: 320
        }
      }
    ]
  }
];

const scanSeed = [
  {
    id: "SCAN-2108",
    taskType: "地址首次导入补扫",
    targetObject: "东南亚跑分团伙监控 / 新导入 38 个地址",
    chain: "TRON",
    scope: "最近 30 天历史交易",
    progress: 12,
    cursor: "block 68210311",
    status: "pending_scan",
    retryCount: 0,
    failureReason: "-",
    createdAt: "2026-07-06 09:40",
    updatedAt: "2026-07-06 09:40",
    startedAt: "-",
    finishedAt: "-",
    scannedCount: 0,
    newDetailCount: 0,
    duplicateCount: 0,
    failedCount: 0
  },
  {
    id: "SCAN-2107",
    taskType: "监听缺口补齐",
    targetObject: "博彩平台资金归集分析 / 异常地址组",
    chain: "BSC",
    scope: "区块 51200000 - 51288902",
    progress: 42,
    cursor: "block 51244891",
    status: "running",
    retryCount: 1,
    failureReason: "-",
    createdAt: "2026-07-06 08:10",
    updatedAt: "2026-07-06 10:06",
    startedAt: "2026-07-06 08:18",
    finishedAt: "-",
    scannedCount: 14492,
    newDetailCount: 281,
    duplicateCount: 38,
    failedCount: 0
  },
  {
    id: "SCAN-2106",
    taskType: "时间范围补扫",
    targetObject: "东南亚跑分团伙监控 / 重点监控地址",
    chain: "TRON",
    scope: "2026-06-01 至 2026-06-30",
    progress: 67,
    cursor: "time 2026-06-22 16:00",
    status: "paused",
    retryCount: 0,
    failureReason: "人工暂停等待新地址名单",
    createdAt: "2026-07-05 21:16",
    updatedAt: "2026-07-06 09:12",
    startedAt: "2026-07-05 21:20",
    finishedAt: "-",
    scannedCount: 8120,
    newDetailCount: 198,
    duplicateCount: 64,
    failedCount: 2
  },
  {
    id: "SCAN-2105",
    taskType: "区块范围补扫",
    targetObject: "疑似交易所出金路径复核 / 中转地址",
    chain: "Ethereum",
    scope: "区块 22710001 - 22730000",
    progress: 58,
    cursor: "block 22721510",
    status: "retrying",
    retryCount: 2,
    failureReason: "重试中，上一轮 RPC timeout",
    createdAt: "2026-07-05 19:05",
    updatedAt: "2026-07-06 09:58",
    startedAt: "2026-07-05 19:10",
    finishedAt: "-",
    scannedCount: 12005,
    newDetailCount: 97,
    duplicateCount: 22,
    failedCount: 5
  },
  {
    id: "SCAN-2104",
    taskType: "生命周期复核",
    targetObject: "0x8a6f...5D71",
    chain: "BASE",
    scope: "完整生命周期 / 首次交易至今",
    progress: 100,
    cursor: "time 2026-07-04 23:59",
    status: "success",
    retryCount: 0,
    failureReason: "-",
    createdAt: "2026-07-05 14:32",
    updatedAt: "2026-07-05 16:18",
    startedAt: "2026-07-05 14:34",
    finishedAt: "2026-07-05 16:18",
    scannedCount: 4188,
    newDetailCount: 54,
    duplicateCount: 7,
    failedCount: 0
  },
  {
    id: "SCAN-2103",
    taskType: "监听缺口补齐",
    targetObject: "东南亚跑分团伙监控 / 异常链路",
    chain: "Polygon",
    scope: "2026-07-05 12:00 至 2026-07-05 16:00",
    progress: 24,
    cursor: "time 2026-07-05 12:48",
    status: "failed",
    retryCount: 3,
    failureReason: "下游存储服务返回 503，任务中断",
    createdAt: "2026-07-05 17:28",
    updatedAt: "2026-07-05 17:56",
    startedAt: "2026-07-05 17:30",
    finishedAt: "2026-07-05 17:56",
    scannedCount: 980,
    newDetailCount: 16,
    duplicateCount: 3,
    failedCount: 12
  }
];

const exportSeed = [
  {
    id: "EXP-9038",
    exportType: "交易明细",
    projectName: "东南亚跑分团伙监控",
    filtersSummary: "链=TRON；金额>=50000；时间=近 7 天",
    status: "success",
    createdBy: "林研判",
    createdAt: "2026-07-06 09:22",
    finishedAt: "2026-07-06 09:25",
    fileSize: "18.6 MB",
    failureReason: "-"
  },
  {
    id: "EXP-9037",
    exportType: "资金流路径",
    projectName: "博彩平台资金归集分析",
    filtersSummary: "方向=下游；层级=三跳；地址组=异常地址组",
    status: "processing",
    createdBy: "周分析",
    createdAt: "2026-07-06 09:18",
    finishedAt: "-",
    fileSize: "-",
    failureReason: "-"
  },
  {
    id: "EXP-9036",
    exportType: "标签清单",
    projectName: "疑似交易所出金路径复核",
    filtersSummary: "标签类型=人工标签；状态=启用",
    status: "failed",
    createdBy: "陈数据",
    createdAt: "2026-07-06 08:46",
    finishedAt: "2026-07-06 08:47",
    fileSize: "-",
    failureReason: "导出服务读取标签快照超时，请重试。"
  },
  {
    id: "EXP-9035",
    exportType: "地址清单",
    projectName: "东南亚跑分团伙监控",
    filtersSummary: "监控状态=异常；链=BSC",
    status: "queued",
    createdBy: "林研判",
    createdAt: "2026-07-06 08:28",
    finishedAt: "-",
    fileSize: "-",
    failureReason: "-"
  }
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function includesKeyword(fields, keyword) {
  const value = String(keyword || "").trim().toLowerCase();
  if (!value) return true;
  return fields.some((field) => String(field || "").toLowerCase().includes(value));
}

function normalizeStatusOption(options, value) {
  if (!value || value === options[0]) return "";
  return value;
}

export function getTaskStatusLabel(status) {
  return TASK_STATUS_LABELS[status] || status;
}

export function createInitialTaskLogState() {
  return {
    ingestionLogs: clone(ingestionSeed),
    scanTasks: clone(scanSeed),
    exportTasks: clone(exportSeed)
  };
}

export function applyIngestionFilters(items, filters = {}) {
  const chain = filters.chain && filters.chain !== TASK_LOG_CHAIN_OPTIONS[0] ? filters.chain : "";
  const status = normalizeStatusOption(INGESTION_STATUS_OPTIONS, filters.status);
  const sourceType = normalizeStatusOption(INGESTION_SOURCE_OPTIONS, filters.sourceType);

  return items.filter((item) => {
    if (chain && item.chain !== chain) return false;
    if (status && getTaskStatusLabel(item.status) !== status) return false;
    if (sourceType && item.sourceType !== sourceType) return false;
    return includesKeyword([item.batchId, item.errorMessage, item.sourceType, item.chain], filters.keyword);
  });
}

export function applyScanFilters(items, filters = {}) {
  const chain = filters.chain && filters.chain !== TASK_LOG_CHAIN_OPTIONS[0] ? filters.chain : "";
  const status = normalizeStatusOption(SCAN_STATUS_OPTIONS, filters.status);
  const taskType = normalizeStatusOption(SCAN_TYPE_OPTIONS, filters.taskType);

  return items.filter((item) => {
    if (chain && item.chain !== chain) return false;
    if (status && getTaskStatusLabel(item.status) !== status) return false;
    if (taskType && item.taskType !== taskType) return false;
    return includesKeyword([item.id, item.targetObject, item.cursor, item.failureReason], filters.keyword);
  });
}

export function applyExportFilters(items, filters = {}) {
  const chain = filters.chain && filters.chain !== TASK_LOG_CHAIN_OPTIONS[0] ? filters.chain : "";
  const status = normalizeStatusOption(EXPORT_STATUS_OPTIONS, filters.status);
  const exportType = normalizeStatusOption(EXPORT_TYPE_OPTIONS, filters.exportType);

  return items.filter((item) => {
    if (status && getTaskStatusLabel(item.status) !== status) return false;
    if (exportType && item.exportType !== exportType) return false;
    if (chain && !item.filtersSummary.includes(chain) && item.projectName !== chain) return false;
    return includesKeyword([item.id, item.projectName, item.filtersSummary, item.failureReason], filters.keyword);
  });
}

export function getIngestionActions(item) {
  if (!item) return [];
  return ["详情", ...(item.status === "partial_success" || item.status === "failed" ? ["重处理"] : [])];
}

export function getScanActions(item) {
  if (!item) return [];
  if (item.status === "running" || item.status === "retrying") return ["详情", "暂停"];
  if (item.status === "paused") return ["详情", "恢复"];
  if (item.status === "failed") return ["详情", "重试"];
  return ["详情"];
}

export function getExportActions(item) {
  if (!item) return [];
  if (item.status === "success") return ["下载"];
  if (item.status === "failed") return ["查看原因", "重新导出"];
  return [];
}

export function pauseScanTask(state, taskId, meta = {}) {
  return {
    ...state,
    scanTasks: state.scanTasks.map((item) => item.id === taskId && (item.status === "running" || item.status === "retrying")
      ? {
          ...item,
          status: "paused",
          updatedAt: meta.now || item.updatedAt,
          failureReason: meta.reason || "人工暂停，保留当前游标"
        }
      : item)
  };
}

export function resumeScanTask(state, taskId, meta = {}) {
  return {
    ...state,
    scanTasks: state.scanTasks.map((item) => item.id === taskId && item.status === "paused"
      ? {
          ...item,
          status: "running",
          updatedAt: meta.now || item.updatedAt,
          failureReason: meta.reason || "-"
        }
      : item)
  };
}

export function retryScanTask(state, taskId, meta = {}) {
  return {
    ...state,
    scanTasks: state.scanTasks.map((item) => item.id === taskId && item.status === "failed"
      ? {
          ...item,
          status: "retrying",
          retryCount: item.retryCount + 1,
          updatedAt: meta.now || item.updatedAt,
          failureReason: meta.reason || "保留失败范围和当前游标，已进入重试中"
        }
      : item)
  };
}

export function recreateExportTask(state, taskId, meta = {}) {
  const original = state.exportTasks.find((item) => item.id === taskId);
  if (!original) return state;

  const nextSequence = Math.max(
    ...state.exportTasks.map((item) => Number(String(item.id).replace("EXP-", "")) || 0)
  ) + 1;

  const nextTask = {
    id: `EXP-${nextSequence}`,
    exportType: original.exportType,
    projectName: original.projectName,
    filtersSummary: original.filtersSummary,
    status: "queued",
    createdBy: meta.createdBy || original.createdBy,
    createdAt: meta.now || original.createdAt,
    finishedAt: "-",
    fileSize: "-",
    failureReason: "-"
  };

  return {
    ...state,
    exportTasks: [nextTask, ...state.exportTasks]
  };
}
