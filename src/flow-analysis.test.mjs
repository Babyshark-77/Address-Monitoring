import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import * as flowAnalysis from "./flow-analysis.mjs";

const {
  DEFAULT_FLOW_FILTERS,
  FLOW_ANALYSIS_EXPORT_OPTIONS,
  FLOW_ANALYSIS_TABS,
  buildFlowAnalysisGraph,
  buildFlowAnalysisExportSummary,
  buildFlowSelectionDetail,
  filterFlowAnalysisEdges,
  getFlowAnalysisProcessSteps,
  getFlowAnalysisSummary,
  oneHopRows,
  pathRows
} = flowAnalysis;

test("flow analysis exports required AML investigation tabs and export options", () => {
  assert.deepEqual(FLOW_ANALYSIS_TABS.map(({ id, label }) => ({ id, label })), [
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
  ]);
  assert.deepEqual(FLOW_ANALYSIS_EXPORT_OPTIONS, [
    "一跳关系表",
    "边关系表",
    "路径列表",
    "归集分析表",
    "分发分析表",
    "出金分析表",
    "共同对手方表",
    "跨项目交叉表",
    "对手方汇总表"
  ]);
});

test("edge rows preserve transaction-level evidence fields", () => {
  const rows = filterFlowAnalysisEdges(DEFAULT_FLOW_FILTERS);
  assert.ok(rows.length >= 6);
  for (const row of rows) {
    assert.ok(row.txHash);
    assert.ok(row.blockTime);
    assert.ok(row.fromAddress);
    assert.ok(row.toAddress);
    assert.ok(row.chain);
    assert.ok(row.token);
    assert.ok(Number(row.amount) > 0);
    assert.ok(row.project);
    assert.ok(Array.isArray(row.fromTags));
    assert.ok(Array.isArray(row.toTags));
    assert.ok(["一跳上游", "一跳下游", "二跳", "三跳"].includes(row.hop));
  }
});

test("filters support project seed direction hop amount time and tags", () => {
  const rows = filterFlowAnalysisEdges({
    ...DEFAULT_FLOW_FILTERS,
    project: "东南亚跑分团伙监控",
    seedAddress: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    direction: "下游",
    hopLevel: "三跳",
    minAmount: 50000,
    timeRange: { start: "2026-06-28", end: "2026-06-29" },
    tagFilters: ["Exchange"]
  });
  assert.ok(rows.length >= 1);
  assert.ok(rows.every((row) => row.project === "东南亚跑分团伙监控"));
  assert.ok(rows.every((row) => row.amount >= 50000));
  assert.ok(rows.every((row) => row.direction === "下游"));
  assert.ok(rows.some((row) => [...row.fromTags, ...row.toTags].includes("Exchange")));
});

test("one-hop and path datasets cover upstream downstream and multi-hop results", () => {
  assert.ok(oneHopRows.some((row) => row.direction === "上游"));
  assert.ok(oneHopRows.some((row) => row.direction === "下游"));
  assert.ok(pathRows.some((row) => row.hopLevel === "三跳" && row.pathType.includes("出金")));
  assert.ok(pathRows.some((row) => row.endpointType === "交易所"));
  assert.ok(pathRows.some((row) => row.endpointType === "跨链桥"));
});

test("summary and process steps map transaction detail into investigation flow", () => {
  const summary = getFlowAnalysisSummary(DEFAULT_FLOW_FILTERS);
  assert.ok(summary.transactionCount > 0);
  assert.ok(summary.edgeCount > 0);
  assert.ok(summary.pathCount > 0);
  assert.ok(summary.cashoutCount > 0);

  const steps = getFlowAnalysisProcessSteps(DEFAULT_FLOW_FILTERS);
  assert.deepEqual(steps.map((item) => item.label), [
    "交易明细",
    "from/to 边关系",
    "项目范围过滤",
    "地址标签匹配",
    "一跳关系查询",
    "多跳路径扩展",
    "模式分析",
    "导出资金流结果"
  ]);
  assert.ok(steps.every((step) => Number(step.count) >= 0));
});

test("flow analysis graph builds layered upstream seed and downstream model from filtered edges", () => {
  assert.equal(typeof buildFlowAnalysisGraph, "function");
  const graph = buildFlowAnalysisGraph(DEFAULT_FLOW_FILTERS);
  const rows = filterFlowAnalysisEdges(DEFAULT_FLOW_FILTERS);

  assert.equal(graph.seedAddress, DEFAULT_FLOW_FILTERS.seedAddress);
  assert.equal(graph.edges.length, rows.length);
  assert.deepEqual(graph.layers.map((layer) => layer.id), ["upstream", "seed", "downstream"]);
  assert.ok(graph.layers.find((layer) => layer.id === "upstream").nodes.length >= 2);
  assert.ok(graph.layers.find((layer) => layer.id === "seed").nodes.some((node) => node.address === DEFAULT_FLOW_FILTERS.seedAddress));
  assert.ok(graph.layers.find((layer) => layer.id === "downstream").nodes.length >= 3);

  const seedNode = graph.nodes.find((node) => node.address === DEFAULT_FLOW_FILTERS.seedAddress);
  assert.equal(seedNode.role, "起点地址");
  assert.ok(seedNode.totalIn >= 180000);
  assert.ok(seedNode.totalOut >= 600000);
  assert.ok(seedNode.txCount >= 4);
  assert.ok(seedNode.relatedEdgeIds.includes("EDGE-003"));
  assert.ok(seedNode.pathIds.includes("PATH-FLOW-001"));

  const cashoutEdge = graph.edges.find((edge) => edge.id === "EDGE-004");
  assert.equal(cashoutEdge.fromAddress, "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71");
  assert.equal(cashoutEdge.toAddress, "0xBinanceHotWalletD38c7E1");
  assert.equal(cashoutEdge.layer, "downstream");
  assert.equal(cashoutEdge.edgeType, "交易所出金");
});

test("flow analysis graph resolves short seed input to canonical seed node", () => {
  const graph = buildFlowAnalysisGraph({
    ...DEFAULT_FLOW_FILTERS,
    seedAddress: "TQ9m...sX"
  });

  assert.equal(graph.seedAddress, DEFAULT_FLOW_FILTERS.seedAddress);
  const seedLayer = graph.layers.find((layer) => layer.id === "seed");
  const seedNode = seedLayer.nodes.find((node) => node.address === DEFAULT_FLOW_FILTERS.seedAddress);

  assert.ok(seedNode);
  assert.equal(seedNode.role, "起点地址");
  assert.equal(seedNode.layer, "seed");
});

test("flow selection details expose rich node edge and path fields with highlight metadata", () => {
  assert.equal(typeof buildFlowAnalysisGraph, "function");
  assert.equal(typeof buildFlowSelectionDetail, "function");
  const graph = buildFlowAnalysisGraph(DEFAULT_FLOW_FILTERS);
  const seedNode = graph.nodes.find((node) => node.address === DEFAULT_FLOW_FILTERS.seedAddress);

  const nodeDetail = buildFlowSelectionDetail(graph, { type: "node", id: seedNode.id });
  assert.equal(nodeDetail.type, "node");
  assert.deepEqual(nodeDetail.highlight.nodeIds, [seedNode.id]);
  assert.ok(nodeDetail.highlight.edgeIds.includes("EDGE-003"));
  assert.deepEqual(nodeDetail.fields.map((field) => field.label), [
    "地址",
    "角色",
    "链",
    "标签",
    "累计流入",
    "累计流出",
    "交易笔数",
    "关联边"
  ]);

  const edgeDetail = buildFlowSelectionDetail(graph, { type: "edge", id: "EDGE-004" });
  assert.equal(edgeDetail.type, "edge");
  assert.deepEqual(edgeDetail.highlight.edgeIds, ["EDGE-004"]);
  assert.deepEqual(edgeDetail.fields.map((field) => field.label), [
    "from",
    "to",
    "链",
    "币种",
    "金额",
    "交易哈希",
    "区块时间",
    "路径ID",
    "边类型"
  ]);
  assert.equal(edgeDetail.fields.find((field) => field.label === "交易哈希").value, "0xbsc-binance-cashout-87500");
  assert.equal(edgeDetail.fields.find((field) => field.label === "路径ID").value, "PATH-FLOW-001");

  const pathDetail = buildFlowSelectionDetail(graph, { type: "path", id: "PATH-FLOW-004" });
  assert.equal(pathDetail.type, "path");
  assert.equal(pathDetail.highlight.pathId, "PATH-FLOW-004");
  assert.deepEqual(pathDetail.fields.map((field) => field.label), [
    "路径ID",
    "路径",
    "层级",
    "终点类型",
    "累计金额",
    "关联交易哈希"
  ]);
  assert.match(pathDetail.fields.find((field) => field.label === "路径").value, /TMix/);

  const sparseDetail = buildFlowSelectionDetail(
    { nodes: [{ id: "node:missing", address: "TEmpty" }], edges: [], paths: [], layers: [] },
    { type: "node", id: "node:missing" }
  );
  assert.ok(sparseDetail.fields.some((field) => field.label === "链" && field.value === "-"));
  assert.ok(sparseDetail.fields.every((field) => field.value !== "--"));
});

test("export summary carries selected deliverables and current filters", () => {
  const summary = buildFlowAnalysisExportSummary({
    filters: DEFAULT_FLOW_FILTERS,
    selectedExports: ["边关系表", "路径列表"]
  });
  assert.equal(summary.format, "Excel");
  assert.deepEqual(summary.selectedExports, ["边关系表", "路径列表"]);
  assert.equal(summary.project, DEFAULT_FLOW_FILTERS.project);
  assert.equal(summary.seedAddress, DEFAULT_FLOW_FILTERS.seedAddress);
});

test("flow analysis UI source exposes AML workbench controls and version 1.4.1", () => {
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const packageLock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const changelog = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");

  assert.equal(packageJson.version, "1.4.1");
  assert.equal(packageLock.version, "1.4.1");
  assert.equal(packageLock.packages[""].version, "1.4.1");
  assert.match(source, /const APP_VERSION = "1\.4\.1";/);
  assert.match(source, /FLOW_ANALYSIS_EXPORT_OPTIONS/);
  assert.match(source, /选择项目/);
  assert.match(source, /输入起点地址/);
  assert.match(source, /选择方向/);
  assert.match(source, /选择层级/);
  assert.match(source, /金额阈值/);
  assert.match(source, /过滤标签/);
  assert.match(source, /导出分析结果/);
  assert.match(source, /flow-process-chain/);
  assert.doesNotMatch(source, /className="flow-result-card-grid"/);
  assert.doesNotMatch(source, /exportScopeLabel/);
  assert.doesNotMatch(source, /detail\("导出选项"/);
  assert.match(styles, /\.flow-analysis-workbench/);
  assert.match(styles, /\.flow-process-chain/);
  assert.match(changelog, /## 1\.4\.1 - 2026-07-06/);
});

test("flow analysis result tabs expose required investigator tables", () => {
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  assert.deepEqual(FLOW_ANALYSIS_TABS.map((tab) => tab.label), [
    "资金流图谱",
    "一跳关系",
    "边关系表",
    "路径列表",
    "归集分析",
    "分发分析",
    "出金分析",
    "共同对手方",
    "跨项目交叉",
    "对手方汇总"
  ]);
  assert.match(source, /交易哈希/);
  assert.match(source, /区块时间/);
  assert.match(source, /from 地址标签/);
  assert.match(source, /to 地址标签/);
  assert.doesNotMatch(source, /resultTabSummary/);
  assert.doesNotMatch(source, /证据详情/);
  assert.match(source, /actions=\{\["复制哈希"\]\}/);
});

test("FlowPanelV130 source wires graph selection to detail panel without export task actions", () => {
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  const start = source.indexOf("function FlowPanelV130");
  const end = source.indexOf("function FlowPanel(", start);
  const panelSource = source.slice(start, end);

  assert.match(panelSource, /buildFlowAnalysisGraph/);
  assert.match(panelSource, /buildFlowSelectionDetail/);
  assert.match(panelSource, /flow-v130-graph-shell/);
  assert.match(panelSource, /flow-v130-detail-panel/);
  assert.match(panelSource, /const \[activeTab, setActiveTab\] = useState\("graph"\);/);
  assert.match(panelSource, /const focusGraphSelection = \(nextSelection\) => \{\s*setSelection\(nextSelection\);\s*setActiveTab\("graph"\);\s*\};/);
  assert.match(panelSource, /setSelection\(\{ type: "node"/);
  assert.match(panelSource, /setSelection\(\{ type: "edge"/);
  assert.match(panelSource, /setSelection\(\{ type: "path"/);
  assert.match(panelSource, /onClick=\{\(\) => focusGraphSelection\(\{ type: "node", id: node\.id \}\)\}/);
  assert.match(panelSource, /onClick=\{\(\) => focusGraphSelection\(\{ type: "path", id: path\.id \}\)\}/);
  assert.match(panelSource, /onClick=\{\(\) => focusGraphSelection\(\{ type: "edge", id: row\.id \}\)\}/);
  assert.match(panelSource, /className="hash-link hash-link-compact"/);
  assert.doesNotMatch(panelSource, /证据详情/);
  assert.doesNotMatch(panelSource, /创建导出任务/);
  assert.match(styles, /\.flow-v130-graph-shell/);
  assert.match(styles, /\.flow-v130-graph-layers/);
  assert.match(styles, /\.flow-v130-detail-panel/);
  assert.match(styles, /\.flow-v130-node\.is-active/);
  assert.match(styles, /\.flow-v130-edge\.is-active/);
});

test("FlowPanelV130 renders graph only as the active graph tab and constrains graph height", () => {
  const source = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  const start = source.indexOf("function FlowPanelV130");
  const end = source.indexOf("function FlowPanel(", start);
  const panelSource = source.slice(start, end);
  const jsxSource = panelSource.slice(panelSource.lastIndexOf("return ("));

  assert.match(panelSource, /if \(activeTab === "graph"\) \{[\s\S]*return \(\s*<div className="flow-v130-graph-shell">/);
  assert.equal(jsxSource.includes("flow-v130-graph-shell"), false);
  assert.ok(jsxSource.indexOf("{renderCurrentTable()}") > -1);
  assert.match(styles, /\.flow-v130-graph-shell\s*\{[\s\S]*align-items:\s*start;/);
  assert.match(styles, /\.flow-v130-graph-main\s*\{[\s\S]*max-height:\s*760px;[\s\S]*overflow:\s*auto;/);
  assert.match(styles, /\.flow-v130-detail-panel\s*\{[\s\S]*max-height:\s*760px;[\s\S]*overflow:\s*auto;/);
});

test("FlowPanelV130 keeps graph detail side-by-side through 1280px and stacks only on mobile", () => {
  const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  const mediaBlock = (query) => {
    const start = styles.indexOf(`@media (${query})`);
    assert.notEqual(start, -1);
    const next = styles.indexOf("@media", start + 1);
    return styles.slice(start, next === -1 ? styles.length : next);
  };
  const desktopNarrowBlock = mediaBlock("max-width: 1280px");
  const mobileBlock = mediaBlock("max-width: 820px");

  assert.doesNotMatch(desktopNarrowBlock, /\.flow-v130-graph-shell\s*\{[\s\S]*grid-template-columns:\s*1fr;/);
  assert.doesNotMatch(desktopNarrowBlock, /\.flow-v130-graph-layers\s*\{[\s\S]*grid-template-columns:\s*1fr;/);
  assert.match(mobileBlock, /\.flow-v130-graph-shell\s*\{[\s\S]*grid-template-columns:\s*1fr;/);
  assert.match(mobileBlock, /\.flow-v130-graph-layers\s*\{[\s\S]*grid-template-columns:\s*1fr;/);
});
