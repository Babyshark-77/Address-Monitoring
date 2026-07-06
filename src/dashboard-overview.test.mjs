import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const modulePath = new URL("./dashboard-overview.mjs", import.meta.url);

async function loadDashboardModule() {
  assert.ok(existsSync(modulePath), "src/dashboard-overview.mjs should exist");
  return import(`${modulePath.href}?ts=${Date.now()}`);
}

test("dashboard overview data covers required metrics, sync states and trend rows", async () => {
  const dashboard = await loadDashboardModule();

  assert.deepEqual(dashboard.DASHBOARD_METRIC_LABELS, ["项目总数", "监控地址数", "交易明细数", "当前余额估值"]);
  assert.equal(dashboard.dashboardOverviewMetrics.projectTotal, 5);
  assert.equal(dashboard.dashboardOverviewMetrics.activeProjects, 2);
  assert.equal(dashboard.dashboardOverviewMetrics.pausedProjects, 1);
  assert.equal(dashboard.dashboardOverviewMetrics.monitorAddressTotal, 1124);
  assert.equal(dashboard.dashboardOverviewMetrics.todayNewAddresses, 46);
  assert.equal(dashboard.dashboardOverviewMetrics.transactionDetailTotal, 172931);
  assert.equal(dashboard.dashboardOverviewMetrics.todayNewTransactionDetails, 1284);
  assert.equal(dashboard.dashboardOverviewMetrics.balanceEstimate, 2013500);
  assert.equal(dashboard.dashboardOverviewMetrics.majorAssets, "USDT / USDC 为主");

  assert.equal(dashboard.dashboardFundTrend.length, 7);
  assert.deepEqual(
    dashboard.dashboardFundTrend.map((item) => [item.day, item.externalIn, item.externalOut]),
    [
      ["06-23", 320000, 180000],
      ["06-24", 410000, 260000],
      ["06-25", 380000, 220000],
      ["06-26", 520000, 430000],
      ["06-27", 460000, 390000],
      ["06-28", 610000, 570000],
      ["06-29", 740000, 680000]
    ]
  );

  assert.deepEqual(dashboard.chainSyncRows.map((item) => item.chain), ["TRON", "Ethereum", "BSC", "Polygon", "BASE"]);
  assert.deepEqual(new Set(dashboard.chainSyncRows.map((item) => item.status)), new Set(["normal", "retrying", "abnormal", "paused"]));
  assert.ok(dashboard.chainSyncRows.every((item) => item.latestSyncedAt && Number.isInteger(item.currentBlockHeight) && Number.isInteger(item.pendingTasks)));
  assert.ok(dashboard.chainSyncRows.filter((item) => item.status === "retrying" || item.status === "abnormal").every((item) => item.errorSummary));
});

test("dashboard risk summary and statistic events cover required statistic types", async () => {
  const dashboard = await loadDashboardModule();
  const requiredTypes = [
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

  assert.deepEqual(dashboard.riskSummaryItems.map((item) => item.label), [
    "大额交易",
    "余额清空",
    "多地址集中转入",
    "多地址集中转出",
    "交易所交互",
    "风险标签命中"
  ]);
  assert.equal(dashboard.riskSummaryItems.some((item) => item.label === "多地址归集"), false);

  assert.ok(dashboard.statisticEventRows.length >= 10);
  assert.deepEqual(new Set(dashboard.STATISTIC_EVENT_TYPES), new Set(["全部统计类型", ...requiredTypes]));
  for (const type of requiredTypes) {
    assert.ok(dashboard.statisticEventRows.some((item) => item.statType === type), `${type} should have a mock event`);
  }

  for (const row of dashboard.statisticEventRows) {
    assert.ok(row.statType);
    assert.ok(row.project);
    assert.ok(row.chain);
    assert.ok(row.address);
    assert.ok(row.triggeredAt);
    assert.ok(row.txHash);
    assert.ok(row.amount);
    assert.ok(Array.isArray(row.addressTags));
    assert.equal(Object.hasOwn(row, "hitTags"), false);
    assert.ok(row.description);
    assert.ok(row.ruleDescription);
    assert.ok(row.txDetail);
    assert.ok(row.recommendation);
  }
});

test("dashboard statistic events expose explorer URLs by chain", async () => {
  const dashboard = await loadDashboardModule();

  assert.equal(
    dashboard.getStatisticEventExplorerUrl({ chain: "TRON", txHash: "abc123" }),
    "https://tronscan.org/#/transaction/abc123"
  );
  assert.equal(
    dashboard.getStatisticEventExplorerUrl({ chain: "Ethereum", txHash: "0xeth" }),
    "https://etherscan.io/tx/0xeth"
  );
  assert.equal(
    dashboard.getStatisticEventExplorerUrl({ chain: "BASE", txHash: "0xbase" }),
    "https://basescan.org/tx/0xbase"
  );
});

test("dashboard statistic event filters support type and time range", async () => {
  const dashboard = await loadDashboardModule();

  const largeTransactions = dashboard.applyStatisticEventFilters(dashboard.statisticEventRows, {
    statType: "大额交易",
    timeRange: "最近 7 天"
  });
  assert.ok(largeTransactions.length >= 1);
  assert.ok(largeTransactions.every((item) => item.statType === "大额交易"));

  const recentRows = dashboard.applyStatisticEventFilters(dashboard.statisticEventRows, {
    statType: "全部统计类型",
    timeRange: "最近 24 小时"
  });
  assert.ok(recentRows.length >= 1);
  assert.ok(recentRows.length < dashboard.statisticEventRows.length);
  assert.ok(recentRows.every((item) => item.within24h));
});

test("dashboard UI keeps 1.2.8 release notes while current version advances", () => {
  const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const packageLock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const changelog = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  const dashboardSource = readFileSync(new URL("./dashboard-overview.mjs", import.meta.url), "utf8");
  const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

  assert.match(packageJson.version, /^1\.\d+\.\d+$/);
  assert.equal(packageLock.version, packageJson.version);
  assert.equal(packageLock.packages[""].version, packageJson.version);
  assert.match(changelog, /## 1\.2\.8 - 2026-07-06/);
  assert.match(changelog, /统计事件明细/);
  assert.match(source, new RegExp(`const APP_VERSION = "${packageJson.version.replaceAll(".", "\\.")}";`));

  assert.match(dashboardSource, /监控地址数/);
  assert.match(dashboardSource, /交易明细数/);
  assert.match(source, /统计事件明细/);
  assert.match(source, /查看统计事件详情/);
  assert.match(source, /复制交易哈希/);
  assert.match(dashboardSource, /多地址集中转入/);
  assert.doesNotMatch(dashboardSource, /多地址归集/);
  assert.match(source, /columns=\{\["项目", "项目状态", "监控地址数", "外部流入", "外部流出", "内部互转", "最新交易时间", "操作"\]\}/);
  assert.match(source, /dataKey="externalIn"/);
  assert.match(source, /dataKey="externalOut"/);
  assert.match(source, /className="split dashboard-split"/);
  assert.match(source, /className="dashboard-stat-table"/);
  assert.match(source, /colgroup=\{dashboardStatColgroup\}/);
  assert.match(source, /columns=\{\["统计类型", "项目", "链", "地址", "触发时间", "关联交易哈希", "关联金额", "地址标签", "操作"\]\}/);
  assert.doesNotMatch(source, /"命中标签", "说明"/);
  assert.doesNotMatch(source, /event\.hitTags/);
  assert.doesNotMatch(source, /actions=\{\["查看详情", "查看交易", "查看地址"\]\}/);
  assert.match(source, /actions=\{\["查看详情", "跳转到浏览器"\]\}/);
  assert.doesNotMatch(source, /统计事件操作收敛为查看详情和跳转浏览器/);
  assert.match(changelog, /新增“跳转到浏览器”/);
  assert.match(source, /openBrowserLink\(getStatisticEventExplorerUrl\(event\), pushToast, "已模拟跳转区块链浏览器"\)/);
  assert.match(source, /<div className="top-actions">\s*<div className="user-chip"/s);
  assert.doesNotMatch(source, /<label className="select-label">\s*项目\s*<select value=\{project\.id\}/s);
  assert.doesNotMatch(source, /select-label-plain/);
  assert.match(dashboardSource, /addressTags/);
  assert.doesNotMatch(dashboardSource, /hitTags/);
  assert.match(source, /dashboard-cell-ellipsis/);
  assert.match(source, /dashboard-cell-wrap/);
  assert.match(source, /dashboard-cell-actions/);
  assert.match(styles, /\.dashboard-split\s*\{/);
  assert.match(styles, /align-items:\s*start/);
  assert.match(styles, /\.dashboard-stat-table table\s*\{/);
  assert.match(styles, /table-layout:\s*fixed/);
  assert.match(styles, /\.dashboard-stat-table th:last-child,\s*\.dashboard-stat-table td:last-child\s*\{/);
  assert.match(styles, /position:\s*sticky/);
});
