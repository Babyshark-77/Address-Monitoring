const TAG_TYPE_OPTIONS = ["人工标签", "案件标签", "系统规则标签", "第三方标签"];
const TAG_MUTABLE_TYPE_OPTIONS = ["人工标签", "案件标签"];
const TAG_SCOPE_OPTIONS = ["全局", "项目"];
const TAG_CONFIDENCE_OPTIONS = ["高", "中", "低", "待复核"];
const TAG_STATUS_OPTIONS = ["启用", "停用"];
const TAG_SOURCE_OPTIONS = ["人工创建", "人工审核", "系统规则命中", "浏览器标签库", "第三方风控服务", "导入数据"];
const TAG_STATUS_LABEL = {
  true: "启用",
  false: "停用"
};
const DEFAULT_TAG_FILTERS = {
  search: "",
  tagType: "全部类型",
  scope: "全部范围",
  confidence: "全部可信度",
  status: "全部状态",
  source: "全部来源"
};

const FIELD_LABELS = {
  tag_name: "标签名称",
  tag_type: "标签类型",
  source: "标签来源",
  source_detail: "来源说明",
  third_party_name: "第三方来源",
  original_label: "原始标签名",
  rule_name: "规则名称",
  rule_description: "规则说明",
  is_active: "状态",
  remark: "备注"
};

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function toTimestamp(value) {
  if (!value) return 0;
  const normalized = String(value).includes("T") ? String(value) : String(value).replace(" ", "T");
  const time = Date.parse(normalized);
  return Number.isNaN(time) ? 0 : time;
}

function sortByTimeDesc(items, field = "created_at") {
  return [...items].sort((left, right) => toTimestamp(right[field]) - toTimestamp(left[field]));
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function summarizeEvidence(text, max = 28) {
  const value = String(text || "").trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max)}...`;
}

function isMutableTag(tagOrType) {
  const tagType = typeof tagOrType === "string" ? tagOrType : tagOrType?.tag_type;
  return TAG_MUTABLE_TYPE_OPTIONS.includes(tagType);
}

function getTagStatusLabel(isActive) {
  return TAG_STATUS_LABEL[String(Boolean(isActive))];
}

function getLogActionLabel(nextActive) {
  return nextActive ? "启用标签" : "停用标签";
}

function requiresManualReview(tag) {
  return (
    tag.tag_type === "系统规则标签" ||
    tag.tag_type === "第三方标签" ||
    tag.confidence === "低" ||
    tag.confidence === "待复核"
  );
}

function buildReportHint(tag) {
  if (!requiresManualReview(tag)) {
    return "对外报告可引用该标签，但仍建议补充一次人工复核记录。";
  }

  if (tag.tag_type === "系统规则标签") {
    return "系统规则标签仅代表规则命中，不代表事实认定；对外报告前需人工复核。";
  }

  if (tag.tag_type === "第三方标签") {
    return "第三方标签需要结合来源平台与链上证据复核后再用于对外报告。";
  }

  return "低可信度或待复核标签不能直接作为事实结论输出，建议先完成人工复核。";
}

function normalizeStatistics(tag) {
  const bindings = Array.isArray(tag.bindings) ? tag.bindings : [];
  const disableCount = (tag.logs || []).filter((item) => item.action === "停用标签").length;
  const lastHitAt = sortByTimeDesc(bindings, "binding_time")[0]?.binding_time || tag.updated_at;
  return {
    binding_count: bindings.length,
    project_hit_count: unique(bindings.map((item) => item.project).filter(Boolean)).length,
    last_hit_at: lastHitAt,
    disabled_count: disableCount
  };
}

function normalizeTag(tag) {
  const normalized = {
    ...tag,
    binding_count: Array.isArray(tag.bindings) ? tag.bindings.length : Number(tag.binding_count || 0),
    statistics: {
      ...(tag.statistics || {}),
      ...normalizeStatistics(tag)
    }
  };

  normalized.binding_count = normalized.statistics.binding_count;
  normalized.evidence_summary = summarizeEvidence(normalized.evidence);
  normalized.status_label = getTagStatusLabel(normalized.is_active);
  normalized.project_label = normalized.scope === "项目" ? normalized.project || "--" : "--";
  normalized.review_required = requiresManualReview(normalized);
  normalized.report_hint = buildReportHint(normalized);
  return normalized;
}

function createLogEntry(base) {
  return {
    changes: [],
    ...base
  };
}

function flattenLogs(tags) {
  return sortByTimeDesc(
    tags.flatMap((tag) =>
      (tag.logs || []).map((log) => ({
        ...log,
        tag_id: log.tag_id || tag.tag_id,
        tag_name: log.tag_name || tag.tag_name,
        tag_type: log.tag_type || tag.tag_type,
        scope: log.scope || tag.scope,
        project: log.project ?? tag.project ?? "",
        source: log.source || tag.source,
        status: log.status || getTagStatusLabel(tag.is_active)
      }))
    ),
    "created_at"
  );
}

function flattenBindings(tags) {
  return sortByTimeDesc(
    tags.flatMap((tag) =>
      (tag.bindings || []).map((binding) => ({
        ...binding,
        tag_id: tag.tag_id,
        tag_name: tag.tag_name,
        tag_type: tag.tag_type,
        scope: tag.scope,
        project: binding.project ?? tag.project ?? "",
        confidence: binding.confidence || getBindingConfidenceFallback(tag),
        source: getBindingSourceLabel(tag),
        source_detail: tag.source_detail,
        status: getTagStatusLabel(tag.is_active),
        evidence_summary: summarizeEvidence(binding.evidence)
      }))
    ),
    "binding_time"
  );
}

function getBindingConfidenceFallback(tag) {
  if (tag.tag_type === "系统规则标签") return "低";
  if (tag.tag_type === "第三方标签") return "中";
  return "待复核";
}

function getBindingSourceLabel(tag) {
  return isMutableTag(tag) ? "人工添加" : tag.source;
}

function normalizeState(input) {
  const tags = sortByTimeDesc((input.tags || []).map(normalizeTag), "updated_at");
  return {
    tags,
    bindingRecords: flattenBindings(tags),
    logs: flattenLogs(tags)
  };
}

function nextTagId(tags) {
  const max = tags.reduce((result, item) => {
    const number = Number(String(item.tag_id || "").replace(/\D/g, ""));
    return Number.isFinite(number) ? Math.max(result, number) : result;
  }, 0);
  return `TAG-${String(max + 1).padStart(4, "0")}`;
}

function nextBindingId(tag) {
  const max = (tag.bindings || []).reduce((result, item) => {
    const number = Number(String(item.binding_id || "").replace(/\D/g, ""));
    return Number.isFinite(number) ? Math.max(result, number) : result;
  }, 0);
  return `BIND-${String(max + 1).padStart(4, "0")}`;
}

function buildChangeLog(action, tag, actor, now, reason, changes) {
  return createLogEntry({
    log_id: `LOG-${Math.random().toString(16).slice(2, 10)}`,
    tag_id: tag.tag_id,
    tag_name: tag.tag_name,
    tag_type: tag.tag_type,
    scope: tag.scope,
    project: tag.project || "",
    source: tag.source,
    action,
    actor,
    created_at: now,
    reason,
    changes
  });
}

function updateTagById(state, tagId, updater) {
  const draft = deepClone(state);
  const index = draft.tags.findIndex((item) => item.tag_id === tagId);
  if (index === -1) {
    throw new Error(`Unknown tag: ${tagId}`);
  }
  const current = draft.tags[index];
  draft.tags[index] = updater(current);
  return draft;
}

const seedTags = [
  {
    tag_id: "TAG-0001",
    tag_name: "疑似归集地址",
    tag_type: "人工标签",
    scope: "项目",
    project: "东南亚跑分团伙监控",
    source: "人工创建",
    source_detail: "林研判手动标记，待补充交易所归属核验。",
    confidence: "待复核",
    is_active: true,
    evidence: "多地址短时汇入同一地址，需要结合交易所地址库进一步核验归属。",
    remark: "疑似命名仅表示分析判断。",
    created_by: "林研判",
    created_at: "2026-06-18 09:40",
    updated_at: "2026-07-05 18:10",
    bindings: [
      {
        binding_id: "BIND-0001",
        chain: "TRON",
        address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-05 17:20",
        added_by: "林研判",
        confidence: "待复核",
        hit_source: "人工",
        evidence: "多地址汇入同一地址，且短时向交易所热钱包出金。"
      },
      {
        binding_id: "BIND-0002",
        chain: "TRON",
        address: "TR3K8mNq3V2g4P7d1rK0s2Y6vH8tQ1mPx",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-05 14:12",
        added_by: "周分析",
        hit_source: "人工",
        evidence: "与核心归集地址共用出金对手方。"
      },
      {
        binding_id: "BIND-0003",
        chain: "TRON",
        address: "TY7gJp2V4kQ3fN5aR6mC8sD1wX9uL2bHz",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-04 22:43",
        added_by: "林研判",
        hit_source: "人工",
        evidence: "多笔小额汇入后集中流向疑似归集地址。"
      },
      {
        binding_id: "BIND-0004",
        chain: "TRON",
        address: "TH2bYk6N8mQ1sV4rT9pD3wC7fL0aX5uGh",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-04 13:08",
        added_by: "陈数据",
        hit_source: "人工",
        evidence: "与 12 个项目地址存在同源充值行为。"
      },
      {
        binding_id: "BIND-0005",
        chain: "TRON",
        address: "TA6qN8vW2cD4eF7gH1jK3mP5rS9tU0xYz",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-03 10:16",
        added_by: "林研判",
        hit_source: "人工",
        evidence: "与疑似团伙地址存在集中交互。"
      },
      {
        binding_id: "BIND-0006",
        chain: "TRON",
        address: "TK3wQ9xA2mB4cD6eF8gH1jL5nP7rS0tUy",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-02 19:35",
        added_by: "周分析",
        hit_source: "人工",
        evidence: "与主地址存在稳定币批量归集关系。"
      }
    ],
    logs: [
      createLogEntry({
        log_id: "LOG-0001",
        action: "编辑标签",
        actor: "林研判",
        created_at: "2026-07-05 18:10",
        reason: "补充最近一周的归集链路证据",
        changes: [
          { field: "备注", before: "疑似命名仅表示分析判断。", after: "疑似命名仅表示分析判断，待补充交易所归属核验记录。" },
          { field: "来源说明", before: "林研判手动标记。", after: "林研判手动标记，待补充交易所归属核验。" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0002",
        action: "绑定地址",
        actor: "周分析",
        created_at: "2026-07-05 14:12",
        reason: "补充共同对手方地址",
        changes: [
          { field: "绑定地址", before: "-", after: "TR3K8mNq3V2g4P7d1rK0s2Y6vH8tQ1mPx" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0003",
        action: "新增标签",
        actor: "林研判",
        created_at: "2026-06-18 09:40",
        reason: "新增标签",
        changes: [
          { field: "标签名称", before: "-", after: "疑似归集地址" },
          { field: "标签类型", before: "-", after: "人工标签" }
        ]
      })
    ]
  },
  {
    tag_id: "TAG-0002",
    tag_name: "平台收款地址",
    tag_type: "案件标签",
    scope: "项目",
    project: "东南亚跑分团伙监控",
    source: "人工审核",
    source_detail: "案件资金流向复核后确认。",
    confidence: "高",
    is_active: true,
    evidence: "案件资金多次流入该地址，且与项目内团伙地址存在稳定结算关系。",
    remark: "已核实类标签需维持高可信度口径。",
    created_by: "周分析",
    created_at: "2026-06-16 12:05",
    updated_at: "2026-07-04 11:46",
    bindings: [
      {
        binding_id: "BIND-0101",
        chain: "TRON",
        address: "TPlatform1x9V4eA7bC2dF5gH8kL1nP3qR6",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-04 11:40",
        added_by: "周分析",
        confidence: "高",
        hit_source: "人工",
        evidence: "案件受害资金三次流入该地址。"
      },
      {
        binding_id: "BIND-0102",
        chain: "TRON",
        address: "TPlatform2m8W3eR6tY1uI4oP7aS0dF2gH5",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-03 19:16",
        added_by: "林研判",
        confidence: "中",
        hit_source: "人工",
        evidence: "同一业务链路下多次回流收款。"
      },
      {
        binding_id: "BIND-0103",
        chain: "TRON",
        address: "TPlatform3n7Q5wE2rT8yU1iO4pA6sD9fG2",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-07-02 08:54",
        added_by: "周分析",
        confidence: "高",
        hit_source: "人工",
        evidence: "与平台入账单据中的地址一致。"
      }
    ],
    logs: [
      createLogEntry({
        log_id: "LOG-0101",
        action: "编辑标签",
        actor: "周分析",
        created_at: "2026-07-04 11:46",
        reason: "补齐案件复核说明",
        changes: [
          { field: "备注", before: "-", after: "已核实类标签需维持高可信度口径。" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0102",
        action: "新增标签",
        actor: "周分析",
        created_at: "2026-06-16 12:05",
        reason: "新增标签",
        changes: [
          { field: "标签名称", before: "-", after: "平台收款地址" },
          { field: "标签类型", before: "-", after: "案件标签" }
        ]
      })
    ]
  },
  {
    tag_id: "TAG-0003",
    tag_name: "多地址汇入",
    tag_type: "系统规则标签",
    scope: "全局",
    project: "",
    source: "系统规则命中",
    source_detail: "规则名称：多地址汇入；规则说明：10 分钟内 8 个以上地址向同一地址转入。",
    rule_name: "多地址汇入",
    rule_description: "10 分钟内 8 个以上地址向同一地址转入。",
    confidence: "低",
    is_active: true,
    evidence: "规则命中：10 分钟内 8 个以上地址向同一地址转入，不代表事实认定。",
    remark: "系统规则标签仅代表规则命中。",
    created_by: "系统",
    created_at: "2026-06-20 09:00",
    updated_at: "2026-07-05 09:48",
    bindings: [
      {
        binding_id: "BIND-0201",
        chain: "TRON",
        address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
        address_type: "普通地址",
        binding_scope: "全局",
        project: "",
        binding_time: "2026-07-05 09:48",
        added_by: "系统规则",
        hit_source: "规则",
        evidence: "10 分钟内命中 12 个不同来源地址转入。"
      },
      {
        binding_id: "BIND-0202",
        chain: "Ethereum",
        address: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
        address_type: "合约地址",
        binding_scope: "全局",
        project: "",
        binding_time: "2026-07-05 08:22",
        added_by: "系统规则",
        hit_source: "规则",
        evidence: "15 分钟内命中 9 个来源地址转入。"
      },
      {
        binding_id: "BIND-0203",
        chain: "BSC",
        address: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
        address_type: "普通地址",
        binding_scope: "全局",
        project: "",
        binding_time: "2026-07-04 21:14",
        added_by: "系统规则",
        hit_source: "规则",
        evidence: "短时 8 个地址汇入后继续外转。"
      }
    ],
    logs: [
      createLogEntry({
        log_id: "LOG-0201",
        action: "绑定地址",
        actor: "系统规则",
        created_at: "2026-07-05 09:48",
        reason: "规则自动命中",
        changes: [
          { field: "绑定地址", before: "-", after: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0202",
        action: "新增标签",
        actor: "系统",
        created_at: "2026-06-20 09:00",
        reason: "新增标签",
        changes: [
          { field: "标签名称", before: "-", after: "多地址汇入" },
          { field: "标签来源", before: "-", after: "系统规则命中" }
        ]
      })
    ]
  },
  {
    tag_id: "TAG-0004",
    tag_name: "Exchange",
    tag_type: "第三方标签",
    scope: "全局",
    project: "",
    source: "浏览器标签库",
    source_detail: "第三方来源：Etherscan / Tronscan；原始标签名：Exchange。",
    third_party_name: "Etherscan / Tronscan",
    original_label: "Exchange",
    confidence: "中",
    is_active: true,
    evidence: "来源 Etherscan / Tronscan 标签，需结合链上交互模式进一步复核。",
    remark: "第三方标签默认不可直接作为事实结论。",
    created_by: "系统",
    created_at: "2026-06-10 08:20",
    updated_at: "2026-07-03 18:26",
    bindings: [
      {
        binding_id: "BIND-0301",
        chain: "Ethereum",
        address: "0xBina000000000000000000000000000000Hot1",
        address_type: "合约地址",
        binding_scope: "全局",
        project: "",
        binding_time: "2026-07-03 18:26",
        added_by: "系统同步",
        hit_source: "第三方",
        evidence: "Etherscan 原始标签为 Exchange。"
      },
      {
        binding_id: "BIND-0302",
        chain: "TRON",
        address: "TExch8K3mQ7wE2rT5yU1iO4pA6sD9fG2hJ",
        address_type: "普通地址",
        binding_scope: "全局",
        project: "",
        binding_time: "2026-07-03 16:42",
        added_by: "系统同步",
        hit_source: "第三方",
        evidence: "Tronscan 原始标签为 Exchange。"
      },
      {
        binding_id: "BIND-0303",
        chain: "BSC",
        address: "0xOkx000000000000000000000000000000Hot2",
        address_type: "合约地址",
        binding_scope: "全局",
        project: "",
        binding_time: "2026-07-02 21:06",
        added_by: "系统同步",
        hit_source: "第三方",
        evidence: "BscScan 标记为交易所热钱包。"
      }
    ],
    logs: [
      createLogEntry({
        log_id: "LOG-0301",
        action: "编辑标签",
        actor: "周分析",
        created_at: "2026-07-03 18:26",
        reason: "补充第三方来源详情",
        changes: [
          { field: "来源说明", before: "第三方来源：Etherscan。", after: "第三方来源：Etherscan / Tronscan；原始标签名：Exchange。" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0302",
        action: "新增标签",
        actor: "系统",
        created_at: "2026-06-10 08:20",
        reason: "新增标签",
        changes: [
          { field: "标签名称", before: "-", after: "Exchange" },
          { field: "标签来源", before: "-", after: "浏览器标签库" }
        ]
      })
    ]
  },
  {
    tag_id: "TAG-0005",
    tag_name: "已核实归集地址",
    tag_type: "人工标签",
    scope: "项目",
    project: "东南亚跑分团伙监控",
    source: "人工审核",
    source_detail: "历史人工复核标签，现已转为停用保留。",
    confidence: "高",
    is_active: false,
    evidence: "历史标签已停用但记录保留，仍可用于回溯旧版研判结论。",
    remark: "停用后不再作为有效标签展示。",
    created_by: "周分析",
    created_at: "2026-05-26 16:18",
    updated_at: "2026-07-01 09:30",
    bindings: [
      {
        binding_id: "BIND-0401",
        chain: "TRON",
        address: "TOld1mQ4wE7rT2yU5iO8pA1sD3fG6hJ9kL",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-06-30 17:05",
        added_by: "周分析",
        hit_source: "人工",
        evidence: "历史归集链路已完成核验。"
      },
      {
        binding_id: "BIND-0402",
        chain: "TRON",
        address: "TOld2nQ5wE8rT3yU6iO9pA2sD4fG7hJ0kL",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-06-29 13:26",
        added_by: "林研判",
        hit_source: "人工",
        evidence: "旧版复核报告已引用该地址。"
      },
      {
        binding_id: "BIND-0403",
        chain: "TRON",
        address: "TOld3pQ6wE9rT4yU7iO0pA3sD5fG8hJ1kL",
        address_type: "普通地址",
        binding_scope: "项目",
        project: "东南亚跑分团伙监控",
        binding_time: "2026-06-28 11:44",
        added_by: "周分析",
        hit_source: "人工",
        evidence: "归集证据已转入新标签体系。"
      }
    ],
    logs: [
      createLogEntry({
        log_id: "LOG-0401",
        action: "停用标签",
        actor: "系统管理员",
        created_at: "2026-07-01 09:30",
        reason: "历史标签迁移完成，停用旧口径",
        changes: [
          { field: "状态", before: "启用", after: "停用" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0402",
        action: "编辑标签",
        actor: "周分析",
        created_at: "2026-06-30 18:08",
        reason: "补充历史归档说明",
        changes: [
          { field: "备注", before: "-", after: "停用后不再作为有效标签展示。" }
        ]
      }),
      createLogEntry({
        log_id: "LOG-0403",
        action: "新增标签",
        actor: "周分析",
        created_at: "2026-05-26 16:18",
        reason: "新增标签",
        changes: [
          { field: "标签名称", before: "-", after: "已核实归集地址" },
          { field: "标签来源", before: "-", after: "人工审核" }
        ]
      })
    ]
  }
];

function createInitialTagManagementState() {
  return normalizeState({ tags: deepClone(seedTags) });
}

function applyTagFilters(tags, filters = {}) {
  const merged = { ...DEFAULT_TAG_FILTERS, ...filters };
  const keyword = String(merged.search || "").trim().toLowerCase();
  return tags.filter((tag) => {
    if (keyword && !String(tag.tag_name || "").toLowerCase().includes(keyword)) return false;
    if (merged.tagType !== "全部类型" && tag.tag_type !== merged.tagType) return false;
    if (merged.scope !== "全部范围" && tag.scope !== merged.scope) return false;
    if (merged.status !== "全部状态" && getTagStatusLabel(tag.is_active) !== merged.status) return false;
    if (merged.source !== "全部来源" && tag.source !== merged.source) return false;
    return true;
  });
}

function applyBindingFilters(bindingRecords, filters = {}) {
  const merged = { ...DEFAULT_TAG_FILTERS, ...filters };
  const keyword = String(merged.search || "").trim().toLowerCase();
  return bindingRecords.filter((record) => {
    if (keyword && !String(record.tag_name || "").toLowerCase().includes(keyword)) return false;
    if (merged.tagType !== "全部类型" && record.tag_type !== merged.tagType) return false;
    if (merged.scope !== "全部范围" && record.scope !== merged.scope) return false;
    if (merged.confidence !== "全部可信度" && record.confidence !== merged.confidence) return false;
    if (merged.status !== "全部状态" && record.status !== merged.status) return false;
    if (merged.source !== "全部来源" && record.source !== merged.source) return false;
    return true;
  });
}

function applyLogFilters(logs, filters = {}) {
  const merged = { ...DEFAULT_TAG_FILTERS, ...filters };
  const keyword = String(merged.search || "").trim().toLowerCase();
  return logs.filter((log) => {
    if (keyword && !String(log.tag_name || "").toLowerCase().includes(keyword)) return false;
    if (merged.tagType !== "全部类型" && log.tag_type !== merged.tagType) return false;
    if (merged.scope !== "全部范围" && log.scope !== merged.scope) return false;
    if (merged.source !== "全部来源" && log.source !== merged.source) return false;
    return true;
  });
}

function createTag(state, input, meta) {
  if (!isMutableTag(input.tag_type)) {
    throw new Error("仅支持创建人工标签或案件标签，系统规则标签和第三方标签不可手动新增");
  }
  const draft = deepClone(state);
  const now = meta.now;
  const actor = meta.actor;
  const nextTag = normalizeTag({
    tag_id: nextTagId(draft.tags),
    tag_name: input.tag_name,
    tag_type: input.tag_type,
    scope: input.scope,
    project: input.scope === "项目" ? input.project || "" : "",
    source: input.source,
    source_detail: input.source_detail || "",
    third_party_name: input.third_party_name || "",
    original_label: input.original_label || input.tag_name,
    rule_name: input.rule_name || "",
    rule_description: input.rule_description || "",
    confidence: "",
    is_active: Boolean(input.is_active),
    evidence: "",
    remark: input.remark || "",
    created_by: actor,
    created_at: now,
    updated_at: now,
    bindings: [],
    logs: []
  });

  nextTag.logs.unshift(buildChangeLog("新增标签", nextTag, actor, now, "新增标签", [
    { field: "标签名称", before: "-", after: nextTag.tag_name },
    { field: "标签类型", before: "-", after: nextTag.tag_type },
    { field: "状态", before: "-", after: getTagStatusLabel(nextTag.is_active) }
  ]));

  draft.tags.unshift(nextTag);
  return normalizeState(draft);
}

function editTag(state, tagId, updates, meta) {
  const now = meta.now;
  const actor = meta.actor;
  const reason = meta.reason;

  return normalizeState(updateTagById(state, tagId, (current) => {
    if (!isMutableTag(current)) {
      throw new Error("仅人工标签或案件标签可编辑，系统规则标签和第三方标签不可编辑");
    }
    if (updates.tag_type && !isMutableTag(updates.tag_type)) {
      throw new Error("仅支持人工标签或案件标签");
    }
    const before = { ...current };
    const next = {
      ...current,
      tag_name: updates.tag_name ?? current.tag_name,
      tag_type: updates.tag_type ?? current.tag_type,
      source: updates.source ?? current.source,
      source_detail: updates.source_detail ?? current.source_detail,
      third_party_name: updates.third_party_name ?? current.third_party_name,
      original_label: updates.original_label ?? current.original_label,
      rule_name: updates.rule_name ?? current.rule_name,
      rule_description: updates.rule_description ?? current.rule_description,
      remark: updates.remark ?? current.remark,
      is_active: updates.is_active ?? current.is_active,
      updated_at: now
    };

    const changes = Object.entries(FIELD_LABELS).flatMap(([fieldName, label]) => {
      const previous = fieldName === "is_active" ? getTagStatusLabel(before[fieldName]) : before[fieldName];
      const currentValue = fieldName === "is_active" ? getTagStatusLabel(next[fieldName]) : next[fieldName];
      if (previous === currentValue) return [];
      return [{ field: label, before: previous || "-", after: currentValue || "-" }];
    });

    next.logs = [
      buildChangeLog("编辑标签", next, actor, now, reason, changes),
      ...(current.logs || [])
    ];
    return next;
  }));
}

function toggleTagActive(state, tagId, nextActive, meta) {
  const now = meta.now;
  const actor = meta.actor;
  const reason = meta.reason;

  return normalizeState(updateTagById(state, tagId, (current) => {
    const next = {
      ...current,
      is_active: nextActive,
      updated_at: now
    };
    next.logs = [
      buildChangeLog(getLogActionLabel(nextActive), next, actor, now, reason, [
        { field: "状态", before: getTagStatusLabel(current.is_active), after: getTagStatusLabel(nextActive) }
      ]),
      ...(current.logs || [])
    ];
    return next;
  }));
}

function bindTagToAddress(state, tagId, input, meta) {
  const now = meta.now;
  const actor = meta.actor;
  const reason = meta.reason;

  return normalizeState(updateTagById(state, tagId, (current) => {
    const nextBinding = {
      binding_id: nextBindingId(current),
      chain: input.chain,
      address: input.address,
      address_type: input.address_type || "未知",
      binding_scope: input.binding_scope || current.scope,
      project: input.binding_scope === "项目" || current.scope === "项目" ? input.project || current.project || "" : "",
      binding_time: now,
      added_by: actor,
      hit_source: input.hit_source || "人工",
      evidence: input.evidence || ""
    };

    const next = {
      ...current,
      bindings: [nextBinding, ...(current.bindings || [])],
      updated_at: now
    };

    next.logs = [
      buildChangeLog("绑定地址", next, actor, now, reason, [
        { field: "绑定地址", before: "-", after: nextBinding.address },
        { field: "绑定范围", before: "-", after: nextBinding.binding_scope }
      ]),
      ...(current.logs || [])
    ];
    return next;
  }));
}

export {
  TAG_TYPE_OPTIONS,
  TAG_MUTABLE_TYPE_OPTIONS,
  TAG_SCOPE_OPTIONS,
  TAG_CONFIDENCE_OPTIONS,
  TAG_STATUS_OPTIONS,
  TAG_SOURCE_OPTIONS,
  DEFAULT_TAG_FILTERS,
  createInitialTagManagementState,
  applyTagFilters,
  applyBindingFilters,
  applyLogFilters,
  createTag,
  editTag,
  toggleTagActive,
  bindTagToAddress,
  getTagStatusLabel,
  isMutableTag,
  requiresManualReview,
  summarizeEvidence
};
