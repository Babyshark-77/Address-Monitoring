import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const modulePath = new URL("./task-log.mjs", import.meta.url);

async function loadTaskLogModule() {
  assert.ok(existsSync(modulePath), "src/task-log.mjs should exist");
  return import(`${modulePath.href}?ts=${Date.now()}`);
}

test("task log module exposes required ingestion fields, statuses, sources and actions", async () => {
  const taskLog = await loadTaskLogModule();
  const state = taskLog.createInitialTaskLogState();
  const logs = state.ingestionLogs;

  assert.deepEqual(taskLog.INGESTION_COLUMNS, [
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
  ]);

  assert.deepEqual(taskLog.INGESTION_SOURCE_OPTIONS, ["全部来源", "API / Webhook", "MQ", "补扫", "文件导入"]);
  assert.deepEqual(taskLog.INGESTION_STATUS_OPTIONS, ["全部状态", "接收中", "处理中", "成功", "部分成功", "失败"]);
  assert.ok(logs.some((item) => item.status === "success"));
  assert.ok(logs.some((item) => item.status === "partial_success"));
  assert.ok(logs.some((item) => item.status === "failed"));
  assert.ok(logs.some((item) => item.status === "processing"));

  const successLog = logs.find((item) => item.status === "success");
  const partialLog = logs.find((item) => item.status === "partial_success");
  const failedLog = logs.find((item) => item.status === "failed");
  const processingLog = logs.find((item) => item.status === "processing");

  assert.deepEqual(taskLog.getIngestionActions(successLog), ["详情"]);
  assert.deepEqual(taskLog.getIngestionActions(partialLog), ["详情", "重处理"]);
  assert.deepEqual(taskLog.getIngestionActions(failedLog), ["详情", "重处理"]);
  assert.deepEqual(taskLog.getIngestionActions(processingLog), ["详情"]);

  assert.deepEqual(taskLog.INGESTION_PIPELINE_STEPS, [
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
  ]);
});

test("task log module exposes required scan task fields and action transitions", async () => {
  const taskLog = await loadTaskLogModule();
  const state = taskLog.createInitialTaskLogState();
  const scans = state.scanTasks;

  assert.deepEqual(taskLog.SCAN_COLUMNS, [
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
  ]);

  assert.deepEqual(taskLog.SCAN_STATUS_OPTIONS, ["全部状态", "等待中", "执行中", "暂停", "重试中", "成功", "失败"]);
  assert.deepEqual(taskLog.SCAN_TYPE_OPTIONS, [
    "全部任务类型",
    "地址首次导入补扫",
    "监听缺口补齐",
    "时间范围补扫",
    "区块范围补扫",
    "生命周期复核"
  ]);

  assert.ok(scans.some((item) => item.taskType === "地址首次导入补扫"));
  assert.ok(scans.some((item) => item.taskType === "监听缺口补齐"));
  assert.ok(scans.some((item) => item.taskType === "时间范围补扫"));
  assert.ok(scans.some((item) => item.taskType === "区块范围补扫"));
  assert.ok(scans.some((item) => item.taskType === "生命周期复核"));

  assert.deepEqual(taskLog.getScanActions(scans.find((item) => item.status === "running")), ["详情", "暂停"]);
  assert.deepEqual(taskLog.getScanActions(scans.find((item) => item.status === "retrying")), ["详情", "暂停"]);
  assert.deepEqual(taskLog.getScanActions(scans.find((item) => item.status === "paused")), ["详情", "恢复"]);
  assert.deepEqual(taskLog.getScanActions(scans.find((item) => item.status === "failed")), ["详情", "重试"]);
  assert.deepEqual(taskLog.getScanActions(scans.find((item) => item.status === "success")), ["详情"]);
  assert.deepEqual(taskLog.getScanActions(scans.find((item) => item.status === "pending_scan")), ["详情"]);

  const retriedState = taskLog.retryScanTask(state, scans.find((item) => item.status === "failed").id, {
    now: "2026-07-06 10:30"
  });
  const retriedTask = retriedState.scanTasks.find((item) => item.status === "retrying" && item.updatedAt === "2026-07-06 10:30");
  assert.ok(retriedTask);
  assert.ok(retriedTask.retryCount >= 1);
});

test("task log module exposes required export fields, button rules and re-export behavior", async () => {
  const taskLog = await loadTaskLogModule();
  const state = taskLog.createInitialTaskLogState();
  const exportTasks = state.exportTasks;

  assert.deepEqual(taskLog.EXPORT_COLUMNS, [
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
  ]);

  assert.deepEqual(taskLog.EXPORT_STATUS_OPTIONS, ["全部状态", "排队中", "处理中", "成功", "失败"]);
  assert.ok(exportTasks.some((item) => item.status === "success"));
  assert.ok(exportTasks.some((item) => item.status === "processing"));
  assert.ok(exportTasks.some((item) => item.status === "failed"));
  assert.ok(exportTasks.some((item) => item.status === "queued"));

  assert.deepEqual(taskLog.getExportActions(exportTasks.find((item) => item.status === "success")), ["下载"]);
  assert.deepEqual(taskLog.getExportActions(exportTasks.find((item) => item.status === "failed")), ["查看原因", "重新导出"]);
  assert.deepEqual(taskLog.getExportActions(exportTasks.find((item) => item.status === "processing")), []);
  assert.deepEqual(taskLog.getExportActions(exportTasks.find((item) => item.status === "queued")), []);

  const recreatedState = taskLog.recreateExportTask(state, exportTasks.find((item) => item.status === "failed").id, {
    now: "2026-07-06 11:00",
    createdBy: "林研判"
  });

  assert.equal(recreatedState.exportTasks.length, state.exportTasks.length + 1);
  assert.equal(recreatedState.exportTasks[0].status, "queued");
  assert.notEqual(recreatedState.exportTasks[0].id, exportTasks.find((item) => item.status === "failed").id);
});

test("changelog keeps 1.2.6 task log release notes while current version advances", () => {
  const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const packageLock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const changelog = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");

  assert.match(packageJson.version, /^1\.\d+\.\d+$/);
  assert.equal(packageLock.version, packageJson.version);
  assert.equal(packageLock.packages[""].version, packageJson.version);
  assert.match(changelog, /## 1\.2\.6 - 2026-07-06/);
  assert.match(changelog, /数据任务与日志/);
  assert.match(source, new RegExp(`const APP_VERSION = "${packageJson.version.replaceAll(".", "\\.")}";`));
});

test("main task log page wires new dialog content and removes stale task behaviors", () => {
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

  assert.match(source, /接入批次详情/);
  assert.match(source, /补扫任务详情/);
  assert.match(source, /重处理接入批次/);
  assert.match(source, /重新导出任务/);
  assert.match(source, /原始数据样例 raw payload/);
  assert.match(source, /复制 JSON|复制JSON/);
  assert.match(source, /系统将按原筛选条件重新创建导出任务。/);
  assert.doesNotMatch(source, /下载导出任务/);
  assert.doesNotMatch(source, /本次发布聚焦标签字典与地址打标记录拆分/);
  assert.match(source, /本次发布聚焦数据任务与日志优化/);
  assert.doesNotMatch(source, /typeLabel/);
  assert.doesNotMatch(source, /状态轻量筛选/);
  assert.match(source, /className="task-log-table task-log-ingestion-table"/);
  assert.match(source, /className="task-log-table task-log-scan-table"/);
  assert.match(source, /className="task-log-table task-log-export-table"/);
  assert.match(source, /task-cell-ellipsis/);
  assert.match(source, /task-cell-wrap/);
  assert.match(source, /task-cell-actions/);
  assert.match(styles, /\.task-log-table\s+table\s*\{/);
  assert.match(styles, /\.task-log-table th:last-child,\s*\.task-log-table td:last-child\s*\{/);
  assert.match(styles, /position:\s*sticky/);
  assert.match(styles, /\.task-cell-ellipsis\s*\{/);
  assert.match(styles, /\.task-cell-wrap\s*\{/);
  assert.match(styles, /\.task-cell-actions\s*\{/);
});
