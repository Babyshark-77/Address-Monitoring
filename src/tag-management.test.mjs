import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  TAG_STATUS_OPTIONS,
  TAG_MUTABLE_TYPE_OPTIONS,
  createInitialTagManagementState,
  applyTagFilters,
  applyBindingFilters,
  createTag,
  editTag,
  toggleTagActive,
  isMutableTag
} from "./tag-management.mjs";

test("only exposes enabled and disabled as tag status options", () => {
  assert.deepEqual(TAG_STATUS_OPTIONS, ["启用", "停用"]);
});

test("only exposes manual and case tags as mutable tag types", () => {
  assert.deepEqual(TAG_MUTABLE_TYPE_OPTIONS, ["人工标签", "案件标签"]);
  assert.equal(isMutableTag("人工标签"), true);
  assert.equal(isMutableTag("案件标签"), true);
  assert.equal(isMutableTag("系统规则标签"), false);
  assert.equal(isMutableTag({ tag_type: "第三方标签" }), false);
});

test("seed data covers required tag types and both scopes", () => {
  const { tags } = createInitialTagManagementState();
  const tagTypes = new Set(tags.map((item) => item.tag_type));
  const scopes = new Set(tags.map((item) => item.scope));

  assert.ok(tagTypes.has("人工标签"));
  assert.ok(tagTypes.has("案件标签"));
  assert.ok(tagTypes.has("系统规则标签"));
  assert.ok(tagTypes.has("第三方标签"));
  assert.ok(scopes.has("全局"));
  assert.ok(scopes.has("项目"));
  assert.ok(tags.some((item) => item.is_active === false));
});

test("seed tag logs no longer record dictionary-level confidence or evidence changes", () => {
  const { tags } = createInitialTagManagementState();
  const changedFields = tags.flatMap((tag) => (tag.logs || []).flatMap((log) => (log.changes || []).map((change) => change.field)));

  assert.equal(changedFields.includes("可信度"), false);
  assert.equal(changedFields.includes("证据说明"), false);
});

test("filters search tags only by tag name while keeping other filter dimensions", () => {
  const { tags } = createInitialTagManagementState();

  const searched = applyTagFilters(tags, {
    search: "Exchange",
    tagType: "第三方标签",
    scope: "全局",
    confidence: "高",
    status: "启用",
    source: "浏览器标签库"
  });

  assert.equal(searched.length, 1);
  assert.equal(searched[0].tag_name, "Exchange");

  assert.equal(applyTagFilters(tags, { search: "Etherscan" }).length, 0);
  assert.equal(applyTagFilters(tags, { search: "进一步核验归属" }).length, 0);
});

test("binding records remain available and include tag types", () => {
  const state = createInitialTagManagementState();
  const manualBinding = state.bindingRecords.find((item) => item.binding_id === "BIND-0102");
  const systemBinding = state.bindingRecords.find((item) => item.binding_id === "BIND-0201");

  assert.ok(state.bindingRecords.length > 0);
  assert.ok(state.bindingRecords.every((item) => typeof item.tag_type === "string" && item.tag_type.length > 0));
  assert.equal(manualBinding.source, "人工添加");
  assert.equal(manualBinding.confidence, "中");
  assert.equal(systemBinding.source, "系统规则命中");
  assert.equal(systemBinding.confidence, "低");

  assert.equal(applyBindingFilters(state.bindingRecords, { search: "TPlatform1x9V4eA7bC2dF5gH8kL1nP3qR6" }).length, 0);
  assert.ok(applyBindingFilters(state.bindingRecords, { search: "平台收款地址" }).length > 0);
});

test("creating a mutable tag appends the record and a creation log", () => {
  const state = createInitialTagManagementState();

  const nextState = createTag(state, {
    tag_name: "疑似交易所充值地址",
    tag_type: "人工标签",
    scope: "项目",
    project: "东南亚跑分团伙监控",
    confidence: "待复核",
    source: "人工创建",
    source_detail: "分析师补录",
    evidence: "近期多笔转入后流向同一热钱包。",
    is_active: true,
    remark: "Demo test"
  }, {
    actor: "测试分析师",
    now: "2026-07-06 12:00"
  });

  const created = nextState.tags.find((item) => item.tag_name === "疑似交易所充值地址");
  assert.ok(created);
  assert.equal(created.created_by, "测试分析师");

  const latestLog = nextState.logs[0];
  assert.equal(latestLog.action, "新增标签");
  assert.equal(latestLog.tag_name, "疑似交易所充值地址");
  assert.equal(latestLog.reason, "新增标签");
});

test("createTag rejects immutable system and third-party tag types", () => {
  const state = createInitialTagManagementState();
  const meta = {
    actor: "测试分析师",
    now: "2026-07-06 12:05"
  };

  assert.throws(() => createTag(state, {
    tag_name: "自动规则命中",
    tag_type: "系统规则标签",
    scope: "全局",
    project: "",
    confidence: "低",
    source: "系统规则命中",
    evidence: "规则命中。",
    is_active: true
  }, meta), /系统规则标签|第三方标签/);

  assert.throws(() => createTag(state, {
    tag_name: "外部导入标签",
    tag_type: "第三方标签",
    scope: "全局",
    project: "",
    confidence: "中",
    source: "浏览器标签库",
    evidence: "第三方导入。",
    is_active: true
  }, meta), /系统规则标签|第三方标签/);
});

test("editing a mutable tag updates values and records field-level change logs", () => {
  const state = createInitialTagManagementState();
  const target = state.tags.find((item) => item.tag_name === "疑似归集地址");

  const nextState = editTag(state, target.tag_id, {
    tag_name: "疑似归集账户",
    confidence: "中",
    evidence: "补充近期归集链路与交易所热钱包交互证据。",
    remark: "补充为标签字典备注",
    is_active: true
  }, {
    actor: "周分析",
    now: "2026-07-06 12:10",
    reason: "补充人工复核结果"
  });

  const updated = nextState.tags.find((item) => item.tag_id === target.tag_id);
  assert.equal(updated.tag_name, "疑似归集账户");
  assert.equal(updated.confidence, target.confidence);
  assert.equal(updated.evidence, target.evidence);
  assert.equal(updated.remark, "补充为标签字典备注");

  const latestLog = nextState.logs[0];
  assert.equal(latestLog.action, "编辑标签");
  assert.equal(latestLog.tag_name, "疑似归集账户");
  assert.equal(latestLog.reason, "补充人工复核结果");
  assert.ok(latestLog.changes.some((item) => item.field === "标签名称"));
  assert.ok(latestLog.changes.some((item) => item.field === "备注"));
  assert.equal(latestLog.changes.some((item) => item.field === "可信度"), false);
  assert.equal(latestLog.changes.some((item) => item.field === "证据说明"), false);
});

test("editTag rejects edits for immutable system and third-party tags", () => {
  const state = createInitialTagManagementState();
  const systemTag = state.tags.find((item) => item.tag_type === "系统规则标签");
  const thirdPartyTag = state.tags.find((item) => item.tag_type === "第三方标签");
  const meta = {
    actor: "周分析",
    now: "2026-07-06 12:15",
    reason: "尝试编辑"
  };

  assert.throws(() => editTag(state, systemTag.tag_id, { tag_name: "系统标签改名" }, meta), /不可编辑|系统规则标签|第三方标签/);
  assert.throws(() => editTag(state, thirdPartyTag.tag_id, { tag_name: "第三方标签改名" }, meta), /不可编辑|系统规则标签|第三方标签/);
});

test("toggling a tag changes active status and records enable or disable logs", () => {
  const state = createInitialTagManagementState();
  const activeTag = state.tags.find((item) => item.tag_name === "多地址汇入");

  const disabledState = toggleTagActive(state, activeTag.tag_id, false, {
    actor: "系统管理员",
    now: "2026-07-06 12:20",
    reason: "规则误报待复核"
  });

  const disabledTag = disabledState.tags.find((item) => item.tag_id === activeTag.tag_id);
  assert.equal(disabledTag.is_active, false);
  assert.equal(disabledState.logs[0].action, "停用标签");
  assert.equal(disabledState.logs[0].reason, "规则误报待复核");

  const enabledState = toggleTagActive(disabledState, activeTag.tag_id, true, {
    actor: "系统管理员",
    now: "2026-07-06 12:30",
    reason: "人工确认后恢复使用"
  });

  const enabledTag = enabledState.tags.find((item) => item.tag_id === activeTag.tag_id);
  assert.equal(enabledTag.is_active, true);
  assert.equal(enabledState.logs[0].action, "启用标签");
  assert.equal(enabledState.logs[0].reason, "人工确认后恢复使用");
});

test("tag management UI removes standalone log tab and moves confidence to binding records", () => {
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");

  assert.match(source, /标签绑定记录 \(\{filteredBindings\.length\}\)/);
  assert.doesNotMatch(source, /修改日志 \(\{filteredLogs\.length\}\)/);
  assert.match(source, /columns=\{\["标签名称", "标签类型", "标签范围", "适用项目", "来源", "状态", "绑定地址数", "创建人", "更新时间", "操作"\]\}/);
  assert.match(source, /columns=\{\["标签名称", "标签类型", "链", "地址", "地址类型", "绑定范围", "项目", "绑定时间", "添加人", "来源", "可信度", "证据摘要"\]\}/);
  assert.match(source, /title="标签变更记录"/);
});
