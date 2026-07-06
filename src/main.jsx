import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  BadgeCheck,
  BellDot,
  BookOpen,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Copy,
  DatabaseZap,
  Download,
  Eye,
  FileClock,
  FileDown,
  Filter,
  GitBranch,
  Globe2,
  History,
  Info,
  KeyRound,
  Layers3,
  ListChecks,
  Network,
  Pause,
  Play,
  Plus,
  RefreshCcw,
  Search,
  Settings,
  ShieldCheck,
  Tags,
  UsersRound,
  WalletCards,
  X
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import "./styles.css";
import {
  applyTransactionFilters,
  summarizeFilterRange,
  transactionDetailRecords as transactions,
  transactionExportFields,
  transactionFilterOptions
} from "./transaction-details.mjs";
import {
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
  createTag,
  editTag,
  toggleTagActive,
  getTagStatusLabel,
  isMutableTag,
  summarizeEvidence
} from "./tag-management.mjs";
import {
  TASK_LOG_CHAIN_OPTIONS,
  INGESTION_COLUMNS,
  SCAN_COLUMNS,
  EXPORT_COLUMNS,
  INGESTION_SOURCE_OPTIONS,
  INGESTION_STATUS_OPTIONS,
  SCAN_STATUS_OPTIONS,
  SCAN_TYPE_OPTIONS,
  EXPORT_STATUS_OPTIONS,
  EXPORT_TYPE_OPTIONS,
  createInitialTaskLogState,
  applyIngestionFilters,
  applyScanFilters,
  applyExportFilters,
  getTaskStatusLabel,
  getIngestionActions,
  getScanActions,
  getExportActions,
  pauseScanTask,
  resumeScanTask,
  retryScanTask,
  recreateExportTask
} from "./task-log.mjs";
import {
  DASHBOARD_METRIC_LABELS,
  dashboardOverviewMetrics,
  dashboardFundTrend,
  CHAIN_SYNC_STATUS_LABELS,
  chainSyncRows,
  riskSummaryItems,
  STATISTIC_EVENT_TYPES,
  STATISTIC_EVENT_TIME_RANGES,
  statisticEventRows,
  applyStatisticEventFilters,
  getStatisticEventExplorerUrl
} from "./dashboard-overview.mjs";
import {
  DEFAULT_FLOW_FILTERS,
  FLOW_ANALYSIS_EXPORT_OPTIONS,
  FLOW_ANALYSIS_TABS,
  buildFlowAnalysisGraph,
  buildFlowAnalysisExportSummary,
  buildFlowSelectionDetail,
  cashoutCandidateRows,
  collectCandidateRows,
  commonCounterpartyRows,
  counterpartyRows,
  crossProjectRows,
  distributeCandidateRows,
  filterFlowAnalysisEdges,
  getFlowAnalysisProcessSteps,
  oneHopRows,
  pathRows
} from "./flow-analysis.mjs";

const chains = ["TRON", "Ethereum", "BSC", "Polygon", "BASE"];
const projectOwnerOptions = ["林研判", "周分析", "陈数据", "审计账号"];
const projectCreatorOptions = ["系统管理员", "林研判", "技术运维", "产品运营"];
const projectTagOptions = ["重点监控", "疑似归集", "出金复核", "历史归档", "疑似团伙"];
const addressGroupOptions = ["核心地址组", "观察地址组", "归集复核组", "异常地址组"];
const monitorStatusOptions = ["监控中", "已暂停", "异常"];
const projectAddressTagTypeOptions = ["人工标签", "案件标签"];
const APP_VERSION = "1.4.1";
const RELEASE_NOTES = {
  version: APP_VERSION,
  date: "2026-07-06",
  title: "资金流图谱 Tab 切换修复",
  items: [
    "资金流分析结果区将资金流图谱调整为独立 Tab，默认进入图谱页，避免表格结果被常驻图谱压到首屏下方。",
    "一跳关系、边关系、路径等表格 Tab 只展示对应结果表，地址、路径和路径关系点击会定位图谱详情并自动切回资金流图谱 Tab。",
    "保留节点/边/路径详情联动能力，不恢复旧详情弹窗，也不新增导出任务入口。"
  ]
};

const projects = [
  {
    id: "PRJ-2406-001",
    projectId: "PJID-100001",
    name: "东南亚跑分团伙监控",
    status: "active",
    chains: ["TRON", "BSC"],
    owner: "林研判",
    creator: "产品运营",
    createdAt: "2026-06-02",
    updatedAt: "2026-06-29 15:42",
    addresses: 328,
    activeAddresses: 214,
    txCount: 48216,
    totalIn: 12846000,
    totalOut: 11632000,
    netIn: 1214000,
    externalIn: 9820000,
    externalOut: 8910000,
    internalTransfer: 3836000,
    balance: 1268800,
    latestTx: "2026-06-29 15:42",
    firstTx: "2026-04-18 03:21",
    maxIn: 360000,
    maxOut: 187000,
    topInAddress: "TQ9m...sX",
    topOutAddress: "0x8a6f...5D71",
    topCounterparty: "0xBina...Hot",
    risk: "high",
    description: "重点追踪东南亚跑分链路中的归集、分发与出金地址。",
    labels: ["重点监控", "疑似团伙"],
    remark: ""
  },
  {
    id: "PRJ-2406-002",
    projectId: "PJID-100002",
    name: "博彩平台资金归集分析",
    status: "paused",
    chains: ["TRON", "Ethereum", "Polygon"],
    owner: "周分析",
    creator: "林研判",
    createdAt: "2026-06-08",
    updatedAt: "2026-06-27 11:18",
    addresses: 186,
    activeAddresses: 93,
    txCount: 19342,
    totalIn: 7640000,
    totalOut: 7215000,
    netIn: 425000,
    externalIn: 6320000,
    externalOut: 5870000,
    internalTransfer: 1320000,
    balance: 468000,
    latestTx: "2026-06-27 11:18",
    firstTx: "2026-04-02 12:10",
    maxIn: 122000,
    maxOut: 98000,
    topInAddress: "TQ9m...sX",
    topOutAddress: "0x77e0...7c7B",
    topCounterparty: "0x77e0...7c7B",
    risk: "medium",
    description: "围绕博彩平台相关资金归集地址进行阶段性研判。",
    labels: ["疑似归集", "出金复核"],
    remark: ""
  },
  {
    id: "PRJ-2405-017",
    projectId: "PJID-100017",
    name: "疑似交易所出金路径复核",
    status: "active",
    chains: ["Ethereum", "BASE"],
    owner: "陈数据",
    creator: "技术运维",
    createdAt: "2026-05-21",
    updatedAt: "2026-06-29 14:05",
    addresses: 74,
    activeAddresses: 51,
    txCount: 8341,
    totalIn: 5120000,
    totalOut: 4985000,
    netIn: 135000,
    externalIn: 4860000,
    externalOut: 4710000,
    internalTransfer: 260000,
    balance: 182500,
    latestTx: "2026-06-29 14:05",
    firstTx: "2026-03-22 10:33",
    maxIn: 88000,
    maxOut: 54000,
    topInAddress: "0x40E2...29ad",
    topOutAddress: "0x40E2...29ad",
    topCounterparty: "0xOKX...Addr",
    risk: "medium",
    description: "针对交易所热钱包和中转地址做出金路径核验。",
    labels: ["重点监控"],
    remark: ""
  },
  {
    id: "PRJ-2404-009",
    projectId: "PJID-100009",
    name: "历史黑产地址归档项目",
    status: "archived",
    chains: ["TRON"],
    owner: "审计账号",
    creator: "林研判",
    createdAt: "2026-04-12",
    updatedAt: "2026-05-03 08:12",
    addresses: 512,
    activeAddresses: 0,
    txCount: 96200,
    totalIn: 21350000,
    totalOut: 20930000,
    netIn: 420000,
    externalIn: 18400000,
    externalOut: 17980000,
    internalTransfer: 2950000,
    balance: 93000,
    latestTx: "2026-05-03 08:12",
    firstTx: "2025-11-18 09:26",
    maxIn: 640000,
    maxOut: 610000,
    topInAddress: "TArchive...9X",
    topOutAddress: "0x77e0...7c7B",
    topCounterparty: "TMix...43aB",
    risk: "low",
    description: "历史黑产地址归档项目，仅保留查询与导出能力。",
    labels: ["历史归档"],
    remark: ""
  },
  {
    id: "PRJ-2403-021",
    projectId: "PJID-100021",
    name: "测试删除项目",
    status: "deleted",
    chains: ["BSC"],
    owner: "周分析",
    creator: "系统管理员",
    createdAt: "2026-03-11",
    updatedAt: "2026-03-28 10:15",
    addresses: 24,
    activeAddresses: 0,
    txCount: 832,
    totalIn: 420000,
    totalOut: 419500,
    netIn: 500,
    externalIn: 360000,
    externalOut: 358000,
    internalTransfer: 61500,
    balance: 1200,
    latestTx: "2026-03-28 10:15",
    firstTx: "2026-03-11 10:00",
    maxIn: 46000,
    maxOut: 45000,
    topInAddress: "0xTest...BSC",
    topOutAddress: "0xDead...BSC",
    topCounterparty: "0xTest...Peer",
    risk: "low",
    description: "用于演示已删除项目的筛选和只读查看状态。",
    labels: ["历史归档"],
    remark: ""
  }
];

const addresses = [
  {
    chain: "TRON",
    address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
    status: "monitoring",
    risk: "high",
    globalTags: ["高频交易地址", "USDT大额"],
    projectTags: ["疑似归集地址", "重点监控"],
    projectTagMap: {
      "东南亚跑分团伙监控": ["疑似归集地址", "重点监控地址"],
      "博彩平台资金归集分析": ["资金出口地址"]
    },
    ruleTags: ["多地址汇入", "余额清空"],
    projects: ["东南亚跑分团伙监控", "博彩平台资金归集分析"],
    role: "归集候选",
    balance: 368420,
    usdt: 361200,
    usdc: 0,
    totalIn: 2468000,
    totalOut: 2109580,
    txCount: 1286,
    firstTx: "2026-04-18 03:21",
    lastTx: "2026-06-29 15:42"
  },
  {
    chain: "BSC",
    address: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
    status: "abnormal",
    risk: "high",
    globalTags: ["Bridge", "Contract"],
    projectTags: ["疑似跨链中转"],
    projectTagMap: {
      "东南亚跑分团伙监控": ["疑似跨链中转"]
    },
    ruleTags: ["高频转出"],
    projects: ["东南亚跑分团伙监控"],
    role: "中转地址",
    balance: 90200,
    usdt: 67500,
    usdc: 12200,
    totalIn: 1864000,
    totalOut: 1773800,
    txCount: 742,
    firstTx: "2026-05-11 19:02",
    lastTx: "2026-06-29 13:09"
  },
  {
    chain: "Ethereum",
    address: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
    status: "paused",
    risk: "medium",
    globalTags: ["Exchange"],
    projectTags: ["疑似交易所充值地址"],
    projectTagMap: {
      "疑似交易所出金路径复核": ["疑似交易所充值地址"]
    },
    ruleTags: ["交易所交互地址"],
    projects: ["疑似交易所出金路径复核"],
    role: "出金候选",
    balance: 145000,
    usdt: 72000,
    usdc: 54000,
    totalIn: 992000,
    totalOut: 847000,
    txCount: 318,
    firstTx: "2026-03-22 10:33",
    lastTx: "2026-06-28 22:11"
  },
  {
    chain: "BASE",
    address: "0x2d9FA3E4D1a927D985B12e47a0931f4b665EC91a",
    status: "paused",
    risk: "low",
    globalTags: ["新激活地址"],
    projectTags: ["待复核地址"],
    projectTagMap: {
      "疑似交易所出金路径复核": ["待复核地址"]
    },
    ruleTags: ["新激活地址"],
    projects: ["疑似交易所出金路径复核"],
    role: "观察地址",
    balance: 18540,
    usdt: 0,
    usdc: 18540,
    totalIn: 26000,
    totalOut: 7460,
    txCount: 19,
    firstTx: "2026-06-25 01:13",
    lastTx: "2026-06-29 08:42"
  },
  {
    chain: "Polygon",
    address: "0x77e031F6161b932e3F7dcA91A76Ccc495A5B7c7B",
    status: "removed",
    risk: "medium",
    globalTags: ["Phishing"],
    projectTags: ["已移除"],
    projectTagMap: {
      "博彩平台资金归集分析": ["历史关联地址"],
      "历史黑产地址归档项目": ["已移除"]
    },
    ruleTags: ["多项目交叉地址"],
    projects: ["博彩平台资金归集分析", "历史黑产地址归档项目"],
    role: "历史关联",
    balance: 0,
    usdt: 0,
    usdc: 0,
    totalIn: 438000,
    totalOut: 438000,
    txCount: 88,
    firstTx: "2026-02-11 11:28",
    lastTx: "2026-05-03 08:12"
  }
];

const flowEdges = [
  { from: "TDuk...82xA", to: "TQ9m...sX", token: "USDT", amount: 128000, count: 18, first: "06-21", last: "06-29", label: "多地址汇入", type: "归集" },
  { from: "TPa8...44c2", to: "TQ9m...sX", token: "USDT", amount: 90500, count: 12, first: "06-20", last: "06-29", label: "高频来源", type: "归集" },
  { from: "TQ9m...sX", to: "0x8a6f...5D71", token: "USDT", amount: 187000, count: 6, first: "06-24", last: "06-29", label: "跨链中转", type: "中转" },
  { from: "0x8a6f...5D71", to: "0xBina...Hot", token: "USDT", amount: 87500, count: 2, first: "06-28", last: "06-29", label: "疑似出金", type: "出金" },
  { from: "TQ9m...sX", to: "TMix...43aB", token: "USDT", amount: 360000, count: 1, first: "06-28", last: "06-28", label: "已回滚", type: "异常" }
];

const accounts = [
  {
    username: "linyp",
    displayName: "林研判",
    email: "linyp@internal.local",
    roles: ["分析师"],
    status: "active",
    forceChangePassword: true,
    lastLogin: "2026-06-30 09:28",
    createdBy: "系统管理员",
    created: "2026-05-01",
    updatedAt: "2026-06-30 09:10",
    lockReason: "-"
  },
  {
    username: "chenshuju",
    displayName: "陈数据",
    email: "ops-data@internal.local",
    roles: ["技术运维", "数据运营"],
    status: "active",
    forceChangePassword: false,
    lastLogin: "2026-06-30 08:54",
    createdBy: "系统管理员",
    created: "2026-05-01",
    updatedAt: "2026-06-30 08:55",
    lockReason: "-"
  },
  {
    username: "audit001",
    displayName: "审计账号",
    email: "audit@internal.local",
    roles: ["审计/只读"],
    status: "locked",
    forceChangePassword: true,
    lastLogin: "2026-06-26 16:11",
    createdBy: "林研判",
    created: "2026-05-18",
    updatedAt: "2026-06-26 16:11",
    lockReason: "连续登录失败次数过多"
  }
];

const projectMembers = [
  { username: "linyp", displayName: "林研判", roles: ["分析师"], exportable: true, importAddress: true, taggable: true, canCreateScan: false, status: "active", addedBy: "系统管理员", addedAt: "2026-06-02" },
  { username: "chenshuju", displayName: "陈数据", roles: ["技术运维", "数据运营"], exportable: true, importAddress: true, taggable: true, canCreateScan: true, status: "active", addedBy: "林研判", addedAt: "2026-06-08" },
  { username: "zhoufenxi", displayName: "周分析", roles: ["分析师"], exportable: false, importAddress: false, taggable: false, canCreateScan: false, status: "active", addedBy: "林研判", addedAt: "2026-06-18" },
  { username: "audit001", displayName: "审计账号", roles: ["审计/只读"], exportable: false, importAddress: false, taggable: false, canCreateScan: false, status: "removed", addedBy: "林研判", addedAt: "2026-05-18" }
];

const roles = [
  { id: "RID-0001", name: "超级管理员", code: "ROLE_SUPER_ADMIN", type: "系统内置", sort: 1, dataScope: "全部数据权限", summary: "全部菜单 / 全部按钮 / 全部数据", accountCount: 1, status: "active", creator: "系统", created: "2026-05-01", updatedAt: "2026-06-30 09:18", description: "系统顶级管理角色，禁止修改、删除、禁用。", protected: true },
  { id: "RID-0002", name: "系统管理员", code: "ROLE_SYS_ADMIN", type: "系统内置", sort: 10, dataScope: "全部数据权限", summary: "账号、角色、菜单权限、操作日志", accountCount: 2, status: "active", creator: "系统", created: "2026-05-01", updatedAt: "2026-06-29 18:20", description: "负责系统账号、角色、菜单与审计配置。", protected: false },
  { id: "RID-0003", name: "技术运维", code: "ROLE_OPS", type: "系统内置", sort: 20, dataScope: "全部数据权限", summary: "接入日志、补扫任务、任务重试", accountCount: 1, status: "active", creator: "系统", created: "2026-05-01", updatedAt: "2026-06-28 11:40", description: "负责数据接入、补扫任务和运维排障。", protected: false },
  { id: "RID-0004", name: "分析师", code: "ROLE_ANALYST", type: "系统内置", sort: 30, dataScope: "仅本人数据", summary: "项目读写、地址导入、交易查询、资金流分析", accountCount: 8, status: "active", creator: "系统", created: "2026-05-01", updatedAt: "2026-06-30 09:02", description: "负责案件研判、地址维护与资金流分析。", protected: false },
  { id: "RID-0005", name: "审计/只读", code: "ROLE_AUDITOR", type: "系统内置", sort: 40, dataScope: "全部数据权限", summary: "只读查看、导出记录、操作日志", accountCount: 3, status: "active", creator: "系统", created: "2026-05-01", updatedAt: "2026-06-27 16:10", description: "负责审计追溯和只读复核。", protected: false },
  { id: "RID-0012", name: "数据复核员", code: "ROLE_DATA_REVIEWER", type: "自定义", sort: 50, dataScope: "本部门", summary: "标签复核、地址维护、数据质量检查", accountCount: 0, status: "disabled", creator: "陈数据", created: "2026-06-18", updatedAt: "2026-06-22 13:08", description: "负责数据质量复核和标签复查。", protected: false }
];

const permissionRows = [
  { id: "dashboard", module: "工作台", icon: "Activity", route: "/dashboard", level: 0, menu: true, read: true, create: false, update: false, delete: false, transfer: false, parentId: null },
  { id: "dashboard-overview", parentId: "dashboard", module: "全局概览", icon: "Gauge", route: "/dashboard/overview", level: 1, menu: true, read: true, create: false, update: false, delete: false, transfer: false },
  { id: "projects", module: "项目/案件管理", icon: "Boxes", route: "/projects", level: 0, menu: true, read: true, create: true, update: true, delete: false, transfer: true, parentId: null },
  { id: "projects-list", parentId: "projects", module: "项目列表", icon: "List", route: "/projects/list", level: 1, menu: true, read: true, create: true, update: true, delete: false, transfer: true },
  { id: "projects-detail", parentId: "projects", module: "项目详情", icon: "FolderOpen", route: "/projects/detail", level: 1, menu: true, read: true, create: false, update: true, delete: false, transfer: true },
  { id: "projects-members", parentId: "projects", module: "项目成员/授权", icon: "Users", route: "/projects/members", level: 1, menu: true, read: true, create: true, update: true, delete: true, transfer: false },
  { id: "addresses", module: "地址监控中心", icon: "Wallet", route: "/addresses", level: 0, menu: true, read: true, create: true, update: true, delete: false, transfer: true, parentId: null },
  { id: "addresses-list", parentId: "addresses", module: "地址管理", icon: "MapPinned", route: "/addresses/list", level: 1, menu: true, read: true, create: true, update: true, delete: false, transfer: true },
  { id: "addresses-detail", parentId: "addresses", module: "地址详情", icon: "Fingerprint", route: "/addresses/detail", level: 1, menu: true, read: true, create: false, update: true, delete: false, transfer: true },
  { id: "transactions", module: "交易流水中心", icon: "ArrowDownUp", route: "/transactions", level: 0, menu: true, read: true, create: false, update: false, delete: false, transfer: true, parentId: null },
  { id: "transactions-list", parentId: "transactions", module: "交易明细", icon: "Receipt", route: "/transactions/list", level: 1, menu: true, read: true, create: false, update: false, delete: false, transfer: true },
  { id: "system", module: "系统管理", icon: "Settings", route: "/system", level: 0, menu: true, read: true, create: true, update: true, delete: true, transfer: false, parentId: null },
  { id: "system-accounts", parentId: "system", module: "账号管理", icon: "KeyRound", route: "/system/accounts", level: 1, menu: true, read: true, create: true, update: true, delete: false, transfer: false },
  { id: "system-roles", parentId: "system", module: "角色管理", icon: "UsersRound", route: "/system/roles", level: 1, menu: true, read: true, create: true, update: true, delete: true, transfer: false },
  { id: "system-permission", parentId: "system", module: "菜单权限", icon: "ListChecks", route: "/system/permissions", level: 1, menu: true, read: true, create: false, update: true, delete: false, transfer: false }
];

const fieldPermissions = [
  { page: "账号管理", field: "邮箱", mode: "visible" },
  { page: "账号管理", field: "最近登录时间", mode: "readonly" },
  { page: "项目列表", field: "当前余额估值", mode: "visible" },
  { page: "交易明细", field: "手续费", mode: "visible" },
  { page: "交易明细", field: "raw payload", mode: "hidden" }
];

const departmentOptions = [
  { id: "dept-ops", label: "数据运营中心" },
  { id: "dept-analyst", label: "案件研判组" },
  { id: "dept-audit", label: "合规审计组" }
];

const auditLogs = [
  { time: "2026-06-29 15:31:08", user: "林研判", module: "项目/案件管理", object: "PRJ-2406-001", type: "项目状态变更", before: "已暂停", after: "进行中", result: "成功", ip: "10.2.4.18" },
  { time: "2026-06-29 14:44:22", user: "周分析", module: "地址监控中心", object: "TQ9m...sX", type: "标签修改", before: "待复核", after: "疑似归集地址", result: "成功", ip: "10.2.4.22" },
  { time: "2026-06-29 13:55:19", user: "陈数据", module: "数据任务与日志", object: "SCAN-2087", type: "补扫重试", before: "失败", after: "重试中", result: "成功", ip: "10.2.4.11" },
  { time: "2026-06-29 11:18:35", user: "系统管理员", module: "系统管理", object: "analyst", type: "菜单权限保存", before: "开启 54 项", after: "开启 58 项", result: "成功", ip: "10.2.4.7" }
];

const trend = [
  { day: "06-23", externalIn: 820, externalOut: 760, internalTransfer: 230, netIn: 60 },
  { day: "06-24", externalIn: 1120, externalOut: 940, internalTransfer: 310, netIn: 180 },
  { day: "06-25", externalIn: 960, externalOut: 880, internalTransfer: 260, netIn: 80 },
  { day: "06-26", externalIn: 1480, externalOut: 1320, internalTransfer: 420, netIn: 160 },
  { day: "06-27", externalIn: 1210, externalOut: 1180, internalTransfer: 390, netIn: 30 },
  { day: "06-28", externalIn: 1690, externalOut: 1500, internalTransfer: 520, netIn: 190 },
  { day: "06-29", externalIn: 1830, externalOut: 1640, internalTransfer: 610, netIn: 190 }
];

const chainDistribution = [
  { name: "TRON", value: 46, color: "#2563eb" },
  { name: "BSC", value: 22, color: "#16a34a" },
  { name: "Ethereum", value: 16, color: "#7c3aed" },
  { name: "Polygon", value: 9, color: "#f59e0b" },
  { name: "BASE", value: 7, color: "#ef4444" }
];

const statusText = {
  active: "进行中",
  paused: "已暂停",
  archived: "已归档",
  deleted: "已删除",
  monitoring: "监控中",
  abnormal: "异常",
  pending: "待启用",
  pending_tx: "待处理",
  pending_export: "待生成",
  cancelled: "已取消",
  removed: "已移除",
  success: "成功",
  failed: "失败",
  partial_success: "部分成功",
  pending_scan: "待执行",
  running: "执行中",
  pausing: "暂停中",
  retrying: "重试中",
  generating: "生成中",
  expired: "已过期",
  disabled: "禁用",
  inactive: "停用",
  locked: "锁定",
  confirmed: "已确认",
  confirming: "确认中",
  unconfirmed: "未确认",
  reorged: "已回滚",
  reverted: "已回滚",
  cancelled_scan: "已取消"
};

const accountStatusText = {
  active: "启用",
  disabled: "禁用",
  locked: "锁定"
};

const batchProjectTagOptions = [
  "重点监控地址",
  "疑似团伙地址",
  "平台收款地址",
  "用户充值地址",
  "疑似归集地址",
  "疑似分发地址",
  "疑似交易所充值地址",
  "疑似老板钱包",
  "待复核地址",
  "已核实地址"
];

function money(value) {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return `$${value.toLocaleString()}`;
}

function getProjectScopedTags(item, projectName) {
  return item.projectTagMap?.[projectName] || item.projectTags || [];
}

function StatusBadge({ value, label }) {
  return <span className={`badge status-${value}`}>{label || statusText[value] || value}</span>;
}

function Tag({ children, type = "global" }) {
  return <span className={`tag tag-${type}`}>{children}</span>;
}

function Card({ title, value, icon: Icon, tone = "blue", sub }) {
  return (
    <section className="metric-card">
      <div className={`metric-icon tone-${tone}`}><Icon size={20} /></div>
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
        {sub && <small>{sub}</small>}
      </div>
    </section>
  );
}

function field(label, value, type = "text", options = [], extra = {}) {
  return { label, value, type, options, ...extra };
}

function detail(label, value) {
  return { label, value };
}

function formatDemoDateTime(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  const pad = (input) => String(input).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())} ${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

function buildSyntheticAddress(addressValue, projectName = "东南亚跑分团伙监控") {
  return {
    chain: addressValue.startsWith("T") ? "TRON" : addressValue.includes("Bina") || addressValue.includes("OKX") || addressValue.includes("Bybit") ? "BSC" : "Ethereum",
    address: addressValue,
    status: "monitoring",
    risk: addressValue.includes("Bina") || addressValue.includes("OKX") ? "high" : "medium",
    globalTags: addressValue.includes("Bina") ? ["Exchange", "交易所热钱包"] : addressValue.includes("Mix") ? ["风险情报命中"] : ["观察地址"],
    projectTags: addressValue.includes("8a6f") ? ["疑似跨链中转"] : addressValue.includes("TQ9m") ? ["疑似归集地址"] : ["待复核地址"],
    projectTagMap: {
      [projectName]: addressValue.includes("8a6f") ? ["疑似跨链中转"] : addressValue.includes("TQ9m") ? ["疑似归集地址"] : ["待复核地址"]
    },
    ruleTags: addressValue.includes("Bina") ? ["多分支合流"] : ["路径节点命中"],
    projects: [projectName],
    role: addressValue.includes("Bina") ? "共同出金地址" : "观察节点",
    balance: addressValue.includes("Bina") ? 0 : 125000,
    usdt: addressValue.includes("Bina") ? 0 : 118000,
    usdc: addressValue.includes("40E2") ? 15000 : 0,
    totalIn: addressValue.includes("Bina") ? 110500 : 246800,
    totalOut: addressValue.includes("Bina") ? 0 : 193000,
    txCount: addressValue.includes("Bina") ? 11 : 24,
    firstTx: "2026-06-24 12:02",
    lastTx: "2026-06-29 15:42"
  };
}

const transactionTypeText = {
  native: "原生币转账",
  token: "Token 转账",
  contract: "合约调用",
  internal: "内部转账"
};

const directionToneMap = {
  转入: "in",
  转出: "out",
  项目内流转: "internal",
  多地址命中: "multi"
};

function shortenMiddle(value, start = 8, end = 6) {
  const text = String(value || "");
  if (text.length <= start + end + 3) return text;
  return `${text.slice(0, start)}...${text.slice(-end)}`;
}

function joinValues(values = []) {
  return values.filter(Boolean).join(" / ");
}

function copyToClipboard(value, pushToast, message = "已复制") {
  const done = () => pushToast?.(message);
  if (!value) return;
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(String(value)).then(done).catch(done);
    return;
  }
  done();
}

function openBrowserLink(url, pushToast, message = "已打开区块链浏览器") {
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
  pushToast?.(message);
}

function addressMatchesTransaction(addressValue, tx) {
  return [tx.from_address, tx.to_address, ...(tx.hit_address_list || [])].some((item) => item === addressValue);
}

function App() {
  const [page, setPage] = useState("dashboard");
  const [projectItems, setProjectItems] = useState(projects);
  const [addressItems, setAddressItems] = useState(addresses);
  const [taskLogState, setTaskLogState] = useState(() => createInitialTaskLogState());
  const [project, setProject] = useState(projects[0]);
  const [address, setAddress] = useState(addresses[0]);
  const [drawerTx, setDrawerTx] = useState(null);
  const [actionModal, setActionModal] = useState(null);
  const [exportPreview, setExportPreview] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [taskTab, setTaskTab] = useState("ingestion");
  const scanItems = taskLogState.scanTasks;
  const exportTasks = taskLogState.exportTasks;

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const targetPage = params.get("page");
    const addressValue = params.get("address");
    if (targetPage === "addressDetail" && addressValue) {
      const matched = addressItems.find((item) => item.address === addressValue) || buildSyntheticAddress(addressValue, project.name);
      setAddress(matched);
      setPage("addressDetail");
    }
  }, [addressItems]);

  const filteredProjects = useMemo(() => {
    return projectItems.filter((item) => item.name.includes(query) || item.id.includes(query));
  }, [projectItems, query]);

  const pushToast = (message, tone = "success") => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((items) => [...items, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((items) => items.filter((item) => item.id !== id));
    }, 3600);
  };

  const showAction = (config) => {
    setActionModal(config);
  };

  const openReleaseNotes = () => {
    showAction({
      kind: "detail",
      title: `版本更新说明 · v${APP_VERSION}`,
      hideKindTag: true,
      width: 860,
      summary: [
        detail("当前版本", `v${APP_VERSION}`),
        detail("发布日期", RELEASE_NOTES.date),
        detail("更新主题", RELEASE_NOTES.title)
      ],
      details: RELEASE_NOTES.items.map((item, index) => detail(`更新 ${index + 1}`, item)),
      confirmText: "关闭"
    });
  };

  const closeAction = () => {
    setActionModal(null);
  };

  const updateProjectStatus = (item, status) => {
    setProjectItems((items) => items.map((row) => row.id === item.id ? { ...row, status } : row));
    if (project.id === item.id) setProject((current) => ({ ...current, status }));
    pushToast(`${item.name} 已更新为「${statusText[status]}」`);
  };

  const updateProjectItem = (itemId, nextValues) => {
    setProjectItems((items) => items.map((row) => row.id === itemId ? { ...row, ...nextValues } : row));
    if (project.id === itemId) setProject((current) => ({ ...current, ...nextValues }));
  };

  const updateAddressStatus = (item, status) => {
    setAddressItems((items) => items.map((row) => row.address === item.address ? { ...row, status } : row));
    if (address.address === item.address) setAddress((current) => ({ ...current, status }));
    pushToast(`${item.address.slice(0, 10)}... 已更新为「${statusText[status]}」`);
  };

  const updateProjectAddressTags = ({ projectItem, targetAddresses, labels, mode }) => {
    const targetSet = new Set(targetAddresses);
    const mergeTags = (currentTags) => {
      if (mode === "覆盖已有项目标签") return [...labels];
      if (mode === "仅给未打标地址添加" && currentTags.length > 0) return currentTags;
      return [...new Set([...currentTags, ...labels])];
    };

    setAddressItems((items) => items.map((row) => {
      if (!targetSet.has(row.address)) return row;
      const currentTags = getProjectScopedTags(row, projectItem.name);
      const nextScopedTags = mergeTags(currentTags);
      return {
        ...row,
        projectTagMap: {
          ...(row.projectTagMap || {}),
          [projectItem.name]: nextScopedTags
        },
        projectTags: row.projects[0] === projectItem.name ? nextScopedTags : row.projectTags
      };
    }));

    if (targetSet.has(address.address)) {
      setAddress((current) => {
        const currentTags = getProjectScopedTags(current, projectItem.name);
        const nextScopedTags = mergeTags(currentTags);
        return {
          ...current,
          projectTagMap: {
            ...(current.projectTagMap || {}),
            [projectItem.name]: nextScopedTags
          },
          projectTags: current.projects[0] === projectItem.name ? nextScopedTags : current.projectTags
        };
      });
    }
  };

  const openProjectExportPreview = (item, values = {}) => {
    const selectedProjects = item?.id ? [item] : projectItems.filter((row) => row.status !== "deleted").slice(0, 3);
    setExportPreview({
      scope: item?.id ? "勾选项目" : "当前筛选结果",
      format: values["文件格式"] || "Excel",
      content: (values["导出内容"] || ["项目基础信息", "项目统计指标"]).join(" + "),
      exporter: "林研判",
      exportedAt: "2026-06-30 14:26",
      projects: selectedProjects
    });
    setPage("projectExportPreview");
  };

  const handleProjectAction = (action, item = project) => {
    const statusMap = { 暂停: "paused", 恢复: "active", 归档: "archived", 重新启用: "active" };
    if (statusMap[action]) {
      showAction({
        kind: "form",
        hideKindTag: true,
        confirmTone: action === "归档" ? "danger" : undefined,
        title: `${action}项目`,
        description: "",
        notice: {
          tone: action === "归档" ? "danger" : "warn",
          text: action === "暂停"
            ? "暂停后，该项目将停止新增监听、地址导入和历史补扫任务，历史数据仍可查询和导出。"
            : action === "恢复"
              ? "恢复后，该项目将重新允许地址导入、监听和补扫任务。"
              : action === "归档"
                ? "归档后，项目将转为只读状态，不再允许导入地址、补扫或修改项目数据。"
                : "重新启用后，项目状态将变为进行中，可继续导入地址、补扫和监听。"
        },
        summaryTitle: "项目信息",
        summary: [
          detail("项目编号", item.id),
          detail("项目名称", item.name),
          detail("当前状态", <StatusBadge value={item.status} />),
          detail("变更后状态", <StatusBadge value={statusMap[action]} />)
        ],
        fields: action === "暂停" ? [
          field("暂停原因", "", "textarea", [], { placeholder: "请输入暂停原因" })
        ] : action === "恢复" ? [
          field("恢复原因", "", "textarea", [], { placeholder: "请输入恢复原因" })
        ] : action === "归档" ? [
          field("归档原因", "", "textarea", [], { placeholder: "请输入归档原因" })
        ] : [
          field("重新启用原因", "", "textarea", [], { placeholder: "请输入重新启用原因" })
        ],
        canConfirm: (values) => {
          const reasonField = action === "暂停" ? "暂停原因" : action === "恢复" ? "恢复原因" : action === "归档" ? "归档原因" : "重新启用原因";
          if (!String(values[reasonField] || "").trim()) return { enabled: false, reason: "请填写操作原因" };
          return { enabled: true };
        },
        confirmText: `确认${action}`,
        onConfirm: () => updateProjectStatus(item, statusMap[action])
      });
      return;
    }

    if (action === "新建项目") {
      showAction({
        kind: "form",
        hideKindTag: true,
        title: "新建项目",
        description: "",
        fields: [
          field("项目编号", "", "generate", [], { actionLabel: "自动生成", generatedValue: `PRJ-2606-${String(projectItems.length + 11).padStart(3, "0")}`, placeholder: "请输入项目编号" }),
          field("项目名称", "", "text", [], { placeholder: "请输入项目名称" }),
          field("项目说明", "", "textarea", [], { placeholder: "请输入项目说明" }),
          field("负责人", "", "select", projectOwnerOptions),
          field("支持链", [], "multiselect", chains),
          field("项目标签", [], "multiselect", projectTagOptions),
          field("项目状态", "进行中", "radio", ["进行中", "已暂停"]),
          field("备注", "", "textarea", [], { placeholder: "" })
        ],
        canConfirm: (values) => {
          if (!String(values["项目编号"] || "").trim()) return { enabled: false, reason: "请填写项目编号" };
          if (!String(values["项目名称"] || "").trim()) return { enabled: false, reason: "请填写项目名称" };
          if (!String(values["负责人"] || "").trim()) return { enabled: false, reason: "请选择负责人" };
          if (!Array.isArray(values["支持链"]) || values["支持链"].length === 0) return { enabled: false, reason: "请至少选择一条支持链" };
          return { enabled: true };
        },
        confirmText: "创建项目",
        onConfirm: (values) => {
          const created = {
            ...projectItems[0],
            id: values["项目编号"],
            projectId: `PJID-${String(100000 + projectItems.length + 1)}`,
            name: values["项目名称"],
            status: values["项目状态"] === "已暂停" ? "paused" : "active",
            owner: values["负责人"],
            creator: "林研判",
            createdAt: "2026-06-30",
            chains: values["支持链"],
            addresses: 0,
            activeAddresses: 0,
            txCount: 0,
            totalIn: 0,
            totalOut: 0,
            netIn: 0,
            externalIn: 0,
            externalOut: 0,
            internalTransfer: 0,
            balance: 0,
            latestTx: "-",
            description: values["项目说明"] || "",
            labels: values["项目标签"] || [],
            remark: values["备注"] || ""
          };
          setProjectItems((items) => [created, ...items]);
          setProject(created);
          pushToast(`${created.name} 已创建，当前状态为「${statusText[created.status]}」`);
        }
      });
      return;
    }

    if (action === "编辑") {
      showAction({
        kind: "form",
        hideKindTag: true,
        title: "编辑项目",
        description: "",
        fields: [
          field("项目编号", item.id, "disabled"),
          field("项目名称", item.name),
          field("项目说明", item.description || "", "textarea", [], { placeholder: "请输入项目说明" }),
          field("负责人", item.owner, "select", projectOwnerOptions),
          field("支持链", item.chains, "multiselect", chains),
          field("项目标签", item.labels || [], "multiselect", projectTagOptions),
          field("备注", item.remark || "", "textarea", [], { placeholder: "" })
        ],
        confirmText: "保存修改",
        onConfirm: (values) => {
          updateProjectItem(item.id, {
            name: values["项目名称"] || item.name,
            description: values["项目说明"] || "",
            owner: values["负责人"] || item.owner,
            chains: values["支持链"] || item.chains,
            labels: values["项目标签"] || item.labels,
            remark: values["备注"] || ""
          });
          pushToast(`${values["项目名称"] || item.name} 的基础信息已保存`);
        }
      });
      return;
    }

    if (action === "导出统计" || action === "导出") {
      const exportFields = [
        field("文件格式", "Excel", "radio", ["Excel", "CSV"]),
        field("导出内容", ["项目基础信息", "项目统计指标"], "multiselect", ["项目基础信息", "项目统计指标", "地址清单", "地址统计", "交易明细", "对手方统计", "资金流边关系", "资金流路径", "标签清单", "项目成员"]),
        field("时间范围", { start: "", end: "" }, "daterange"),
        field("备注", "", "textarea", [], { placeholder: "" })
      ];
      showAction({
        kind: "form",
        hideKindTag: true,
        title: "导出项目统计",
        description: "",
        fields: item?.id ? exportFields : [field("导出范围", "当前筛选结果", "radio", ["当前筛选结果", "勾选项目", "全部项目"]), ...exportFields],
        confirmText: "确认导出",
        canConfirm: (values) => Array.isArray(values["导出内容"]) && values["导出内容"].length > 0 ? { enabled: true } : { enabled: false, reason: "请至少选择一项导出内容" },
        onConfirm: (values) => openProjectExportPreview(item, values)
      });
      return;
    }

    if (action === "创建补扫") {
      const projectAddressRows = addressItems
        .filter((row) => row.projects.includes(item.name))
        .slice(0, 12);
      const projectAddressOptions = projectAddressRows.map((row) => row.address);
      const addressChainMap = Object.fromEntries(projectAddressRows.map((row) => [row.address, row.chain]));
      const abnormalChains = [...new Set(projectAddressRows.filter((row) => row.status === "abnormal").map((row) => row.chain))];
      const defaultChains = item.chains;
      const taskTypeOptions = ["首次历史补扫", "监听缺口补齐", "指定范围补扫", "地址生命周期复核"];
      const parseManualAddresses = (value) => String(value || "")
        .split(/[\n,，;\s]+/)
        .map((entry) => entry.trim())
        .filter(Boolean);
      showAction({
        kind: "form",
        hideKindTag: true,
        title: "创建补扫任务",
        description: "",
        width: 780,
        summaryTitle: "当前项目",
        summary: [detail("项目", `${item.id}｜${item.name}`)],
        fields: [
          field("补扫任务类型", "指定范围补扫", "radio", taskTypeOptions),
          field("缺口来源", "监听异常", "select", ["监听异常", "接入失败", "补扫失败", "数据源中断", "手动复核"], {
            when: (values) => values["补扫任务类型"] === "监听缺口补齐"
          }),
          field("补扫地址范围", "当前项目全部地址", "radio", (values) => {
            const taskType = values["补扫任务类型"];
            if (taskType === "首次历史补扫") return ["未完成首次补扫的地址", "当前项目全部地址", "手动选择地址"];
            if (taskType === "监听缺口补齐") return ["仅异常地址", "指定监控状态", "手动选择地址", "当前项目全部地址"];
            return ["当前项目全部地址", "指定地址分组", "指定监控状态", "手动选择地址", "仅异常地址"];
          }, {
            when: (values) => values["补扫任务类型"] !== "地址生命周期复核"
          }),
          field("地址分组", [], "multiselect", ["平台收款组", "疑似归集组", "出金复核组", "待复核地址组"], {
            when: (values) => values["补扫任务类型"] !== "地址生命周期复核" && values["补扫地址范围"] === "指定地址分组"
          }),
          field("监控状态", [], "multiselect", [...monitorStatusOptions, "已归档"], {
            when: (values) => values["补扫任务类型"] !== "地址生命周期复核" && values["补扫地址范围"] === "指定监控状态"
          }),
          field("手动选择地址", "", "textarea", [], {
            when: (values) => values["补扫任务类型"] !== "地址生命周期复核" && values["补扫地址范围"] === "手动选择地址",
            placeholder: "请输入地址，支持粘贴多条地址，按换行、空格或逗号分隔"
          }),
          field("选择地址", "", "textarea", [], {
            when: (values) => values["补扫任务类型"] === "地址生命周期复核",
            placeholder: "请输入需要复核的地址，支持粘贴多条地址，按换行、空格或逗号分隔"
          }),
          field("补扫链", defaultChains, "multiselect", defaultChains),
          field("补扫资产类型", ["原生币转账", "Token 转账"], "multiselect", ["原生币转账", "Token 转账"]),
          field("补扫范围类型", "按时间范围", "radio", ["按时间范围", "按区块范围"], {
            when: (values) => values["补扫任务类型"] === "指定范围补扫"
          }),
          field("补扫时间范围", { start: "2026-06-01", end: "2026-06-30" }, "daterange", [], {
            when: (values) => values["补扫任务类型"] === "监听缺口补齐" || (values["补扫任务类型"] === "指定范围补扫" && values["补扫范围类型"] === "按时间范围")
          }),
          field("开始区块", "", "number", [], {
            when: (values) => values["补扫任务类型"] === "指定范围补扫" && values["补扫范围类型"] === "按区块范围",
            placeholder: "请输入开始区块"
          }),
          field("结束区块", "", "number", [], {
            when: (values) => values["补扫任务类型"] === "指定范围补扫" && values["补扫范围类型"] === "按区块范围",
            placeholder: "请输入结束区块"
          }),
          field("失败自动重试", true, "switch"),
          field("最大重试次数", 3, "number", [], { min: 0, max: 10 }),
          field("启用断点续扫", true, "switch"),
          field("任务优先级", "普通", "select", ["普通", "高", "低"]),
          field("创建原因", "", "textarea", [], {
            placeholder: (values) => {
              const taskType = values["补扫任务类型"];
              if (taskType === "首次历史补扫") return "请输入创建原因，例如：新项目地址首次历史交易回溯";
              if (taskType === "监听缺口补齐") return "请输入创建原因，例如：监听异常缺口补齐";
              if (taskType === "地址生命周期复核") return "请输入创建原因，例如：重点地址完整生命周期复核";
              return "请输入创建补扫任务的原因，例如：监听异常缺口补齐、地址历史交易复核等";
            }
          })
        ],
        normalizeValues: (values) => {
          const next = { ...values };
          const taskType = next["补扫任务类型"] || "指定范围补扫";
          const previousTaskType = next._补扫任务类型缓存;
          const taskTypeChanged = previousTaskType && previousTaskType !== taskType;
          const allAssets = ["原生币转账", "Token 转账"];
          const ensureArray = (key, fallback) => {
            if (!Array.isArray(next[key]) || next[key].length === 0) next[key] = fallback;
          };

          ensureArray("补扫资产类型", allAssets);
          if (next["失败自动重试"] == null) next["失败自动重试"] = true;
          if (next["最大重试次数"] == null || next["最大重试次数"] === "") next["最大重试次数"] = 3;
          if (next["启用断点续扫"] == null) next["启用断点续扫"] = true;

          if (taskType === "首次历史补扫") {
            if (taskTypeChanged || !["未完成首次补扫的地址", "当前项目全部地址", "手动选择地址"].includes(next["补扫地址范围"])) next["补扫地址范围"] = "未完成首次补扫的地址";
            if (taskTypeChanged || !Array.isArray(next["补扫链"]) || next["补扫链"].length === 0) next["补扫链"] = defaultChains;
            if (taskTypeChanged || !["普通", "高", "低"].includes(next["任务优先级"])) next["任务优先级"] = "普通";
          } else if (taskType === "监听缺口补齐") {
            if (taskTypeChanged || !["仅异常地址", "指定监控状态", "手动选择地址", "当前项目全部地址"].includes(next["补扫地址范围"])) next["补扫地址范围"] = "仅异常地址";
            if (taskTypeChanged || !next["缺口来源"]) next["缺口来源"] = "监听异常";
            if (taskTypeChanged || !Array.isArray(next["补扫链"]) || next["补扫链"].length === 0) next["补扫链"] = abnormalChains.length ? abnormalChains : defaultChains;
            if (taskTypeChanged || !next["补扫时间范围"]?.start || !next["补扫时间范围"]?.end) next["补扫时间范围"] = { start: "2026-06-24", end: "2026-06-30" };
            next["任务优先级"] = "高";
          } else if (taskType === "地址生命周期复核") {
            if (taskTypeChanged || typeof next["选择地址"] !== "string") next["选择地址"] = "";
            if (taskTypeChanged || !Array.isArray(next["补扫链"]) || next["补扫链"].length === 0) next["补扫链"] = defaultChains;
            next["任务优先级"] = "高";
          } else {
            if (taskTypeChanged || !["当前项目全部地址", "指定地址分组", "指定监控状态", "手动选择地址", "仅异常地址"].includes(next["补扫地址范围"])) next["补扫地址范围"] = "当前项目全部地址";
            if (taskTypeChanged || !Array.isArray(next["补扫链"]) || next["补扫链"].length === 0) next["补扫链"] = defaultChains;
            if (taskTypeChanged || !["按时间范围", "按区块范围"].includes(next["补扫范围类型"])) next["补扫范围类型"] = "按时间范围";
            if (taskTypeChanged || !["普通", "高", "低"].includes(next["任务优先级"])) next["任务优先级"] = "普通";
          }

          next._补扫任务类型缓存 = taskType;
          return next;
        },
        canConfirm: (values) => {
          const taskType = values["补扫任务类型"];
          if (!Array.isArray(values["补扫资产类型"]) || values["补扫资产类型"].length === 0) return { enabled: false, reason: "请至少选择一种补扫资产类型" };
          if (!Array.isArray(values["补扫链"]) || values["补扫链"].length === 0) return { enabled: false, reason: "请至少选择一条补扫链" };
          if (taskType === "地址生命周期复核" && parseManualAddresses(values["选择地址"]).length === 0) return { enabled: false, reason: "请选择需要复核的地址" };
          if (taskType === "监听缺口补齐" && !String(values["缺口来源"] || "").trim()) return { enabled: false, reason: "请选择缺口来源" };
          if (values["补扫地址范围"] === "指定地址分组" && (!Array.isArray(values["地址分组"]) || values["地址分组"].length === 0)) return { enabled: false, reason: "请选择至少一个地址分组" };
          if (values["补扫地址范围"] === "指定监控状态" && (!Array.isArray(values["监控状态"]) || values["监控状态"].length === 0)) return { enabled: false, reason: "请选择至少一个监控状态" };
          if (values["补扫地址范围"] === "手动选择地址" && parseManualAddresses(values["手动选择地址"]).length === 0) return { enabled: false, reason: "请至少输入一个地址" };
          if (taskType === "监听缺口补齐" || (taskType === "指定范围补扫" && values["补扫范围类型"] === "按时间范围")) {
            const range = values["补扫时间范围"] || {};
            if (!range.start || !range.end) return { enabled: false, reason: taskType === "监听缺口补齐" ? "请选择需要补齐的时间范围" : "请填写完整的补扫时间范围" };
          }
          if (taskType === "指定范围补扫" && values["补扫范围类型"] === "按区块范围") {
            const start = Number(values["开始区块"]);
            const end = Number(values["结束区块"]);
            if (!values["开始区块"] || !values["结束区块"]) return { enabled: false, reason: "请填写完整的区块范围" };
            if (Number.isNaN(start) || Number.isNaN(end) || start > end) return { enabled: false, reason: "开始区块不能大于结束区块" };
          }
          if (!String(values["创建原因"] || "").trim()) return { enabled: false, reason: "请填写创建原因" };
          return { enabled: true };
        },
        confirmText: "创建任务",
        onConfirm: (values) => {
          const taskType = values["补扫任务类型"];
          const createdAt = formatDemoDateTime(new Date("2026-07-06T10:30:00+08:00"));
          const lifecycleAddresses = parseManualAddresses(values["选择地址"]);
          const manualAddresses = parseManualAddresses(values["手动选择地址"]);
          const scopeText = taskType === "指定范围补扫" && values["补扫范围类型"] === "按区块范围"
            ? `区块 ${values["开始区块"]}-${values["结束区块"]}`
            : taskType === "监听缺口补齐" || taskType === "指定范围补扫"
              ? `${values["补扫时间范围"]?.start} 至 ${values["补扫时间范围"]?.end}`
              : "全量历史范围";
          const targetText = taskType === "地址生命周期复核"
            ? `生命周期复核 ${lifecycleAddresses.length} 个地址`
            : values["补扫地址范围"] === "手动选择地址"
              ? `手动选择 ${manualAddresses.length} 个地址`
              : values["补扫地址范围"] === "指定地址分组"
                ? (values["地址分组"] || []).join(" / ")
                : values["补扫地址范围"] === "指定监控状态"
                  ? (values["监控状态"] || []).join(" / ")
                  : values["补扫地址范围"];
          const chainText = (values["补扫链"] || []).join(" / ");
          const normalizedTaskType = taskType === "首次历史补扫"
            ? "地址首次导入补扫"
            : taskType === "地址生命周期复核"
              ? "生命周期复核"
              : taskType === "指定范围补扫"
                ? values["补扫范围类型"] === "按区块范围" ? "区块范围补扫" : "时间范围补扫"
                : "监听缺口补齐";
          const createdTask = {
            id: `SCAN-${2100 + scanItems.length}`,
            taskType: normalizedTaskType,
            targetObject: `${item.name} / ${targetText}`,
            chain: chainText || "待识别",
            scope: scopeText,
            progress: 0,
            cursor: values["补扫范围类型"] === "按区块范围" ? `block ${values["开始区块"]}` : scopeText.includes("至") ? `time ${scopeText.split(" 至 ")[0]}` : "-",
            status: "pending_scan",
            retryCount: 0,
            failureReason: "-",
            createdAt,
            updatedAt: createdAt,
            startedAt: "-",
            finishedAt: "-",
            scannedCount: 0,
            newDetailCount: 0,
            duplicateCount: 0,
            failedCount: 0
          };
          setTaskLogState((current) => ({
            ...current,
            scanTasks: [createdTask, ...current.scanTasks]
          }));
          setTaskTab("scan");
          setPage("tasks");
          pushToast("补扫任务已创建");
        }
      });
      return;
    }

    if (action === "操作记录") {
      showAction({
        kind: "detail",
        hideKindTag: true,
        title: "项目操作记录",
        description: "",
        table: {
          columns: ["变更项", "变更前内容", "变更后内容", "操作人", "操作时间"],
          rows: [
            [item.status === "paused" ? "项目状态" : "项目成员权限", item.status === "paused" ? "进行中" : "项目成员：分析师只读", item.status === "paused" ? "已暂停" : "项目成员：分析师项目读写", item.creator, item.status === "paused" ? "2026-06-29 15:31:08" : "2026-06-28 10:16:42"],
            ["项目标签", "重点监控", "重点监控 / 疑似归集", "林研判", "2026-06-27 18:04:11"],
            ["负责人", "周分析", item.owner, "系统管理员", "2026-06-26 09:42:36"]
          ]
        },
        confirmText: "关闭",
        onConfirm: () => {}
      });
      return;
    }

    if (action === "查看") {
      openProject(item);
    }
  };

  const handleAddressAction = (action, item = address) => {
    if (action === "详情") {
      openAddress(item);
      return;
    }
    if (action === "重试") {
      showAction({
        kind: "confirm",
        title: "重试地址监听",
        description: "将重新拉起该地址当前已启用项目下的监听与补扫任务。",
        details: [
          detail("链", item.chain),
          detail("地址", item.address),
          detail("当前状态", statusText[item.status]),
          detail("重试范围", "当前已启用项目")
        ],
        confirmText: "确认重试",
        onConfirm: () => updateAddressStatus(item, "monitoring")
      });
      return;
    }
    if (action === "暂停" || action === "启用") {
      const nextStatus = action === "暂停" ? "paused" : "monitoring";
      const enabledProjects = getAddressProjectRows(item)
        .filter((row) => row.projectStatus !== "paused" && row.projectMonitorStatus === "monitoring")
        .map((row) => row.projectName);
      showAction({
        kind: "confirm",
        title: `${action}地址监控`,
        description: action === "启用"
          ? "确认启用该地址的监听任务？仅对项目未暂停且项目内监控已启用的项目生效。"
          : "确认暂停该地址的监听任务？不会修改项目状态。",
        details: [
          detail("链", item.chain),
          detail("地址", item.address),
          detail("当前状态", statusText[item.status]),
          detail("变更后状态", statusText[nextStatus]),
          ...(action === "启用" ? [detail("可生效项目", enabledProjects.join(" / ") || "-")] : [])
        ],
        confirmText: `确认${action}`,
        onConfirm: () => updateAddressStatus(item, nextStatus)
      });
      return;
    }
    if (action === "导出") {
      showAction({
        kind: "detail",
        title: "导出地址画像",
        description: "将导出该地址的基础画像、所属项目、交易明细、上下游和标签记录。",
        details: [
          detail("地址", item.address),
          detail("所属项目", item.projects.join(" / ")),
          detail("文件格式", "Excel")
        ],
        confirmText: "创建导出任务",
        onConfirm: () => pushToast("地址画像导出任务已创建")
      });
      return;
    }
    if (action === "移除地址") {
      showAction({
        kind: "status",
        hideKindTag: true,
        title: "移除地址",
        width: 720,
        description: "确认将该地址从当前监控列表中移除？移除后不会删除历史交易、标签记录和导出记录。",
        summaryTitle: "地址信息",
        summary: [
          detail("链", item.chain),
          detail("地址", item.address),
          detail("所属项目", item.projects.join(" / "))
        ],
        fields: [field("操作原因", "", "textarea", [], { placeholder: "请输入移除地址原因" })],
        canConfirm: (values) => values["操作原因"]?.trim(),
        confirmText: "确认移除",
        confirmTone: "danger",
        onConfirm: () => pushToast("地址已移除")
      });
    }
  };

  const handleGenericAction = (title, description, details = []) => {
    showAction({
      kind: details.length ? "detail" : "confirm",
      title,
      description,
      details,
      confirmText: "确认",
      onConfirm: () => pushToast(`${title} 已完成`)
    });
  };

  const handleProjectAddressBatchTag = ({ projectItem, visibleRows, selectedAddresses }) => {
    const projectRows = addressItems.filter((row) => row.projects.includes(projectItem.name));
    const projectAddressOptions = projectRows.map((row) => row.address);
    const defaultScope = selectedAddresses.length > 0 ? "已勾选地址" : "当前筛选结果";
    const countForScope = (scope, manualAddresses = []) => {
      if (scope === "已勾选地址") return selectedAddresses.length;
      if (scope === "当前项目全部地址") return projectRows.length;
      if (scope === "手动选择地址") return manualAddresses.length;
      return visibleRows.length;
    };

    showAction({
      kind: "form",
      hideKindTag: true,
      title: "批量打项目标签",
      description: "",
      width: 780,
      summaryTitle: "当前项目",
      summary: [detail("项目", `${projectItem.id}｜${projectItem.name}`)],
      fields: [
        field("打标地址范围", defaultScope, "radio", ["已勾选地址", "当前筛选结果", "当前项目全部地址", "手动选择地址"], {
          hint: (values) => `预计打标地址：${countForScope(values["打标地址范围"], values["选择地址"] || []).toLocaleString()} 个`
        }),
        field("选择地址", [], "multiselect", projectAddressOptions, {
          when: (values) => values["打标地址范围"] === "手动选择地址"
        }),
        field("标签名称", [], "creatable-multiselect", batchProjectTagOptions, {
          placeholder: "搜索或新增项目内标签"
        }),
        field("标签类型", "人工标签", "select", ["人工标签", "案件标签"]),
        field("可信度", "待复核", "select", ["高", "中", "低", "待复核"]),
        field("标签来源", "人工添加", "select", ["人工添加", "人工复核", "交易明细复核", "资金流分析", "外部线索"]),
        field("证据说明", "", "textarea", [], {
          placeholder: "请输入打标依据，例如：多个项目地址集中汇入该地址，疑似归集地址"
        }),
        field("标签处理方式", "追加标签", "radio", ["追加标签", "覆盖已有项目标签", "仅给未打标地址添加"]),
        field("确认覆盖", false, "checkbox", [], {
          when: (values) => values["标签处理方式"] === "覆盖已有项目标签",
          checkboxLabel: "我确认覆盖所选地址已有项目标签"
        })
      ],
      normalizeValues: (values) => {
        const next = { ...values };
        const selectedLabels = Array.isArray(next["标签名称"]) ? next["标签名称"] : [];
        const previousLabelKey = next._标签名称缓存 || "";
        const nextLabelKey = selectedLabels.join("|");

        if (nextLabelKey !== previousLabelKey) {
          if (selectedLabels.some((label) => label.includes("已核实"))) next["可信度"] = "高";
          else if (selectedLabels.some((label) => label.includes("疑似"))) next["可信度"] = "中";
          else if (!selectedLabels.length || next["可信度"] === "高" || next["可信度"] === "中") next["可信度"] = "待复核";
          next._标签名称缓存 = nextLabelKey;
        }

        if (!["人工标签", "案件标签"].includes(next["标签类型"])) next["标签类型"] = "人工标签";
        if (!["人工添加", "人工复核", "交易明细复核", "资金流分析", "外部线索"].includes(next["标签来源"])) next["标签来源"] = "人工添加";
        if (!["追加标签", "覆盖已有项目标签", "仅给未打标地址添加"].includes(next["标签处理方式"])) next["标签处理方式"] = "追加标签";
        return next;
      },
      canConfirm: (values) => {
        const scope = values["打标地址范围"] || defaultScope;
        const pickedAddresses = scope === "手动选择地址" ? (values["选择地址"] || []) : scope === "已勾选地址" ? selectedAddresses : scope === "当前项目全部地址" ? projectAddressOptions : visibleRows.map((row) => row.address);
        if (!scope) return { enabled: false, reason: "请选择打标地址范围" };
        if (scope === "已勾选地址" && selectedAddresses.length === 0) return { enabled: false, reason: "当前没有已勾选地址" };
        if (scope === "手动选择地址" && (!Array.isArray(values["选择地址"]) || values["选择地址"].length === 0)) return { enabled: false, reason: "请至少选择一个地址" };
        if (!pickedAddresses.length) return { enabled: false, reason: "当前范围内没有可打标地址" };
        if (!Array.isArray(values["标签名称"]) || values["标签名称"].length === 0) return { enabled: false, reason: "请至少选择一个标签名称" };
        if (!String(values["标签类型"] || "").trim()) return { enabled: false, reason: "请选择标签类型" };
        if (!String(values["可信度"] || "").trim()) return { enabled: false, reason: "请选择可信度" };
        if (!String(values["证据说明"] || "").trim()) return { enabled: false, reason: "请填写证据说明" };
        if (values["标签处理方式"] === "覆盖已有项目标签" && !values["确认覆盖"]) return { enabled: false, reason: "请确认覆盖已有项目标签" };
        return { enabled: true };
      },
      confirmText: "确认打标",
      onConfirm: (values) => {
        const scope = values["打标地址范围"] || defaultScope;
        const targetAddresses = scope === "手动选择地址"
          ? (values["选择地址"] || [])
          : scope === "已勾选地址"
            ? selectedAddresses
            : scope === "当前项目全部地址"
              ? projectAddressOptions
              : visibleRows.map((row) => row.address);

        updateProjectAddressTags({
          projectItem,
          targetAddresses,
          labels: values["标签名称"] || [],
          mode: values["标签处理方式"] || "追加标签"
        });
        pushToast("项目标签已添加");
      }
    });
  };

  const nav = [
    { id: "dashboard", label: "工作台", icon: Activity },
    { id: "projects", label: "项目/案件管理", icon: Boxes },
    { id: "addresses", label: "地址监控中心", icon: WalletCards },
    { id: "transactions", label: "交易流水中心", icon: ArrowDownUp },
    { id: "flow", label: "分析研判工具", icon: Network },
    { id: "tags", label: "标签管理", icon: Tags },
    { id: "tasks", label: "数据任务与日志", icon: FileClock },
    { id: "system", label: "系统管理", icon: Settings }
  ];
  const isSystemScope = page === "system";
  const isTaskScope = page === "tasks";

  const openProject = (item) => {
    setProject(item);
    setActiveTab("overview");
    setPage("projectDetail");
  };

  const openAddress = (item) => {
    setAddress(item);
    setPage("addressDetail");
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={22} /></div>
          <div>
            <strong>链上监控研判</strong>
            <span>资产与交易变动统计</span>
          </div>
        </div>
        <nav>
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => setPage(item.id)}>
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <BellDot size={16} />
          <div className="sidebar-note-body">
            <span>TRON 监听正常，BSC 补扫存在 2 个重试任务。</span>
            <div className="sidebar-version-row">
              <strong>v{APP_VERSION}</strong>
              <button type="button" className="sidebar-note-link" onClick={openReleaseNotes}>本次更新</button>
            </div>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <h1>{titleFor(page)}</h1>
            {page !== "projects" && page !== "projectDetail" && page !== "projectExportPreview" && page !== "addresses" && page !== "addressDetail" && (
              <p>
                {page === "transactions"
                  ? "查询命中监控地址的完整资产转移事件，支持按项目、地址、链、币种、时间、金额、标签、确认状态等条件筛选。"
                  : isSystemScope
                    ? "管理系统账号、角色权限和操作记录"
                    : isTaskScope
                      ? "数据任务可按项目、链、任务类型和状态筛选"
                      : `当前项目上下文：${project.name}`}
              </p>
            )}
          </div>
          <div className="top-actions">
            <div className="user-chip"><UsersRound size={16} /> 林研判 · 分析师</div>
          </div>
        </header>

        {page === "dashboard" && <Dashboard projects={projectItems} openProject={openProject} setPage={setPage} showAction={showAction} pushToast={pushToast} />}
        {page === "projects" && <Projects query={query} setQuery={setQuery} projects={filteredProjects} openProject={openProject} onAction={handleProjectAction} />}
        {page === "projectExportPreview" && <ProjectExportPreview preview={exportPreview} onBack={() => setPage("projects")} />}
        {page === "projectDetail" && <ProjectDetail project={project} addresses={addressItems} activeTab={activeTab} setActiveTab={setActiveTab} openAddress={openAddress} setDrawerTx={setDrawerTx} onProjectAction={handleProjectAction} onAddressAction={handleAddressAction} onGenericAction={handleGenericAction} onBatchProjectTag={handleProjectAddressBatchTag} showAction={showAction} pushToast={pushToast} onBack={() => setPage("projects")} />}
        {page === "addresses" && <Addresses projects={projectItems} addresses={addressItems} openAddress={openAddress} onAddressAction={handleAddressAction} onGenericAction={handleGenericAction} showAction={showAction} pushToast={pushToast} />}
        {page === "addressDetail" && <AddressDetail address={address} exportTasks={exportTasks} setDrawerTx={setDrawerTx} onGenericAction={handleGenericAction} showAction={showAction} pushToast={pushToast} onBack={() => setPage("addresses")} />}
        {page === "transactions" && <Transactions projects={projectItems} currentProject={project} setDrawerTx={setDrawerTx} showAction={showAction} pushToast={pushToast} />}
        {page === "flow" && <FlowAnalysis projects={projectItems} onGenericAction={handleGenericAction} showAction={showAction} pushToast={pushToast} />}
        {page === "tags" && <TagsPage project={project} projects={projectItems} onGenericAction={handleGenericAction} showAction={showAction} pushToast={pushToast} />}
        {page === "tasks" && <TaskLogPage taskLogState={taskLogState} setTaskLogState={setTaskLogState} showAction={showAction} pushToast={pushToast} tab={taskTab} setTab={setTaskTab} />}
        {page === "system" && <SystemPage showAction={showAction} pushToast={pushToast} onOpenReleaseNotes={openReleaseNotes} />}
      </main>
      {drawerTx && <TransactionDrawer tx={drawerTx} onClose={() => setDrawerTx(null)} pushToast={pushToast} />}
      {actionModal && <ActionModal modal={actionModal} onClose={closeAction} />}
      <ToastStack toasts={toasts} />
    </div>
  );
}

function titleFor(page) {
  return {
    dashboard: "工作台 / 全局概览",
    projects: "项目/案件管理",
    projectExportPreview: "项目统计导出预览",
    projectDetail: "项目详情",
    addresses: "地址监控中心",
    addressDetail: "地址详情",
    transactions: "交易流水中心 / 交易明细",
    flow: "分析研判工具",
    tags: "标签管理",
    tasks: "数据任务与日志",
    system: "系统管理"
  }[page];
}

const dashboardStatColgroup = ["9%", "13%", "7%", "11%", "10%", "17%", "8%", "14%", "11%"];

function DashboardCellText({ value, mode = "ellipsis" }) {
  const text = String(value ?? "-");
  const className = mode === "wrap" ? "dashboard-cell-wrap" : "dashboard-cell-ellipsis";
  return <span className={className} title={text}>{text}</span>;
}

function DashboardActionCell({ event, onAction }) {
  return (
    <div className="dashboard-cell-actions">
      <RowActions className="dashboard-row-actions" actions={["查看详情", "跳转到浏览器"]} onAction={(action) => onAction(action, event)} />
    </div>
  );
}

function Dashboard({ projects, openProject, setPage, showAction, pushToast }) {
  const [statTypeFilter, setStatTypeFilter] = useState(STATISTIC_EVENT_TYPES[0]);
  const [statTimeRange, setStatTimeRange] = useState(STATISTIC_EVENT_TIME_RANGES[1]);
  const filteredStatisticEvents = useMemo(() => applyStatisticEventFilters(statisticEventRows, {
    statType: statTypeFilter,
    timeRange: statTimeRange
  }), [statTypeFilter, statTimeRange]);

  const openStatisticEventDetail = (event) => {
    showAction({
      kind: "detail",
      hideKindTag: true,
      title: "查看统计事件详情",
      description: "",
      width: 860,
      summaryTitle: "统计事件",
      summary: [
        detail("统计类型", event.statType),
        detail("项目", event.project),
        detail("链", event.chain),
        detail("地址", event.address),
        detail("触发时间", event.triggeredAt),
        detail("关联交易哈希", event.txHash),
        detail("关联金额", event.amount),
        detail("地址标签", event.addressTags.join(" / "))
      ],
      details: [
        detail("命中规则说明", event.ruleDescription),
        detail("关联交易明细", event.txDetail),
        detail("处理建议", event.recommendation)
      ],
      confirmText: "关闭"
    });
  };

  const openStatisticEventAction = (action, event) => {
    if (action === "查看详情") {
      openStatisticEventDetail(event);
      return;
    }
    openBrowserLink(getStatisticEventExplorerUrl(event), pushToast, "已模拟跳转区块链浏览器");
  };

  return (
    <div className="content-stack">
      <div className="metric-grid">
        <Card title={DASHBOARD_METRIC_LABELS[0]} value={dashboardOverviewMetrics.projectTotal} icon={Boxes} tone="blue" sub={`${dashboardOverviewMetrics.activeProjects} 个进行中 / ${dashboardOverviewMetrics.pausedProjects} 个暂停`} />
        <Card title={DASHBOARD_METRIC_LABELS[1]} value={dashboardOverviewMetrics.monitorAddressTotal.toLocaleString()} icon={WalletCards} tone="green" sub={`今日新增 ${dashboardOverviewMetrics.todayNewAddresses} 个`} />
        <Card title={DASHBOARD_METRIC_LABELS[2]} value={dashboardOverviewMetrics.transactionDetailTotal.toLocaleString()} icon={ArrowDownUp} tone="purple" sub={`今日新增 ${dashboardOverviewMetrics.todayNewTransactionDetails.toLocaleString()} 笔`} />
        <Card title={DASHBOARD_METRIC_LABELS[3]} value={money(dashboardOverviewMetrics.balanceEstimate)} icon={CircleDollarSign} tone="orange" sub={dashboardOverviewMetrics.majorAssets} />
      </div>

      <div className="split dashboard-split">
        <section className="panel wide">
          <PanelTitle icon={Activity} title="项目资金趋势" action="最近 7 天" />
          {dashboardFundTrend.length > 0 ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={dashboardFundTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" />
                  <YAxis tickFormatter={(value) => money(value)} width={72} />
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Area type="monotone" dataKey="externalIn" name="外部流入" stroke="#2563eb" fill="#dbeafe" />
                  <Area type="monotone" dataKey="externalOut" name="外部流出" stroke="#16a34a" fill="#dcfce7" />
                  <Line type="monotone" dataKey="internalTransfer" name="内部互转" stroke="#f59e0b" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <strong>暂无资金趋势数据</strong>
              <span>当前项目近 7 天暂无可统计交易</span>
            </div>
          )}
        </section>
        <section className="panel">
          <PanelTitle icon={Globe2} title="多链同步状态" />
          <div className="sync-list">
            {chainSyncRows.map((row) => (
              <div key={row.chain} className="sync-row">
                <span>{row.chain}</span>
                <StatusBadge value={row.status} label={CHAIN_SYNC_STATUS_LABELS[row.status]} />
                <small>最近同步：{row.latestSyncedAt}</small>
                <small>当前区块：{row.currentBlockHeight.toLocaleString()}</small>
                <small>待处理任务：{row.pendingTasks}</small>
                {row.errorSummary ? <small className="sync-error">错误摘要：{row.errorSummary}</small> : null}
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="split dashboard-split">
        <section className="panel">
          <PanelTitle icon={AlertTriangle} title="风险统计摘要" />
          <div className="risk-grid">
            {riskSummaryItems.map((item) => (
              <button key={item.label} onClick={() => setPage(item.targetPage)}>
                {item.label}
                <strong>{item.value}</strong>
              </button>
            ))}
          </div>
        </section>
        <section className="panel wide">
          <PanelTitle icon={Boxes} title="重点项目" />
          <Table
            columns={["项目", "项目状态", "监控地址数", "外部流入", "外部流出", "内部互转", "最新交易时间", "操作"]}
            rows={projects.slice(0, 3).map((item) => [
              item.name,
              <StatusBadge value={item.status} />,
              item.addresses,
              money(item.externalIn),
              money(item.externalOut),
              money(item.internalTransfer),
              item.latestTx,
              <button className="link" onClick={() => openProject(item)}>进入详情</button>
            ])}
          />
        </section>
      </div>
      <section className="panel">
        <PanelTitle icon={ListChecks} title="统计事件明细" action={<span>{filteredStatisticEvents.length} 条</span>} />
        <Toolbar>
          <div className="toolbar-section toolbar-grow dashboard-stat-filter">
            <select className="filter-select" value={statTypeFilter} onChange={(event) => setStatTypeFilter(event.target.value)}>
              {STATISTIC_EVENT_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
            <select className="filter-select" value={statTimeRange} onChange={(event) => setStatTimeRange(event.target.value)}>
              {STATISTIC_EVENT_TIME_RANGES.map((range) => <option key={range}>{range}</option>)}
            </select>
          </div>
        </Toolbar>
        <Table
          className="dashboard-stat-table"
          colgroup={dashboardStatColgroup}
          columns={["统计类型", "项目", "链", "地址", "触发时间", "关联交易哈希", "关联金额", "地址标签", "操作"]}
          rows={filteredStatisticEvents.map((event) => [
            <Tag type="rule">{event.statType}</Tag>,
            <DashboardCellText value={event.project} mode="wrap" />,
            event.chain,
            <DashboardCellText value={event.address} />,
            <DashboardCellText value={event.triggeredAt} />,
            <div className="hash-copy-cell">
              <DashboardCellText value={event.txHash} />
              <button className="icon-btn" title="复制交易哈希" onClick={() => copyToClipboard(event.txHash, pushToast, "交易哈希已复制")}><Copy size={14} /></button>
            </div>,
            event.amount,
            <div className="tag-row">{event.addressTags.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
            <DashboardActionCell event={event} onAction={openStatisticEventAction} />
          ])}
        />
      </section>
    </div>
  );
}

function Projects({ query, setQuery, projects, openProject, onAction }) {
  const [projectIdQuery, setProjectIdQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [chainFilter, setChainFilter] = useState([]);
  const [ownerFilter, setOwnerFilter] = useState("");
  const [creatorFilter, setCreatorFilter] = useState("");
  const [createdRange, setCreatedRange] = useState({ start: "", end: "" });

  const visibleProjects = projects.filter((item) => {
    const keyword = query.trim().toLowerCase();
    if (keyword && !`${item.id} ${item.name}`.toLowerCase().includes(keyword)) return false;
    if (projectIdQuery.trim() && !String(item.projectId || "").toLowerCase().includes(projectIdQuery.trim().toLowerCase())) return false;
    if (!statusFilter && item.status === "deleted") return false;
    if (statusFilter && item.status !== statusFilter) return false;
    if (chainFilter.length > 0 && !chainFilter.some((chain) => item.chains.includes(chain))) return false;
    if (ownerFilter && item.owner !== ownerFilter) return false;
    if (creatorFilter && item.creator !== creatorFilter) return false;
    if (createdRange.start && item.createdAt < createdRange.start) return false;
    if (createdRange.end && item.createdAt > createdRange.end) return false;
    return true;
  });

  return (
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox project-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索项目编号 / 项目名称" /></div>
          <div className="searchbox project-id-search"><Search size={16} /><input value={projectIdQuery} onChange={(event) => setProjectIdQuery(event.target.value)} placeholder="搜索项目ID" /></div>
          <select className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">全部状态</option>
            <option value="active">进行中</option>
            <option value="paused">已暂停</option>
            <option value="archived">已归档</option>
            <option value="deleted">已删除</option>
          </select>
          <FilterMultiSelect label="目标链" options={chains} values={chainFilter} onChange={setChainFilter} />
          <select className="filter-select" value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
            <option value="">全部负责人</option>
            {projectOwnerOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <select className="filter-select" value={creatorFilter} onChange={(event) => setCreatorFilter(event.target.value)}>
            <option value="">全部创建人</option>
            {projectCreatorOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <DateRangeField label="创建时间" value={createdRange} onChange={setCreatedRange} />
          <button onClick={() => { setQuery(""); setProjectIdQuery(""); setStatusFilter(""); setChainFilter([]); setOwnerFilter(""); setCreatorFilter(""); setCreatedRange({ start: "", end: "" }); }}><RefreshCcw size={16} /> 重置</button>
        </div>
        <div className="toolbar-section toolbar-right">
          <button className="primary" onClick={() => onAction("新建项目")}><Plus size={16} /> 新建项目</button>
        </div>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={Boxes} title="项目列表" action={<span>{visibleProjects.length} 个项目</span>} />
        <Table
          className="project-list-table"
          columns={["项目ID", "项目编号", "项目名称", "项目状态", "负责人", "目标链", "关联地址数", "总交易笔数", "累计转入", "累计转出", "当前余额估值", "最新交易时间", "创建人", "创建时间", "更新时间", "操作"]}
          rows={visibleProjects.map((item) => [
            item.projectId,
            item.id,
            <button className="strong-link" onClick={() => openProject(item)}>{item.name}</button>,
            <StatusBadge value={item.status} />,
            item.owner,
            <div className="tag-row">{item.chains.map((chain) => <Tag key={chain}>{chain}</Tag>)}</div>,
            item.addresses.toLocaleString(),
            item.txCount.toLocaleString(),
            money(item.totalIn),
            money(item.totalOut),
            money(item.balance),
            item.latestTx,
            item.creator,
            item.createdAt,
            item.updatedAt,
            <ProjectRowActions item={item} onAction={(action) => action === "查看" ? openProject(item) : onAction(action, item)} />
          ])}
        />
      </section>
    </div>
  );
}

function ProjectExportPreview({ preview, onBack }) {
  const data = preview || {
    scope: "勾选项目",
    format: "Excel",
    content: "项目基础信息 + 项目统计指标",
    exportedAt: "2026-06-30 14:26",
    exporter: "林研判",
    projects: projects.filter((item) => item.status !== "deleted").slice(0, 3)
  };
  const metricRows = [
    ["项目名称", (item) => item.name],
    ["项目状态", (item) => <StatusBadge value={item.status} />],
    ["负责人", (item) => item.owner],
    ["目标链", (item) => item.chains.join(" / ")],
    ["创建人", (item) => item.creator],
    ["创建时间", (item) => item.createdAt],
    ["项目地址数量", (item) => item.addresses.toLocaleString()],
    ["活跃地址数量", (item) => item.activeAddresses.toLocaleString()],
    ["当前余额合计", (item) => `${item.balance.toLocaleString()} 等值`],
    ["当前估值合计", (item) => money(item.balance)],
    ["累计转入", (item) => money(item.totalIn)],
    ["累计转出", (item) => money(item.totalOut)],
    ["净流入", (item) => money(item.netIn)],
    ["总交易笔数", (item) => item.txCount.toLocaleString()],
    ["最大单笔转入", (item) => money(item.maxIn)],
    ["最大单笔转出", (item) => money(item.maxOut)],
    ["首次交易时间", (item) => item.firstTx],
    ["最后交易时间", (item) => item.latestTx],
    ["Top 收款地址", (item) => item.topInAddress],
    ["Top 出款地址", (item) => item.topOutAddress],
    ["Top 对手方", (item) => item.topCounterparty],
    ["项目内部互转金额", (item) => money(item.internalTransfer)],
    ["外部流入金额", (item) => money(item.externalIn)],
    ["外部流出金额", (item) => money(item.externalOut)]
  ];

  return (
    <div className="export-preview-page">
      <div className="export-preview-head">
        <button className="icon-btn" onClick={onBack}><ChevronRight className="rotate-180" size={18} /></button>
        <h2>项目统计导出预览</h2>
      </div>
      <section className="export-preview-card">
        <div className="export-meta">
          <span>导出范围：<b>{data.scope}</b></span>
          <span>文件格式：<b>{data.format}</b></span>
          <span>导出内容：<b>{data.content}</b></span>
          <span>导出时间：<b>{data.exportedAt}</b></span>
          <span>导出人：<b>{data.exporter}</b></span>
        </div>
        <div className="export-unit">金额单位：USD（估值口径）</div>
        <div className="export-sheet-wrap">
          <table className="export-sheet">
            <thead>
              <tr>
                <th>统计项</th>
                {data.projects.map((item) => (
                  <th key={item.id}><strong>{item.id}</strong><br />{item.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {metricRows.map(([name, getter], index) => (
                <tr key={name}>
                  <td><span>{index + 1}</span><b>{name}</b></td>
                  {data.projects.map((item) => <td key={`${name}-${item.id}`}>{getter(item)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="export-preview-footer">
          <span>以上为导出内容预览，实际导出将以 Excel 文件格式提供。</span>
          <div>
            <button><Download size={16} /> 下载 Excel</button>
            <button className="primary" onClick={onBack}>返回列表</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProjectRowActions({ item, onAction }) {
  const moreActions = item.status === "active"
    ? ["暂停", "归档", "导出统计", "操作记录"]
    : item.status === "paused"
      ? ["恢复", "归档", "导出统计", "操作记录"]
      : item.status === "archived"
        ? ["重新启用", "导出统计", "操作记录"]
        : ["操作记录"];

  return (
    <div className="row-actions">
      <button onClick={() => onAction("查看")}>查看</button>
      {item.status !== "archived" && item.status !== "deleted" && <button onClick={() => onAction("编辑")}>编辑</button>}
      <ActionMenu label="更多" actions={moreActions} onAction={onAction} />
    </div>
  );
}

function ProjectDetail({ project, addresses, activeTab, setActiveTab, openAddress, setDrawerTx, onProjectAction, onAddressAction, onGenericAction, onBatchProjectTag, showAction, pushToast, onBack }) {
  const [flowTab, setFlowTab] = useState("edges");
  const tabs = [
    ["overview", "项目概览"],
    ["addresses", "地址列表"],
    ["transactions", "项目交易"],
    ["flow", "资金流路径"],
    ["notes", "标签与备注"],
    ["members", "项目成员"],
    ["exports", "导出任务"]
  ];
  return (
    <div className="content-stack">
      <div className="page-back-row">
        <button className="back-btn" onClick={onBack}>
          <ChevronRight className="rotate-180" size={16} />
          返回
        </button>
      </div>
      <section className="project-hero">
        <div>
          <div className="crumb">项目/案件管理 <ChevronRight size={14} /> {project.id}</div>
          <h2>{project.name}</h2>
          <p>负责人：{project.owner} · 支持链：{project.chains.join(" / ")} · 最新交易：{project.latestTx}</p>
        </div>
        <div className="hero-actions">
          <StatusBadge value={project.status} />
          {project.status === "active" && (
            <>
              <button onClick={() => onProjectAction("创建补扫", project)}><RefreshCcw size={16} /> 创建补扫</button>
            </>
          )}
          {project.status === "paused" && (
            <>
              <button onClick={() => onProjectAction("恢复", project)}><Play size={16} /> 恢复项目</button>
            </>
          )}
          {project.status === "archived" && (
            <>
              <button onClick={() => onProjectAction("重新启用", project)}><Play size={16} /> 重新启用</button>
            </>
          )}
          {project.status === "deleted" && <button onClick={() => onProjectAction("操作记录", project)}><History size={16} /> 操作记录</button>}
        </div>
      </section>
      <div className="tabs">
        {tabs.map(([id, label]) => <button key={id} className={activeTab === id ? "active" : ""} onClick={() => setActiveTab(id)}>{label}</button>)}
      </div>
      {activeTab === "overview" && <ProjectOverview project={project} setActiveTab={setActiveTab} setFlowTab={setFlowTab} />}
      {activeTab === "addresses" && <ProjectAddressTable project={project} rows={addresses.filter((item) => item.projects.includes(project.name))} openAddress={openAddress} onAction={onAddressAction} onGenericAction={onGenericAction} onBatchProjectTag={onBatchProjectTag} />}
      {activeTab === "transactions" && <ProjectTransactions rows={transactions.filter((tx) => tx.hit_project_names.includes(project.name))} setDrawerTx={setDrawerTx} pushToast={pushToast} />}
      {activeTab === "flow" && <FlowPanel tab={flowTab} setTab={setFlowTab} onGenericAction={onGenericAction} showAction={showAction} pushToast={pushToast} />}
      {activeTab === "notes" && <ProjectTagsPage project={project} addresses={addresses.filter((item) => item.projects.includes(project.name))} onGenericAction={onGenericAction} showAction={showAction} pushToast={pushToast} />}
      {activeTab === "members" && <ProjectMembersTable project={project} showAction={showAction} pushToast={pushToast} onGenericAction={onGenericAction} />}
      {activeTab === "exports" && <ExportsTable onGenericAction={onGenericAction} />}
    </div>
  );
}

function ProjectOverview({ project, setActiveTab, setFlowTab }) {
  const statisticRows = [
    ["项目地址数量", project.addresses.toLocaleString()],
    ["活跃地址数量", project.activeAddresses.toLocaleString()],
    ["当前余额合计", money(project.balance)],
    ["当前估值合计", money(project.balance)],
    ["累计转入", money(project.totalIn)],
    ["累计转出", money(project.totalOut)],
    ["净流入", money(project.netIn)],
    ["总交易笔数", project.txCount.toLocaleString()],
    ["最大单笔转入", money(project.maxIn)],
    ["最大单笔转出", money(project.maxOut)],
    ["首次交易时间", project.firstTx],
    ["最后交易时间", project.latestTx],
    ["Top 收款地址", project.topInAddress],
    ["Top 出款地址", project.topOutAddress],
    ["Top 对手方", project.topCounterparty],
    ["项目内部互转金额", money(project.internalTransfer)],
    ["外部流入金额", money(project.externalIn)],
    ["外部流出金额", money(project.externalOut)]
  ];
  const topRows = [
    ["TQ9m...sX", "TRON", "疑似归集地址", money(2468000), "1,286", "2026-06-29 15:42"],
    ["0x8a6f...5D71", "BSC", "疑似跨链中转", money(1864000), "742", "2026-06-29 13:09"],
    ["0x40E2...29ad", "Ethereum", "交易所充值地址", money(992000), "318", "2026-06-28 22:11"]
  ];
  const chartLegend = [
    { key: "externalIn", label: "外部流入", color: "#2563eb" },
    { key: "externalOut", label: "外部流出", color: "#16a34a" },
    { key: "internalTransfer", label: "内部互转", color: "#f59e0b" },
    { key: "netIn", label: "净流入", color: "#7c3aed" }
  ];
  const crossSignals = [
    ["跨项目地址数", "12", "当前项目中同时出现在其他项目的监控地址数量。"],
    ["共同对手方数", "8", "当前项目与其他项目共同交互过的外部地址数量。"],
    ["共同归集候选", "3", "多个项目资金疑似汇入的共同归集地址数量，需人工复核。"],
    ["共同出金候选", "2", "多个项目资金疑似流向的共同交易所、OTC、桥或出金地址数量，需人工复核。"]
  ];
  return (
    <div className="content-stack">
      <section className="panel">
        <PanelTitle icon={ListChecks} title="项目统计明细" action={<span>统计更新时间：{project.updatedAt}</span>} />
        <div className="stat-detail-grid">
          {statisticRows.map(([label, value]) => <KeyValue key={label} label={label} value={value} />)}
        </div>
      </section>
      <div className="split">
        <section className="panel wide">
          <PanelTitle icon={Activity} title="资金规模口径拆分" />
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip content={<TrendTooltip />} />
                <Bar dataKey="externalIn" name="外部流入" fill="#2563eb" />
                <Bar dataKey="externalOut" name="外部流出" fill="#16a34a" />
                <Bar dataKey="internalTransfer" name="内部互转" fill="#f59e0b" />
                <Bar dataKey="netIn" name="净流入" fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="legend-list">
            {chartLegend.map((item) => <span key={item.key}><i style={{ background: item.color }} />{item.label}</span>)}
          </div>
        </section>
        <section className="panel">
          <PanelTitle icon={Globe2} title="链分布：按当前余额估值" />
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={chainDistribution} dataKey="value" nameKey="name" outerRadius={88}>
                {chainDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="legend-list">
            {chainDistribution.map((item) => <span key={item.name}><i style={{ background: item.color }} />{item.name} {item.value}%</span>)}
          </div>
        </section>
      </div>
      <div className="triple-grid">
        <section className="panel">
          <PanelTitle icon={Download} title="Top 收款地址" />
          <TopMiniTable rows={topRows} />
        </section>
        <section className="panel">
          <PanelTitle icon={FileDown} title="Top 出款地址" />
          <TopMiniTable rows={[...topRows].reverse()} />
        </section>
        <section className="panel">
          <PanelTitle icon={UsersRound} title="Top 对手方" />
          <TopMiniTable rows={topRows.map((row) => [`${row[0]}-CP`, row[1], "共同对手方", row[3], row[4], row[5]])} />
        </section>
      </div>
      <div className="split">
        <section className="panel">
          <PanelTitle icon={Network} title="跨项目线索" action={<button className="link-btn" onClick={() => { setFlowTab("cross"); setActiveTab("flow"); }}>查看跨项目交叉</button>} />
          <div className="risk-grid">
            {crossSignals.map(([label, value, note]) => (
              <div key={label} className="risk-card">
                <span>{label}<InfoTip text={note} /></span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="panel wide">
          <PanelTitle icon={Clock3} title="最近交易" />
          <TransactionTable rows={transactions.slice(0, 3)} compact />
        </section>
      </div>
    </div>
  );
}

function TopMiniTable({ rows }) {
  return (
    <Table
      columns={["地址", "链", "标签", "累计金额", "交易笔数", "最后交易时间"]}
      rows={rows.map((row) => [row[0], row[1], <Tag type="project">{row[2]}</Tag>, row[3], row[4], row[5]])}
    />
  );
}

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const order = [
    ["外部流入", "externalIn", "#2563eb"],
    ["外部流出", "externalOut", "#16a34a"],
    ["内部互转", "internalTransfer", "#f59e0b"],
    ["净流入", "netIn", "#7c3aed"]
  ];
  const valueMap = Object.fromEntries(payload.map((item) => [item.dataKey, item.value]));
  return (
    <div className="trend-tooltip">
      <strong>{label}</strong>
      {order.map(([name, key, color]) => (
        <span key={key}><i style={{ background: color }} />{name}：{valueMap[key]}</span>
      ))}
    </div>
  );
}

function InfoTip({ text }) {
  return (
    <span className="info-tip" tabIndex={0}>
      <Info size={14} />
      <span className="info-tip-bubble">{text}</span>
    </span>
  );
}

function ProjectMembersTable({ project, showAction, pushToast, onGenericAction }) {
  const [systemRoleFilter, setSystemRoleFilter] = useState("全部系统角色");
  const activeMembers = projectMembers.filter((item) => item.status === "active");
  const accountOptions = accounts.map((item) => `${item.username} / ${item.displayName}`);
  const roleOptions = ["全部系统角色", ...new Set(activeMembers.flatMap((item) => item.roles))];

  const resolveMemberProfile = (accountLabel) => {
    const matchedAccount = accounts.find((item) => `${item.username} / ${item.displayName}` === accountLabel);
    const matchedMember = projectMembers.find((item) => item.username === matchedAccount?.username);
    const roles = matchedAccount?.roles || [];
    return {
      systemRole: roles.join(" / ") || "-",
      exportable: matchedMember?.exportable ?? false,
      importAddress: matchedMember?.importAddress ?? false,
      taggable: matchedMember?.taggable ?? false,
      canCreateScan: matchedMember?.canCreateScan ?? false
    };
  };

  const buildMemberFields = (defaults = {}) => [
    field("选择账号", defaults.account || accountOptions[0], "select", accountOptions),
    field("系统角色", defaults.systemRole || resolveMemberProfile(defaults.account || accountOptions[0]).systemRole, "disabled"),
    field("允许导出", defaults.exportable ?? resolveMemberProfile(defaults.account || accountOptions[0]).exportable, "switch"),
    field("允许导入地址", defaults.importAddress ?? resolveMemberProfile(defaults.account || accountOptions[0]).importAddress, "switch"),
    field("允许打标签", defaults.taggable ?? resolveMemberProfile(defaults.account || accountOptions[0]).taggable, "switch"),
    field("允许创建补扫", defaults.canCreateScan ?? resolveMemberProfile(defaults.account || accountOptions[0]).canCreateScan, "switch"),
    field("备注", defaults.remark || "", "textarea", [], { placeholder: "" })
  ];

  const normalizeMemberValues = (values) => {
    const next = { ...values };
    const account = next["选择账号"] || accountOptions[0];
    const profile = resolveMemberProfile(account);
    const previousAccount = next._成员账号缓存;
    const accountChanged = previousAccount && previousAccount !== account;
    next["系统角色"] = profile.systemRole;
    if (accountChanged || next["允许导出"] == null) next["允许导出"] = profile.exportable;
    if (accountChanged || next["允许导入地址"] == null) next["允许导入地址"] = profile.importAddress;
    if (accountChanged || next["允许打标签"] == null) next["允许打标签"] = profile.taggable;
    if (accountChanged || next["允许创建补扫"] == null) next["允许创建补扫"] = profile.canCreateScan;
    next._成员账号缓存 = account;
    return next;
  };

  const openCreateMember = () => {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "添加项目成员",
      description: "",
      summaryTitle: "当前项目",
      summary: [detail("项目", `${project.id}｜${project.name}`)],
      fields: buildMemberFields(),
      normalizeValues: normalizeMemberValues,
      canConfirm: (values) => ({ enabled: Boolean(String(values["选择账号"] || "").trim()) }),
      confirmText: "添加成员",
      onConfirm: () => pushToast("项目成员已添加")
    });
  };

  const openEditMember = (item) => {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "编辑项目成员权限",
      description: "",
      summaryTitle: "成员信息",
      summary: [
        detail("登录用户名", item.username),
        detail("展示名称", item.displayName),
        detail("当前项目", project.name)
      ],
      fields: buildMemberFields({
        account: `${item.username} / ${item.displayName}`,
        systemRole: item.roles.join(" / "),
        exportable: item.exportable,
        importAddress: item.importAddress,
        taggable: item.taggable,
        canCreateScan: item.canCreateScan
      }).map((entry) => entry.label === "选择账号" ? { ...entry, type: "disabled", value: `${item.username} / ${item.displayName}` } : entry),
      normalizeValues: normalizeMemberValues,
      confirmText: "保存权限",
      onConfirm: () => pushToast(`${item.displayName} 的项目权限已更新`)
    });
  };

  return (
    <div className="content-stack">
      <Toolbar>
        <div className="searchbox"><Search size={16} /><input placeholder="搜索登录用户名 / 展示名称" /></div>
        <select value={systemRoleFilter} onChange={(event) => setSystemRoleFilter(event.target.value)}>
          {roleOptions.map((role) => <option key={role}>{role}</option>)}
        </select>
        <button className="primary" onClick={openCreateMember}><Plus size={16} /> 添加成员</button>
        <button onClick={() => onGenericAction("导出成员授权", "导出当前项目成员与系统角色、操作开关配置。", [detail("项目", project.name), detail("格式", "Excel")])}><Download size={16} /> 导出</button>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={UsersRound} title="项目成员/授权" />
        <Table
          className="project-detail-table"
          columns={["登录用户名", "展示名称", "系统角色", "允许导出", "允许导入地址", "允许打标签", "允许创建补扫", "添加人", "添加时间", "操作"]}
          rows={activeMembers.filter((item) => systemRoleFilter === "全部系统角色" || item.roles.includes(systemRoleFilter)).map((item) => [
            item.username,
            item.displayName,
            <div className="tag-row">{item.roles.map((role) => <Tag key={role} type="project">{role}</Tag>)}</div>,
            item.exportable ? "是" : "否",
            item.importAddress ? "是" : "否",
            item.taggable ? "是" : "否",
            item.canCreateScan ? "是" : "否",
            item.addedBy,
            item.addedAt,
            <RowActions actions={["编辑权限", "移除"]} onAction={(action) => action === "编辑权限"
              ? openEditMember(item)
              : onGenericAction("移除项目成员", `移除后，该账号将失去「${project.name}」下的项目权限。`, [
                detail("登录用户名", item.username),
                detail("展示名称", item.displayName),
                detail("系统角色", item.roles.join(" / "))
              ])} />
          ])}
        />
      </section>
    </div>
  );
}

const addressTagFilterOptions = ["高频交易地址", "Exchange", "Bridge", "Phishing", "USDT大额", "疑似归集地址", "疑似跨链中转", "待复核地址", "资金出口地址"];
const addressSourceOptions = ["手动导入", "批量导入", "案件资料", "外部名单", "规则命中", "补扫发现"];

function getAddressType(item) {
  if (item.chain !== "TRON" && item.globalTags?.some((tag) => ["Contract", "Bridge"].includes(tag))) return "合约地址";
  return item.chain === "BASE" ? "未知" : "普通地址";
}

function normalizeAddressValue(item) {
  return item.chain === "TRON" ? item.address : item.address.toLowerCase();
}

function getProjectStatusSummary(item) {
  const rows = getAddressProjectRows(item);
  const enabledCount = rows.filter((row) => row.projectMonitorStatus === "monitoring").length;
  const pausedCount = rows.length - enabledCount;
  return <span className="status-summary">启用 {enabledCount} / 暂停 {pausedCount}</span>;
}

function getProjectByName(name) {
  return projects.find((project) => project.name === name);
}

function getProjectStatusLabelByName(name) {
  return statusText[getProjectByName(name)?.status] || "进行中";
}

function getAddressProjectRows(item) {
  return item.projects.map((name, index) => ({
    projectName: name,
    projectStatus: getProjectByName(name)?.status || "active",
    role: index === 0 ? item.role : "共同对手方",
    tags: getProjectScopedTags(item, name),
    groupName: index % 2 === 0 ? "核心地址组" : "观察地址组",
    projectMonitorStatus: item.status === "paused" ? "paused" : item.projects.length === 1 ? "monitoring" : index === 0 ? "monitoring" : "paused",
    source: index % 2 === 0 ? "批量导入" : "规则命中",
    note: index === 0 ? "" : "跨项目共同交互地址",
    addedBy: index % 2 === 0 ? "林研判" : "周分析",
    addedAt: index % 2 === 0 ? "2026-06-12" : "2026-06-18"
  }));
}

const addressTagTypeOptions = ["人工标签", "案件标签", "系统规则标签", "第三方标签"];
const addressTagDictionary = {
  "人工标签": ["重点监控地址", "待复核地址", "观察地址"],
  "案件标签": ["疑似归集地址", "疑似分发地址", "疑似跨链中转"],
  "系统规则标签": ["多地址汇入", "余额清空", "高频交易地址"],
  "第三方标签": ["Exchange", "Bridge", "Phishing"]
};
const globalAddressTagOptions = ["高频交易地址", "Exchange", "Bridge", "Phishing", "USDT大额", "新激活地址"];

const addressImportTasks = [
  {
    id: "IMP-20260629-021",
    type: "批量导入",
    project: "东南亚跑分团伙监控",
    group: "观察地址组",
    submitted: 120,
    success: 117,
    failed: 3,
    status: "partial_success",
    watchEnabled: "是",
    backfillEnabled: "是",
    operator: "林研判",
    createdAt: "2026-06-29 15:18",
    failureRows: [
      ["TQ9m7pK6x7VqJ3c4uQ8fH2n", "地址格式错误", "第 18 行", "修正地址后重新导入"],
      ["0x000", "链不支持", "第 44 行", "选择正确链或删除该行"],
      ["空行", "地址为空", "第 79 行", "删除空行"]
    ],
    detailRows: [
      ["TRON", "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "东南亚跑分团伙监控", "观察地址组", "疑似归集地址、重点监控地址", "已监听", "已触发", "2026-06-29 15:18"],
      ["BSC", "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71", "东南亚跑分团伙监控", "观察地址组", "疑似跨链中转", "已监听", "已触发", "2026-06-29 15:18"]
    ]
  },
  {
    id: "IMP-20260628-014",
    type: "单个添加",
    project: "博彩平台资金归集分析",
    group: "核心地址组",
    submitted: 1,
    success: 1,
    failed: 0,
    status: "success",
    watchEnabled: "是",
    backfillEnabled: "否",
    operator: "周分析",
    createdAt: "2026-06-28 10:09",
    failureRows: [],
    detailRows: [
      ["TRON", "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", "博彩平台资金归集分析", "核心地址组", "资金出口地址", "已监听", "未触发", "2026-06-28 10:09"]
    ]
  },
  {
    id: "IMP-20260626-007",
    type: "批量导入",
    project: "疑似交易所出金路径复核",
    group: "归集复核组",
    submitted: 86,
    success: 83,
    failed: 3,
    status: "partial_success",
    watchEnabled: "否",
    backfillEnabled: "是",
    operator: "陈数据",
    createdAt: "2026-06-26 17:20",
    failureRows: [
      ["0x12", "链不支持", "第 11 行", "移除或改为支持链"]
    ],
    detailRows: [
      ["Ethereum", "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad", "疑似交易所出金路径复核", "归集复核组", "疑似交易所充值地址", "未监听", "已触发", "2026-06-26 17:20"]
    ]
  }
];

const addressExportTasks = [
  { id: "EXP-ADDR-032", type: "地址画像导出", address: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX", project: "东南亚跑分团伙监控", format: "Excel", status: "success", creator: "林研判", createdAt: "2026-06-29 16:02", finishedAt: "2026-06-29 16:04", failureReason: "-" },
  { id: "EXP-ADDR-028", type: "地址画像导出", address: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71", project: "博彩平台资金归集分析", format: "Excel", status: "processing", creator: "周分析", createdAt: "2026-06-29 15:48", finishedAt: "-", failureReason: "-" },
  { id: "EXP-ADDR-021", type: "地址画像导出", address: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad", project: "疑似交易所出金路径复核", format: "Excel", status: "failed", creator: "陈数据", createdAt: "2026-06-28 18:12", finishedAt: "-", failureReason: "文件生成超时" }
];

const addressGroupRecords = [
  { name: "核心地址组", count: 42, note: "重点盯防的核心收款与归集地址", creator: "林研判", createdAt: "2026-06-12" },
  { name: "观察地址组", count: 96, note: "需要持续观察的新增地址", creator: "周分析", createdAt: "2026-06-18" },
  { name: "归集复核组", count: 18, note: "待复核的疑似归集地址", creator: "陈数据", createdAt: "2026-06-21" },
  { name: "异常地址组", count: 0, note: "导入或监听异常待处理", creator: "系统管理员", createdAt: "2026-06-25" }
];

function getAddressTagOptionsByType(type) {
  return addressTagDictionary[type] || [];
}

function Addresses({ projects, addresses, openAddress, onAddressAction, onGenericAction, showAction, pushToast }) {
  const [keyword, setKeyword] = useState("");
  const [chainFilter, setChainFilter] = useState([]);
  const [projectFilter, setProjectFilter] = useState("全部项目");
  const [tagFilter, setTagFilter] = useState([]);
  const [groupFilter, setGroupFilter] = useState("全部地址分组");
  const [statusFilter, setStatusFilter] = useState("全部监控状态");
  const [balanceMin, setBalanceMin] = useState("");
  const [balanceMax, setBalanceMax] = useState("");
  const [activeRange, setActiveRange] = useState({ start: "", end: "" });
  const [selectedAddresses, setSelectedAddresses] = useState([]);
  const visibleAddresses = addresses
    .filter((item) => item.status !== "removed")
    .filter((item) => {
      const scopedTags = item.projects.flatMap((projectName) => getProjectScopedTags(item, projectName));
      const haystack = [item.address, ...item.globalTags, ...scopedTags, ...item.projects].join(" ").toLowerCase();
      if (keyword && !haystack.includes(keyword.toLowerCase())) return false;
      if (chainFilter.length && !chainFilter.includes(item.chain)) return false;
      if (projectFilter !== "全部项目" && !item.projects.includes(projectFilter)) return false;
      if (tagFilter.length && !tagFilter.some((tag) => [...item.globalTags, ...scopedTags].includes(tag))) return false;
      if (groupFilter !== "全部地址分组" && getAddressProjectRows(item)[0]?.groupName !== groupFilter) return false;
      if (statusFilter !== "全部监控状态" && statusText[item.status] !== statusFilter) return false;
      if (balanceMin !== "" && item.balance < Number(balanceMin)) return false;
      if (balanceMax !== "" && item.balance > Number(balanceMax)) return false;
      if (activeRange.start && item.lastTx.slice(0, 10) < activeRange.start) return false;
      if (activeRange.end && item.lastTx.slice(0, 10) > activeRange.end) return false;
      return true;
    });
  const selectedInView = visibleAddresses.length > 0 && visibleAddresses.every((item) => selectedAddresses.includes(item.address));

  const resetFilters = () => {
    setKeyword("");
    setChainFilter([]);
    setProjectFilter("全部项目");
    setTagFilter([]);
    setGroupFilter("全部地址分组");
    setStatusFilter("全部监控状态");
    setBalanceMin("");
    setBalanceMax("");
    setActiveRange({ start: "", end: "" });
  };

  const toggleSelectAll = () => {
    const visible = visibleAddresses.map((item) => item.address);
    setSelectedAddresses((current) => selectedInView ? current.filter((item) => !visible.includes(item)) : [...new Set([...current, ...visible])]);
  };

  const toggleSelection = (addressValue) => {
    setSelectedAddresses((current) => current.includes(addressValue) ? current.filter((item) => item !== addressValue) : [...current, addressValue]);
  };

  const openCreateGroup = () => showAction({
    kind: "form",
    title: "创建地址分组",
    hideKindTag: true,
    width: 680,
    fields: [
      field("分组名称", "", "text", [], { placeholder: "请输入分组名称" }),
      field("分组备注", "", "textarea", [], { placeholder: "请输入分组备注（选填）" })
    ],
    canConfirm: (values) => {
      const name = values["分组名称"]?.trim();
      if (!name) return { enabled: false, reason: "请输入分组名称" };
      if (addressGroupRecords.some((item) => item.name === name)) return { enabled: false, reason: "分组名称不能重复" };
      return { enabled: true };
    },
    confirmText: "确认创建",
    onConfirm: () => pushToast("地址分组已创建")
  });

  const openManageGroups = () => showAction({
    kind: "detail",
    title: "管理地址分组",
    hideKindTag: true,
    width: 960,
    table: {
      columns: ["分组名称", "地址数量", "备注", "创建人", "创建时间", "操作"],
      rows: addressGroupRecords.map((item) => [
        item.name,
        item.count,
        item.note || "-",
        item.creator,
        item.createdAt,
        <RowActions
          actions={["编辑", "删除"]}
          onAction={(action) => {
            if (action === "编辑") {
              showAction({
                kind: "form",
                title: `编辑分组 · ${item.name}`,
                hideKindTag: true,
                width: 680,
                fields: [
                  field("分组名称", item.name, "text", [], { placeholder: "请输入分组名称" }),
                  field("分组备注", item.note, "textarea", [], { placeholder: "请输入分组备注（选填）" })
                ],
                canConfirm: (values) => {
                  const name = values["分组名称"]?.trim();
                  if (!name) return { enabled: false, reason: "请输入分组名称" };
                  if (name !== item.name && addressGroupRecords.some((group) => group.name === name)) return { enabled: false, reason: "分组名称不能重复" };
                  return { enabled: true };
                },
                confirmText: "保存",
                onConfirm: () => pushToast(`分组 ${item.name} 已更新`)
              });
              return;
            }
            showAction({
              kind: "status",
              title: "删除地址分组",
              hideKindTag: true,
              width: 620,
              notice: {
                tone: "warn",
                text: item.count > 0 ? `当前分组下有 ${item.count} 个地址，删除后这些地址将变为未分组。` : "确认删除该地址分组吗？删除分组不会删除地址。"
              },
              summary: [detail("分组名称", item.name), detail("地址数量", `${item.count}`)],
              confirmText: "确认删除",
              confirmTone: "danger",
              onConfirm: () => pushToast(`分组 ${item.name} 已删除，原地址已变为未分组`)
            });
          }}
          className="row-actions-compact"
        />
      ])
    },
    confirmText: "关闭"
  });

  const openImportTaskHistory = () => showAction({
    kind: "detail",
    title: "导入任务历史",
    hideKindTag: true,
    width: 1180,
    summary: [
      detail("任务总数", `${addressImportTasks.length} 个`),
      detail("批量导入", `${addressImportTasks.filter((task) => task.type === "批量导入").length} 个`),
      detail("单个添加", `${addressImportTasks.filter((task) => task.type === "单个添加").length} 个`),
      detail("最近失败地址", `${addressImportTasks.reduce((count, task) => count + task.failed, 0)} 条`)
    ],
    table: {
      columns: ["导入批次号", "导入类型", "目标项目", "地址分组", "提交数量", "成功数量", "失败数量", "状态", "是否启用监听", "是否触发历史补扫", "发起人", "发起时间", "操作"],
      rows: addressImportTasks.map((task) => [
        task.id,
        task.type,
        task.project,
        task.group,
        task.submitted,
        task.success,
        task.failed,
        <StatusBadge value={task.status} />,
        task.watchEnabled,
        task.backfillEnabled,
        task.operator,
        task.createdAt,
        <RowActions
          actions={task.failed > 0 ? ["查看导入明细", "查看失败原因", "下载失败清单"] : ["查看导入明细"]}
          onAction={(action) => {
            if (action === "查看导入明细") {
              showAction({
                kind: "detail",
                title: `导入明细 · ${task.id}`,
                hideKindTag: true,
                width: 1080,
                summary: [
                  detail("导入类型", task.type),
                  detail("目标项目", task.project),
                  detail("地址分组", task.group),
                  detail("成功数量", `${task.success} 条`)
                ],
                table: {
                  columns: ["链", "地址", "归属项目", "地址分组", "项目内标签", "监听状态", "补扫状态", "导入时间"],
                  rows: task.detailRows
                },
                confirmText: "关闭"
              });
              return;
            }
            if (action === "查看失败原因") {
              showAction({
                kind: "detail",
                title: `失败原因 · ${task.id}`,
                hideKindTag: true,
                width: 860,
                summary: [
                  detail("导入类型", task.type),
                  detail("目标项目", task.project),
                  detail("失败数量", `${task.failed} 条`)
                ],
                table: {
                  columns: ["失败地址", "失败原因", "原始行号", "建议处理"],
                  rows: task.failureRows.length ? task.failureRows : [["-", "当前批次无失败项", "-", "-"]]
                },
                confirmText: "关闭"
              });
              return;
            }
            pushToast(`已开始下载 ${task.id} 的失败清单`);
          }}
          className="row-actions-compact"
        />
      ])
    },
    confirmText: "关闭"
  });

  const openExportTasks = () => showAction({
    kind: "detail",
    title: "导出任务",
    hideKindTag: true,
    width: 1180,
    table: {
      columns: ["任务编号", "导出类型", "地址", "所属项目", "文件格式", "状态", "创建人", "创建时间", "完成时间", "失败原因", "操作"],
      rows: addressExportTasks.map((task) => [
        task.id,
        task.type,
        task.address,
        task.project,
        task.format,
        <StatusBadge value={task.status} />,
        task.creator,
        task.createdAt,
        task.finishedAt,
        task.failureReason,
        <RowActions
          actions={task.status === "success" ? ["下载", "重导出"] : task.status === "failed" ? ["查看原因", "重试"] : ["查看进度"]}
          onAction={(action) => pushToast(`${task.id}：${action}`)}
          className="row-actions-compact"
        />
      ])
    },
    confirmText: "关闭"
  });

  const openBatchAdjustGroup = () => showAction({
    kind: "form",
    title: "批量调整分组",
    hideKindTag: true,
    width: 640,
    summary: [detail("作用地址", selectedAddresses.length ? `已勾选 ${selectedAddresses.length} 个地址` : "当前未勾选地址")],
    fields: [
      field("目标分组", "", "select", ["未分组", ...addressGroupOptions]),
      field("操作备注", "", "textarea", [], { placeholder: "请输入调整说明（选填）" })
    ],
    canConfirm: (values) => {
      if (!selectedAddresses.length) return { enabled: false, reason: "请先勾选需要调整分组的地址" };
      if (!values["目标分组"]) return { enabled: false, reason: "请选择目标分组" };
      return { enabled: true };
    },
    confirmText: "确认调整",
    onConfirm: (values) => pushToast(values["目标分组"] === "未分组" ? "已移出当前分组" : `已调整到 ${values["目标分组"]}`)
  });

  const openSingleAdd = () => showAction({
    kind: "form",
    title: "单个添加地址",
    hideKindTag: true,
    width: 760,
    normalizeValues: (values) => {
      const next = { ...values };
      if (next["链识别方式"] !== "手动指定") next["目标链"] = [];
      if (next["标签类型"] === "全局标签") {
        next["项目内地址标签类型"] = "人工标签";
        next["项目内地址标签"] = [];
      }
      if (next["标签类型"] === "项目内标签") {
        next["全局标签"] = [];
      }
      return next;
    },
    fields: [
      field("目标项目", projects[0].name, "select", projects.map((item) => item.name)),
      field("链识别方式", "自动识别", "radio", ["自动识别", "手动指定"]),
      field("目标链", [], "multiselect", chains, { when: (values) => values["链识别方式"] === "手动指定" }),
      field("地址", "", "text", [], { placeholder: "请输入链上地址" }),
      field("地址分组", "", "select", ["未分组", ...addressGroupOptions]),
      field("标签类型", "项目内标签", "radio", ["全局标签", "项目内标签"]),
      field("全局标签", [], "creatable-multiselect", globalAddressTagOptions, {
        placeholder: "搜索全局标签",
        createActionLabel: "新增标签",
        when: (values) => values["标签类型"] === "全局标签"
      }),
      field("项目内地址标签类型", "人工标签", "select", projectAddressTagTypeOptions, { when: (values) => values["标签类型"] === "项目内标签" }),
      field("项目内地址标签", [], "creatable-multiselect", (values) => getAddressTagOptionsByType(values["项目内地址标签类型"]), {
        placeholder: "搜索项目内地址标签",
        createActionLabel: "新增标签",
        when: (values) => values["标签类型"] === "项目内标签"
      }),
      field("备注", "", "textarea", [], { placeholder: "" }),
      field("是否启用监听", true, "switch"),
      field("是否触发历史补扫", true, "switch"),
      field("补扫范围", "最近 30 天", "select", ["最近 30 天", "最近 90 天", "自定义"])
    ],
    canConfirm: (values) => {
      if (!values["地址"]?.trim()) return { enabled: false, reason: "请输入地址" };
      if (values["链识别方式"] === "手动指定" && !values["目标链"]?.length) return { enabled: false, reason: "请选择目标链" };
      if (values["标签类型"] === "项目内标签" && !values["项目内地址标签类型"]) return { enabled: false, reason: "请选择项目内地址标签类型" };
      return { enabled: true };
    },
    confirmText: "添加地址",
    onConfirm: () => pushToast("地址已添加并绑定项目")
  });

  const openBulkImport = () => showAction({
    kind: "form",
    title: "批量导入地址",
    hideKindTag: true,
    width: 820,
    normalizeValues: (values) => {
      const next = { ...values };
      if (next["导入方式"] === "上传文件" && next["上传文件"]?.parsed && next["地址内容"] !== next["上传文件"].parsed) {
        next["地址内容"] = next["上传文件"].parsed;
      }
      if (next["导入方式"] !== "上传文件") {
        next["上传文件"] = { name: "", parsed: "" };
      }
      if (next["链识别方式"] !== "手动指定") next["目标链"] = [];
      if (next["标签类型"] === "全局标签") {
        next["项目内地址标签类型"] = "人工标签";
        next["项目内地址标签"] = [];
      }
      if (next["标签类型"] === "项目内标签") {
        next["全局标签"] = [];
      }
      return next;
    },
    fields: [
      field("目标项目", projectFilter === "全部项目" ? projects[0].name : projectFilter, "select", projects.map((item) => item.name)),
      field("导入方式", "粘贴地址", "radio", ["粘贴地址", "上传文件"]),
      field("上传文件", { name: "", parsed: "" }, "file-upload", [], { when: (values) => values["导入方式"] === "上传文件" }),
      field("链识别方式", "自动识别", "radio", ["自动识别", "手动指定"]),
      field("目标链", [], "multiselect", chains, { when: (values) => values["链识别方式"] === "手动指定" }),
      field("地址内容", "", "textarea", [], {
        placeholder: "一行一个地址，可附带备注",
        hint: (values) => `预计导入地址：${String(values["地址内容"] || "").split("\n").map((line) => line.trim()).filter(Boolean).length} 条`
      }),
      field("地址分组", "观察地址组", "select", ["未分组", ...addressGroupOptions]),
      field("标签类型", "项目内标签", "radio", ["全局标签", "项目内标签"]),
      field("全局标签", [], "creatable-multiselect", globalAddressTagOptions, {
        placeholder: "搜索全局标签",
        createActionLabel: "新增标签",
        when: (values) => values["标签类型"] === "全局标签"
      }),
      field("项目内地址标签类型", "人工标签", "select", projectAddressTagTypeOptions, { when: (values) => values["标签类型"] === "项目内标签" }),
      field("项目内地址标签", [], "creatable-multiselect", (values) => getAddressTagOptionsByType(values["项目内地址标签类型"]), {
        placeholder: "搜索项目内地址标签",
        createActionLabel: "新增标签",
        when: (values) => values["标签类型"] === "项目内标签"
      }),
      field("备注", "", "textarea", [], { placeholder: "" }),
      field("启用监听", true, "switch"),
      field("触发历史补扫", true, "switch"),
      field("补扫范围", "最近 90 天", "select", ["最近 30 天", "最近 90 天", "自定义"])
    ],
    canConfirm: (values) => {
      if (!values["地址内容"]?.trim()) return { enabled: false, reason: "请输入或上传导入地址" };
      if (values["链识别方式"] === "手动指定" && !values["目标链"]?.length) return { enabled: false, reason: "请选择目标链" };
      return { enabled: true };
    },
    confirmText: "确认导入",
    onConfirm: () => pushToast("导入批次已创建，监听和历史补扫已触发")
  });

  const openBatchTag = () => showAction({
    kind: "form",
    title: "批量打标签",
    hideKindTag: true,
    width: 760,
    summary: [detail("打标对象", selectedAddresses.length ? `已选地址 ${selectedAddresses.length} 条` : "当前未勾选地址")],
    fields: [
      field("标签作用域", "项目内标签", "radio", ["全局标签", "项目内标签"]),
      field("目标项目", projectFilter === "全部项目" ? projects[0].name : projectFilter, "select", projects.map((item) => item.name), { when: (values) => values["标签作用域"] === "项目内标签" }),
      field("项目内地址标签类型", "人工标签", "select", projectAddressTagTypeOptions, { when: (values) => values["标签作用域"] === "项目内标签" }),
      field("标签名称", [], "creatable-multiselect", (values) => {
        if (values["标签作用域"] === "全局标签") return globalAddressTagOptions;
        return getAddressTagOptionsByType(values["项目内地址标签类型"]) || batchProjectTagOptions;
      }, {
        placeholder: (values) => values["标签作用域"] === "全局标签" ? "搜索全局标签" : "搜索项目内地址标签",
        createActionLabel: "新增标签"
      }),
      field("可信度", "待复核", "select", ["待复核", "可信", "低可信"]),
      field("操作原因", "", "textarea", [], { placeholder: "请输入批量打标原因" }),
      field("标签处理方式", "追加到已有标签", "radio", ["追加到已有标签", "替换已有标签"])
    ],
    canConfirm: (values) => {
      if (!selectedAddresses.length) return { enabled: false, reason: "请先勾选需要打标签的地址" };
      if (!values["标签名称"]?.length) return { enabled: false, reason: "请选择标签名称" };
      if (!values["操作原因"]?.trim()) return { enabled: false, reason: "请输入操作原因" };
      return { enabled: true };
    },
    confirmText: "确认打标",
    onConfirm: (values) => pushToast(values["标签处理方式"] === "替换已有标签" ? "项目内标签已替换更新" : "标签已追加到现有标签")
  });

  const openBatchStatus = () => showAction({
    kind: "form",
    title: "批量修改监控状态",
    hideKindTag: true,
    width: 680,
    summary: [detail("当前选中地址数", `${selectedAddresses.length} 条`)],
    fields: [
      field("变更后状态", "暂停监听", "radio", ["启用监听", "暂停监听"]),
      field("操作原因", "", "textarea", [], { placeholder: "请输入批量修改原因" })
    ],
    canConfirm: (values) => {
      if (!selectedAddresses.length) return { enabled: false, reason: "请先勾选需要修改状态的地址" };
      return values["操作原因"]?.trim() ? { enabled: true } : { enabled: false, reason: "请输入操作原因" };
    },
    confirmText: "确认修改",
    onConfirm: () => pushToast("监控状态已按项目绑定关系更新")
  });

  const openBatchExport = () => showAction({
    kind: "form",
    title: "创建导出任务",
    hideKindTag: true,
    width: 720,
    summary: [detail("导出对象", keyword || chainFilter.length || projectFilter !== "全部项目" || tagFilter.length || groupFilter !== "全部地址分组" || statusFilter !== "全部监控状态" || balanceMin || balanceMax || activeRange.start || activeRange.end ? `当前筛选结果 ${visibleAddresses.length} 条` : `全部地址数据 ${visibleAddresses.length} 条`)],
    fields: [
      field("文件格式", "Excel", "radio", ["Excel", "CSV"]),
      field("导出内容", ["地址基础信息", "全局标签", "项目内地址标签", "当前余额", "交易统计"], "multiselect", ["地址基础信息", "所属项目", "全局标签", "项目内地址标签", "当前余额", "交易统计", "上下游对手方", "资金流路径"]),
      field("备注", "", "textarea", [], { placeholder: "" })
    ],
    confirmText: "创建导出任务",
    onConfirm: () => pushToast("地址导出任务已创建")
  });

  return (
    <div className="content-stack">
      <section className="panel address-filter-panel">
        <PanelTitle icon={Search} title="筛选条件" />
        <div className="address-filter-grid">
          <div className="searchbox address-search"><Search size={16} /><input placeholder="搜索地址" value={keyword} onChange={(event) => setKeyword(event.target.value)} /></div>
          <FilterMultiSelect label="链" options={chains} values={chainFilter} onChange={setChainFilter} />
          <select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option>全部项目</option>{projects.map((item) => <option key={item.id}>{item.name}</option>)}</select>
          <FilterMultiSelect label="标签" options={addressTagFilterOptions} values={tagFilter} onChange={setTagFilter} />
          <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}><option>全部地址分组</option><option>未分组</option>{addressGroupOptions.map((item) => <option key={item}>{item}</option>)}</select>
          <input type="number" placeholder="最小余额" value={balanceMin} onChange={(event) => setBalanceMin(event.target.value)} />
          <input type="number" placeholder="最大余额" value={balanceMax} onChange={(event) => setBalanceMax(event.target.value)} />
          <DateRangeField label="最后活跃时间" value={activeRange} onChange={setActiveRange} />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>全部监控状态</option>{monitorStatusOptions.map((item) => <option key={item}>{item}</option>)}</select>
          <div className="address-filter-actions">
            <button className="primary" onClick={() => pushToast(`已按当前条件筛选出 ${visibleAddresses.length} 个地址`)}><Search size={16} /> 查询</button>
            <button onClick={resetFilters}><RefreshCcw size={16} /> 重置</button>
          </div>
        </div>
      </section>
      <section className="panel address-toolbar-panel">
        <div className="address-toolbar">
          <div className="address-toolbar-main">
            <button className="primary" onClick={openSingleAdd}><Plus size={16} /> 单个添加</button>
            <button onClick={openBulkImport}><Plus size={16} /> 批量导入</button>
            <button onClick={openBatchTag} disabled={!selectedAddresses.length} title={!selectedAddresses.length ? "请先勾选需要打标签的地址" : ""}><Tags size={16} /> 批量打标签</button>
            <button onClick={openBatchStatus} disabled={!selectedAddresses.length} title={!selectedAddresses.length ? "请先勾选需要修改状态的地址" : ""}><RefreshCcw size={16} /> 批量修改监控状态</button>
            <button onClick={openBatchAdjustGroup} disabled={!selectedAddresses.length} title={!selectedAddresses.length ? "请先勾选需要调整分组的地址" : ""}><Layers3 size={16} /> 批量调整分组</button>
            <button onClick={openBatchExport}><Download size={16} /> 导出地址</button>
          </div>
          <div className="address-toolbar-side">
            <button onClick={openCreateGroup}><Plus size={16} /> 创建地址分组</button>
            <button onClick={openManageGroups}><Settings size={16} /> 管理地址分组</button>
          </div>
        </div>
      </section>
      <AddressImportResult showAction={showAction} pushToast={pushToast} openImportTaskHistory={openImportTaskHistory} />
      <AddressTable rows={visibleAddresses} selectedAddresses={selectedAddresses} selectedInView={selectedInView} onToggleAll={toggleSelectAll} onToggle={toggleSelection} openAddress={openAddress} onAction={onAddressAction} showAction={showAction} />
    </div>
  );
}

function ProjectAddressTable({ project, rows, openAddress, onAction, onGenericAction, onBatchProjectTag }) {
  const [chainFilter, setChainFilter] = useState([]);
  const [projectTagFilter, setProjectTagFilter] = useState([]);
  const [groupFilter, setGroupFilter] = useState("全部地址分组");
  const [statusFilter, setStatusFilter] = useState("全部监控状态");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedAddresses, setSelectedAddresses] = useState([]);
  const projectRows = rows.map((item, index) => ({
    ...item,
    addressType: item.chain === "BSC" ? "合约地址" : "外部地址",
    projectRole: item.projects.length > 1 && project.name.includes("博彩") ? "资金出口地址" : item.role,
    projectLabels: getProjectScopedTags(item, project.name),
    groupName: index % 2 === 0 ? "核心地址组" : "观察地址组",
    source: index % 2 === 0 ? "人工导入" : "规则命中",
    addedBy: index % 2 === 0 ? "林研判" : "周分析",
    addedAt: index % 2 === 0 ? "2026-06-12" : "2026-06-18",
    crossProjectCount: item.projects.length
  }));
  const filteredRows = projectRows.filter((item) => {
    if (searchKeyword && !item.address.toLowerCase().includes(searchKeyword.toLowerCase())) return false;
    if (chainFilter.length > 0 && !chainFilter.includes(item.chain)) return false;
    if (projectTagFilter.length > 0 && !projectTagFilter.some((tag) => item.projectLabels.includes(tag))) return false;
    if (groupFilter !== "全部地址分组" && item.groupName !== groupFilter) return false;
    if (statusFilter !== "全部监控状态" && statusText[item.status] !== statusFilter) return false;
    return true;
  });
  const selectedInView = filteredRows.length > 0 && filteredRows.every((item) => selectedAddresses.includes(item.address));
  const canBatchTag = project.status !== "archived" && project.status !== "deleted";

  const toggleAddressSelection = (addressValue) => {
    setSelectedAddresses((current) => current.includes(addressValue) ? current.filter((item) => item !== addressValue) : [...current, addressValue]);
  };

  const toggleSelectAll = () => {
    const visibleAddresses = filteredRows.map((item) => item.address);
    if (selectedInView) {
      setSelectedAddresses((current) => current.filter((item) => !visibleAddresses.includes(item)));
      return;
    }
    setSelectedAddresses((current) => [...new Set([...current, ...visibleAddresses])]);
  };

  return (
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox"><Search size={16} /><input placeholder="搜索地址" value={searchKeyword} onChange={(event) => setSearchKeyword(event.target.value)} /></div>
          <FilterMultiSelect label="链" options={project.chains} values={chainFilter} onChange={setChainFilter} />
          <FilterMultiSelect label="项目内标签" options={batchProjectTagOptions} values={projectTagFilter} onChange={setProjectTagFilter} />
          <select className="filter-select" value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}><option>全部地址分组</option><option>核心地址组</option><option>观察地址组</option></select>
          <select className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>全部监控状态</option><option>监控中</option><option>已暂停</option><option>异常</option><option>已归档</option><option>已移除</option></select>
        </div>
        <div className="toolbar-section toolbar-right">
          <button
            disabled={!canBatchTag}
            title={!canBatchTag ? "项目已归档，不能修改项目标签" : ""}
            onClick={() => canBatchTag && onBatchProjectTag({ projectItem: project, visibleRows: filteredRows, selectedAddresses })}
          >
            <Tags size={16} /> 批量打项目标签
          </button>
          <button onClick={() => onGenericAction("导出地址清单", "导出当前项目范围内的地址清单。", [detail("项目", project.name)])}><Download size={16} /> 导出地址清单</button>
        </div>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={WalletCards} title="项目地址列表" action={<span>当前项目范围：{project.name} · 已勾选 {selectedAddresses.length} 个地址</span>} />
        <Table
          className="project-address-table"
          columns={[
            <label className="table-check-all" key="check-all">
              <input type="checkbox" checked={selectedInView} onChange={toggleSelectAll} />
            </label>,
            "链", "地址", "地址类型", "全局标签", "项目内标签", "地址分组", "监控状态", "地址来源", "当前余额", "当前估值", "累计流入", "累计流出", "总交易笔数", "最后交易时间", "跨项目命中", "添加人", "添加时间", "操作"
          ]}
          rows={filteredRows.map((item) => [
            <label className="table-check-row">
              <input type="checkbox" checked={selectedAddresses.includes(item.address)} onChange={() => toggleAddressSelection(item.address)} />
            </label>,
            <span className="chain">{item.chain}</span>,
            <div className="address-cell">
              <button className="hash-link hash-link-compact" title={item.address} onClick={() => openAddress(item)}>{item.address}</button>
            </div>,
            item.addressType,
            <div className="tag-row tag-row-compact">{item.globalTags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>,
            <div className="tag-row tag-row-compact">{item.projectLabels.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
            item.groupName,
            <StatusBadge value={item.status} />,
            item.source,
            money(item.balance),
            money(item.balance),
            money(item.totalIn),
            money(item.totalOut),
            item.txCount.toLocaleString(),
            item.lastTx,
            `${item.crossProjectCount} 个项目`,
            item.addedBy,
            item.addedAt,
            <ProjectAddressRowActions item={item} openAddress={openAddress} onAction={onAction} />
          ])}
        />
      </section>
    </div>
  );
}

function AddressTable({ rows, selectedAddresses, selectedInView, onToggleAll, onToggle, openAddress, onAction, showAction }) {
  const openProjectBindings = (item) => showAction({
    kind: "detail",
    title: "地址项目归属",
    hideKindTag: true,
    width: 920,
    summary: [
      detail("地址", item.address),
      detail("链", item.chain),
      detail("地址全局监控状态", statusText[item.status]),
      detail("所属项目数", `${item.projects.length} 个`)
    ],
    table: {
      columns: ["项目名称", "项目状态", "项目内监控状态", "项目内标签", "加入时间"],
      rows: getAddressProjectRows(item).map((row) => [
        row.projectName,
        getProjectStatusLabelByName(row.projectName),
        row.projectMonitorStatus === "monitoring" ? "启用" : "暂停",
        <div className="tag-row tag-row-compact">{row.tags.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
        row.addedAt
      ])
    },
    confirmText: "关闭"
  });
  const addressActions = (item) => {
    const projectRows = getAddressProjectRows(item);
    const allProjectsPaused = projectRows.length > 0 && projectRows.every((row) => row.projectStatus === "paused");
    if (item.status === "abnormal") return ["详情", "重试", "暂停", "移除地址"];
    if (item.status === "paused") {
      return [
        "详情",
        {
          label: "启用",
          disabled: allProjectsPaused,
          title: allProjectsPaused ? "当前地址所属项目均已暂停，需先启用项目后才能启用地址监控" : ""
        },
        "移除地址"
      ];
    }
    return ["详情", "暂停", "移除地址"];
  };

  return (
    <section className="panel">
      <PanelTitle icon={WalletCards} title="地址列表" action={<span>已勾选 {selectedAddresses.length} 个地址</span>} />
        <Table
          className="address-center-table"
          columns={[
            <label className="table-check-all" key="check-all"><input type="checkbox" checked={selectedInView} onChange={onToggleAll} /></label>,
          "地址", "链", "地址类型", "全局标签", "项目内标签", "所属项目", "地址分组", "当前余额", "当前估值", "USDT余额", "USDC余额", "累计流入", "累计流出", "净流入", "交易笔数", "首次交易时间", "最后交易时间", "地址监控状态", "项目内监控状态", "操作"
          ]}
          rows={rows.map((item) => [
            <label className="table-check-row"><input type="checkbox" checked={selectedAddresses.includes(item.address)} onChange={() => onToggle(item.address)} /></label>,
            <div className="address-cell address-cell-copy">
              <button className="hash-link hash-link-compact" title={item.address} onClick={() => openAddress(item)}>{item.address}</button>
              <button className="copy-mini" title="复制地址"><Copy size={12} /></button>
            </div>,
            <span className="chain">{item.chain}</span>,
            getAddressType(item),
            <div className="tag-row tag-row-compact">{item.globalTags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>,
            <div className="tag-row tag-row-compact">{getProjectScopedTags(item, item.projects[0]).map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
            <button className="link" onClick={() => openProjectBindings(item)}>{item.projects.length > 1 ? `${item.projects.length} 个项目` : item.projects[0]}</button>,
            getAddressProjectRows(item)[0]?.groupName || "核心地址组",
            money(item.balance),
            money(item.balance),
            money(item.usdt),
            money(item.usdc),
            money(item.totalIn),
            money(item.totalOut),
            money(item.totalIn - item.totalOut),
            item.txCount.toLocaleString(),
            item.firstTx,
            item.lastTx,
            <StatusBadge value={item.status} />,
            <button className="link" onClick={() => openProjectBindings(item)}>{getProjectStatusSummary(item)}</button>,
            <RowActions
              actions={addressActions(item)}
              onAction={(action) => onAction(action, item)}
              className="row-actions-compact"
            />
          ])}
      />
    </section>
  );
}

function AddressImportResult({ showAction, pushToast, openImportTaskHistory }) {
  const latestTask = addressImportTasks[0];
  const openTaskFailures = () => showAction({
    kind: "detail",
    title: `失败原因 · ${latestTask.id}`,
    hideKindTag: true,
    width: 820,
    table: {
      columns: ["失败地址", "失败原因", "原始行号", "建议处理"],
      rows: latestTask.failureRows
    },
    confirmText: "关闭"
  });

  const openTaskDetails = () => showAction({
    kind: "detail",
    title: `导入明细 · ${latestTask.id}`,
    hideKindTag: true,
    width: 1080,
    table: {
      columns: ["链", "地址", "归属项目", "地址分组", "项目内标签", "监听状态", "补扫状态", "导入时间"],
      rows: latestTask.detailRows
    },
    confirmText: "关闭"
  });

  return (
    <section className="import-strip">
      <BadgeCheck size={18} />
      <div>
        <strong>最近导入批次 {latestTask.id}：{statusText[latestTask.status]}</strong>
        <span>目标项目：{latestTask.project} · 地址分组：{latestTask.group} · 提交 {latestTask.submitted} 个，成功 {latestTask.success} 个，失败 {latestTask.failed} 个，触发补扫：{latestTask.backfillEnabled}，监听订阅：{latestTask.watchEnabled} · 发起时间：{latestTask.createdAt}</span>
      </div>
      <StatusBadge value={latestTask.status} />
      {latestTask.failed > 0 ? <button className="link" onClick={openTaskFailures}>查看失败原因</button> : null}
      <button className="link" onClick={openTaskDetails}>查看导入明细</button>
      {latestTask.failed > 0 ? <button className="link" onClick={() => pushToast(`已开始下载 ${latestTask.id} 的失败清单`)}>下载失败清单</button> : null}
      <button className="link" onClick={openImportTaskHistory}>查看全部</button>
    </section>
  );
}

function AddressDetail({ address, exportTasks, setDrawerTx, onGenericAction, showAction, pushToast, onBack }) {
  const [tab, setTab] = useState("overview");
  const [addressNote, setAddressNote] = useState(address.note || "");
  const [addressPathRecords, setAddressPathRecords] = useState([]);
  const [activePathId, setActivePathId] = useState("");
  const [selectedPathElement, setSelectedPathElement] = useState(null);
  const [loadingPathNodeId, setLoadingPathNodeId] = useState("");
  const relatedTransactions = useMemo(() => transactions.filter((tx) => addressMatchesTransaction(address.address, tx)), [address.address]);
  const tabs = [
    ["overview", "地址概览"],
    ["tx", "交易明细"],
    ["stats", "地址统计"],
    ["counterparties", "上下游与对手方"],
    ["flow", "资金流路径"],
    ["projects", "所属项目与标签"],
    ["snapshots", "余额快照"],
    ["exports", "导出任务"]
  ];
  const projectRows = getAddressProjectRows(address);
  const addressTagChangeRows = [
    ["2026-07-05 17:20", "林研判", "新增标签", "疑似归集地址", "案件标签", "标签绑定", "-", "绑定到当前地址", "补充归集候选地址"],
    ["2026-07-05 18:40", "周分析", "调整可信度", "疑似归集地址", "案件标签", "可信度", "待复核", "中", "补充共同对手方证据后上调"],
    ["2026-07-06 09:15", "周分析", "调整证据说明", "疑似归集地址", "案件标签", "证据说明", "多地址集中流入", "多地址集中流入且存在共同出金对手方", "补录最新交易链路"],
    ["2026-07-06 10:05", "系统管理员", "移除标签", "历史观察标签", "人工标签", "标签绑定", "已绑定", "已移除", "迁移旧标签口径"]
  ];
  useEffect(() => setAddressNote(address.note || ""), [address.address, address.note]);

  const openNoteEditor = () => showAction({
    kind: "form",
    title: "编辑备注",
    hideKindTag: true,
    width: 680,
    summary: [detail("地址", address.address), detail("链", address.chain)],
    fields: [field("备注", addressNote, "textarea", [], { placeholder: "请输入当前地址备注，最多 500 字" })],
    canConfirm: (values) => {
      const text = values["备注"] || "";
      return text.length <= 500 ? { enabled: true } : { enabled: false, reason: "备注最多 500 字" };
    },
    confirmText: "保存",
    onConfirm: (values) => {
      setAddressNote(values["备注"] || "");
      pushToast("地址备注已保存");
    }
  });

  const counterpartyItems = [
    { address: "TDUk...82xA", chain: address.chain, relation: "下游", txCount: 18, inAmount: 0, outAmount: 128000, first: "2026-06-21 10:12", last: "2026-06-29 15:42", tags: ["高频中转", "疑似分发"], token: "USDT", projectCount: 2, risk: "高" },
    { address: "0xBina...Hot", chain: "BSC", relation: "下游", txCount: 11, inAmount: 0, outAmount: 87500, first: "2026-06-22 09:30", last: "2026-06-29 13:09", tags: ["Exchange", "出金通道"], token: "USDT", projectCount: 3, risk: "中" },
    { address: "0x40E2...29ad", chain: address.chain, relation: "双向", txCount: 30, inAmount: 198400, outAmount: 170000, first: "2026-06-24 11:42", last: "2026-06-28 22:11", tags: ["Bridge", "跨链中转"], token: "USDT", projectCount: 1, risk: "中" },
    { address: "0x8a6f...5D71", chain: "BSC", relation: "下游", txCount: 6, inAmount: 0, outAmount: 187000, first: "2026-06-27 12:08", last: "2026-06-28 18:32", tags: ["Bridge", "Contract"], token: "USDT", projectCount: 2, risk: "高" },
    { address: "TPa8...44c2", chain: "TRON", relation: "上游", txCount: 12, inAmount: 90500, outAmount: 12000, first: "2026-06-20 08:16", last: "2026-06-29 09:24", tags: ["新地址", "高频来源"], token: "USDT", projectCount: 1, risk: "高" }
  ];
  const shortAddress = (value) => value?.length > 18 ? `${value.slice(0, 6)}...${value.slice(-4)}` : value;
  const pathStatusBadge = (status) => {
    const statusClass = status === "已生成" ? "status-success" : status === "生成失败" ? "status-failed" : status === "生成中" ? "status-generating" : "status-pending";
    return <span className={`badge ${statusClass}`}>{status}</span>;
  };
  const getCounterpartyNodeType = (item) => item.tags.includes("Exchange") ? "exchange" : item.tags.includes("Bridge") ? "bridge" : "external";
  const getEdgeEndpointLabel = (graph, id) => graph?.nodes?.find((node) => node.id === id)?.label || id;
  const getPathAmount = (record) => record.amount || (record.relation === "双向"
    ? (record.seedInAmount || 0) + (record.seedOutAmount || 0)
    : Math.max(record.seedInAmount || 0, record.seedOutAmount || 0));
  const createGraphForPath = (record) => {
    const pathAmount = getPathAmount(record);
    const currentAddressNode = {
      id: "current",
      label: shortAddress(address.address),
      fullAddress: address.address,
      subtitle: "当前地址",
      chain: address.chain,
      role: "当前地址",
      type: "current",
      addressType: "普通地址",
      amount: pathAmount,
      pathAmount,
      inAmount: record.relation === "上游" ? pathAmount : record.relation === "双向" ? Math.round(pathAmount * 0.46) : 0,
      outAmount: record.relation === "下游" ? pathAmount : record.relation === "双向" ? Math.round(pathAmount * 0.54) : 0,
      txCount: record.txCount,
      first: record.firstTx,
      last: record.lastTx,
      risk: address.risk === "high" ? "高" : address.risk === "medium" ? "中" : "低",
      tags: ["当前地址", "项目监控地址"]
    };

    const cpNodeType = record.tags?.includes("Exchange") ? "exchange" : record.tags?.includes("Bridge") ? "bridge" : "external";
    const cpNode = {
      id: "cp",
      label: shortAddress(record.counterpartyAddress),
      fullAddress: record.counterpartyAddress,
      subtitle: "对手方",
      chain: record.counterpartyChain || address.chain,
      role: "对手方",
      type: cpNodeType,
      addressType: cpNodeType === "exchange" ? "交易所地址" : cpNodeType === "bridge" ? "合约地址" : "普通地址",
      amount: pathAmount,
      pathAmount,
      inAmount: record.relation === "下游" ? pathAmount : record.relation === "双向" ? Math.round(pathAmount * 0.54) : 0,
      outAmount: record.relation === "上游" ? pathAmount : record.relation === "双向" ? Math.round(pathAmount * 0.46) : 0,
      txCount: record.txCount,
      first: record.firstTx,
      last: record.lastTx,
      risk: record.tags?.includes("Exchange") ? "中" : "高",
      tags: record.tags || []
    };

    const nodes = [];
    const edges = [];
    const sequence = [];
    const isGenerated = record.status === "已生成";
    const makeEdge = (config) => ({
      ratio: config.ratio || "-",
      tags: config.tags || [],
      dashed: Boolean(config.dashed),
      isSeed: Boolean(config.isSeed),
      type: config.isSeed ? "种子聚合边" : "延展边",
      ...config
    });

    if (record.relation === "下游") {
      nodes.push(currentAddressNode);
      nodes.push(cpNode);
      sequence.push("current", "cp");
      edges.push(makeEdge({
        id: "edge-seed",
        from: "current",
        to: "cp",
        chain: address.chain,
        label: `${record.txCount} 笔 / ${money(pathAmount)} / ${record.token}`,
        amount: pathAmount,
        count: record.txCount,
        token: record.token,
        ratio: "100%",
        first: record.firstTx,
        last: record.lastTx,
        direction: "下游",
        counterpart: record.counterpartyAddress,
        isSeed: true
      }));

      if (isGenerated) {
        if (record.tags?.includes("Exchange")) {
          nodes.push({
            id: "terminal-exchange",
            label: record.counterpartyAddress,
            fullAddress: record.counterpartyAddress,
            subtitle: "Exchange",
            chain: record.counterpartyChain || address.chain,
            role: "终点",
            type: "exchange",
            addressType: "交易所地址",
            amount: Math.round(pathAmount * 0.78),
            pathAmount: Math.round(pathAmount * 0.78),
            inAmount: Math.round(pathAmount * 0.78),
            outAmount: 0,
            txCount: Math.max(3, Math.round(record.txCount * 0.36)),
            first: record.firstTx,
            last: record.lastTx,
            risk: "中",
            tags: ["Exchange", "出金口"]
          });
          sequence.push("terminal-exchange");
          edges.push(makeEdge({
            id: "edge-hop1",
            from: "cp",
            to: "terminal-exchange",
            chain: record.counterpartyChain || address.chain,
            label: `${Math.max(3, Math.round(record.txCount * 0.36))} 笔 / ${money(Math.round(pathAmount * 0.78))} / ${record.token}`,
            amount: Math.round(pathAmount * 0.78),
            count: Math.max(3, Math.round(record.txCount * 0.36)),
            token: record.token,
            ratio: "78%",
            first: record.firstTx,
            last: record.lastTx,
            direction: "出金",
            counterpart: record.counterpartyAddress,
            tags: ["Exchange"]
          }));
        } else {
          const hopNodeId = "hop-downstream";
          nodes.push({
            id: hopNodeId,
            label: "0xDst2...91ce",
            fullAddress: "0xDst2901ce9d4bE40a8f17c91ce",
            subtitle: "2跳下游",
            chain: record.counterpartyChain || address.chain,
            role: "下游",
            type: "external",
            addressType: "普通地址",
            amount: Math.round(pathAmount * 0.72),
            pathAmount: Math.round(pathAmount * 0.72),
            inAmount: Math.round(pathAmount * 0.72),
            outAmount: Math.round(pathAmount * 0.55),
            txCount: 9,
            first: "2026-06-26 09:18",
            last: "2026-06-30 08:42",
            risk: "中",
            tags: ["中转地址"]
          });
          nodes.push({
            id: "terminal-exchange",
            label: "0xBina...Hot",
            fullAddress: "0xBinanceHotWalletD38c7E1",
            subtitle: "Exchange",
            chain: "BSC",
            role: "终点",
            type: "exchange",
            addressType: "交易所地址",
            amount: Math.round(pathAmount * 0.55),
            pathAmount: Math.round(pathAmount * 0.55),
            inAmount: Math.round(pathAmount * 0.55),
            outAmount: 0,
            txCount: 6,
            first: "2026-06-28 10:03",
            last: "2026-06-30 09:15",
            risk: "中",
            tags: ["Exchange", "出金口"]
          });
          sequence.push(hopNodeId, "terminal-exchange");
          edges.push(makeEdge({
            id: "edge-hop1",
            from: "cp",
            to: hopNodeId,
            chain: record.counterpartyChain || address.chain,
            label: `9 笔 / ${money(Math.round(pathAmount * 0.72))} / ${record.token}`,
            amount: Math.round(pathAmount * 0.72),
            count: 9,
            token: record.token,
            ratio: "72%",
            first: "2026-06-26 09:18",
            last: "2026-06-30 08:42",
            direction: "出金",
            counterpart: "0xDst2...91ce"
          }));
          edges.push(makeEdge({
            id: "edge-hop2",
            from: hopNodeId,
            to: "terminal-exchange",
            chain: "BSC",
            label: `6 笔 / ${money(Math.round(pathAmount * 0.55))} / ${record.token}`,
            amount: Math.round(pathAmount * 0.55),
            count: 6,
            token: record.token,
            ratio: "55%",
            first: "2026-06-28 10:03",
            last: "2026-06-30 09:15",
            direction: "出金",
            counterpart: "0xBina...Hot",
            tags: ["Exchange"]
          }));
        }
      }
    } else if (record.relation === "上游") {
      if (isGenerated) {
        const sourceNodeId = "upstream-src";
        nodes.push({
          id: sourceNodeId,
          label: "0xSrc9...2e71",
          fullAddress: "0xSource92e71a81d5f2c9412e71",
          subtitle: "2跳上游",
          chain: "TRON",
          role: "上游",
          type: "external",
          addressType: "普通地址",
          amount: Math.round(pathAmount * 1.18),
          pathAmount: Math.round(pathAmount * 1.18),
          inAmount: 0,
          outAmount: Math.round(pathAmount * 1.18),
          txCount: 7,
          first: "2026-06-18 06:30",
          last: "2026-06-28 22:15",
          risk: "高",
          tags: ["高频来源"]
        });
        sequence.push(sourceNodeId);
        edges.push(makeEdge({
          id: "edge-hop1",
          from: sourceNodeId,
          to: "cp",
          chain: record.counterpartyChain || address.chain,
          label: `7 笔 / ${money(Math.round(pathAmount * 1.18))} / ${record.token}`,
          amount: Math.round(pathAmount * 1.18),
          count: 7,
          token: record.token,
          ratio: "118%",
          first: "2026-06-18 06:30",
          last: "2026-06-28 22:15",
          direction: "流入",
          counterpart: record.counterpartyAddress
        }));
      }
      nodes.push(cpNode);
      nodes.push(currentAddressNode);
      sequence.push("cp", "current");

      edges.push(makeEdge({
        id: "edge-seed",
        from: "cp",
        to: "current",
        chain: address.chain,
        label: `${record.txCount} 笔 / ${money(pathAmount)} / ${record.token}`,
        amount: pathAmount,
        count: record.txCount,
        token: record.token,
        ratio: "100%",
        first: record.firstTx,
        last: record.lastTx,
        direction: "上游",
        counterpart: record.counterpartyAddress,
        isSeed: true
      }));
    } else {
      nodes.push(currentAddressNode);
      nodes.push(cpNode);
      sequence.push("current", "cp");

      edges.push(makeEdge({
        id: "edge-seed-out",
        from: "current",
        to: "cp",
        chain: address.chain,
        label: `${Math.round(record.txCount * 0.54)} 笔 / ${money(Math.round(pathAmount * 0.54))} / ${record.token}`,
        amount: Math.round(pathAmount * 0.54),
        count: Math.round(record.txCount * 0.54),
        token: record.token,
        ratio: "54%",
        first: record.firstTx,
        last: record.lastTx,
        direction: "出金",
        counterpart: record.counterpartyAddress,
        isSeed: true
      }));

      edges.push(makeEdge({
        id: "edge-seed-in",
        from: "cp",
        to: "current",
        chain: address.chain,
        label: `${Math.round(record.txCount * 0.46)} 笔 / ${money(Math.round(pathAmount * 0.46))} / ${record.token}`,
        amount: Math.round(pathAmount * 0.46),
        count: Math.round(record.txCount * 0.46),
        token: record.token,
        ratio: "46%",
        first: record.firstTx,
        last: record.lastTx,
        direction: "入金",
        counterpart: record.counterpartyAddress,
        isSeed: true
      }));

      if (isGenerated) {
        if (record.tags?.includes("Bridge")) {
          const bridgeId = "bridge-contract";
          nodes.push({
            id: bridgeId,
            label: "0xBridge...9fA2",
            fullAddress: "0xBridgeContract9fA26d0E4e3B0dA9fA2",
            subtitle: "Bridge",
            chain: "Ethereum",
            role: "中转",
            type: "bridge",
            addressType: "合约地址",
            amount: Math.round(pathAmount * 0.57),
            pathAmount: Math.round(pathAmount * 0.57),
            inAmount: Math.round(pathAmount * 0.57),
            outAmount: Math.round(pathAmount * 0.41),
            txCount: 10,
            first: "2026-06-25 08:20",
            last: "2026-06-30 10:18",
            risk: "中",
            tags: ["Bridge", "跨链中转"]
          });
          nodes.push({
            id: "terminal-exchange",
            label: "0xOKX...Hot",
            fullAddress: "0xOKXHotWalletD38c7E11202AA91",
            subtitle: "Exchange",
            chain: "BSC",
            role: "终点",
            type: "exchange",
            addressType: "交易所地址",
            amount: Math.round(pathAmount * 0.41),
            pathAmount: Math.round(pathAmount * 0.41),
            inAmount: Math.round(pathAmount * 0.41),
            outAmount: 0,
            txCount: 8,
            first: "2026-06-26 11:02",
            last: "2026-06-30 11:05",
            risk: "中",
            tags: ["Exchange", "跨链出金口"]
          });
          sequence.push(bridgeId, "terminal-exchange");
          edges.push(makeEdge({
            id: "edge-hop1",
            from: "cp",
            to: bridgeId,
            chain: "Ethereum",
            label: `10 笔 / ${money(Math.round(pathAmount * 0.57))} / ${record.token}`,
            amount: Math.round(pathAmount * 0.57),
            count: 10,
            token: record.token,
            ratio: "57%",
            first: "2026-06-25 08:20",
            last: "2026-06-30 10:18",
            direction: "跨链",
            counterpart: "Bridge",
            tags: ["Bridge", "跨链中转"],
            dashed: true
          }));
          edges.push(makeEdge({
            id: "edge-hop2",
            from: bridgeId,
            to: "terminal-exchange",
            chain: "BSC",
            label: `8 笔 / ${money(Math.round(pathAmount * 0.41))} / ${record.token}`,
            amount: Math.round(pathAmount * 0.41),
            count: 8,
            token: record.token,
            ratio: "41%",
            first: "2026-06-26 11:02",
            last: "2026-06-30 11:05",
            direction: "出金",
            counterpart: "0xOKX...Hot",
            tags: ["Exchange"]
          }));
        }
      }
    }

    const graph = { nodes, edges, sequence, transactions: [] };
    const pathTxList = [];
    edges.forEach((edge) => {
      const count = Math.max(1, edge.count || 1);
      const baseAmount = Math.floor((edge.amount || 0) / count);
      const remainder = (edge.amount || 0) - baseAmount * count;
      for (let i = 0; i < count; i++) {
        const sourceTx = transactions[(pathTxList.length + parseInt(record.id.split("-")[1] || "0", 10)) % transactions.length];
        const edgeLabel = `${getEdgeEndpointLabel(graph, edge.from)} → ${getEdgeEndpointLabel(graph, edge.to)}`;
        pathTxList.push({
          ...sourceTx,
          hash: `0x${record.id.replace("PATH-", "").toLowerCase()}${edge.id.replace(/[^a-z0-9]/gi, "").slice(-6)}${String(i + 1).padStart(2, "0")}`,
          time: i === count - 1 ? (edge.last || sourceTx.time) : (edge.first || sourceTx.time),
          from: getEdgeEndpointLabel(graph, edge.from),
          to: getEdgeEndpointLabel(graph, edge.to),
          chain: edge.chain,
          token: edge.token,
          amount: baseAmount + (i === 0 ? remainder : 0),
          relation: edgeLabel,
          pathId: record.id,
          edgeId: edge.id,
          edgeLabel,
          nodeIds: [edge.from, edge.to],
          type: edge.isSeed ? "种子交易" : "延展交易",
          txStatus: "success"
        });
      }
    });
    graph.transactions = pathTxList;
    return graph;
  };
  const createPathRecord = (item, values = {}) => {
    const id = values.id || `PATH-${String(addressPathRecords.length + 1).padStart(4, "0")}`;
    const seedAmount = values.amount ?? (item.relation === "双向" ? item.inAmount + item.outAmount : Math.max(item.inAmount, item.outAmount));
    return {
      id,
      name: values["路径名称"] || (item.relation === "上游" ? "当前地址上游来源路径" : item.relation === "下游" ? "当前地址下游出金路径" : "当前地址双向跨链路径"),
      currentAddress: address.address,
      counterpartyAddress: item.address,
      counterpartyChain: item.chain || address.chain,
      relation: item.relation,
      txCount: item.txCount,
      amount: seedAmount,
      seedInAmount: item.inAmount || 0,
      seedOutAmount: item.outAmount || 0,
      token: item.token,
      firstTx: item.first,
      lastTx: item.last,
      tags: item.tags || [],
      projectCount: item.projectCount || 0,
      status: values.status || "待生成",
      generatedCount: values.generatedCount || 0,
      terminateReason: values.terminateReason || "待生成路径",
      createdAt: values.createdAt || "2026-06-30 14:26",
      generatedAt: values.generatedAt || "-",
      remark: values["备注"] || "",
      graph: values.graph || null
    };
  };
  useEffect(() => {
    const seeds = [
      createPathRecord({ address: "TDUk...82xA", chain: address.chain, relation: "下游", txCount: 18, inAmount: 0, outAmount: 128000, first: "2026-06-21 10:12", last: "2026-06-29 15:42", tags: ["高频中转", "疑似分发"], token: "USDT", projectCount: 2 }, { id: "PATH-0001", "路径名称": "当前地址下游出金路径", status: "已生成", generatedAt: "2026-06-30 09:15", createdAt: "2026-06-30 09:12" }),
      createPathRecord({ address: "TPa8...44c2", chain: address.chain, relation: "上游", txCount: 12, inAmount: 90500, outAmount: 12000, first: "2026-06-20 08:16", last: "2026-06-29 09:24", tags: ["新地址", "高频来源"], token: "USDT", projectCount: 1 }, { id: "PATH-0002", "路径名称": "当前地址上游来源路径", status: "已生成", generatedAt: "2026-06-30 10:28", createdAt: "2026-06-30 10:20" }),
      createPathRecord({ address: "0x40E2...29ad", chain: address.chain, relation: "双向", txCount: 30, inAmount: 198400, outAmount: 170000, first: "2026-06-24 11:42", last: "2026-06-28 22:11", tags: ["Bridge", "跨链中转"], token: "USDT", projectCount: 1 }, { id: "PATH-0003", "路径名称": "当前地址双向跨链路径", status: "已生成", generatedAt: "2026-06-30 11:05", createdAt: "2026-06-30 11:02", terminateReason: "命中交易所" })
    ].map((item) => item.status === "已生成" ? { ...item, graph: createGraphForPath(item) } : item);
    setAddressPathRecords(seeds);
    setActivePathId("PATH-0001");
    setSelectedPathElement(null);
  }, [address.address]);
  const addCounterpartyToPath = (item) => {
    const isDuplicate = addressPathRecords.some(
      (record) =>
        record.currentAddress === address.address &&
        record.counterpartyAddress === item.address &&
        record.relation === item.relation &&
        record.token === item.token
    );
    if (isDuplicate) {
      pushToast("该对手方关系已加入资金流路径");
      return;
    }
    const id = `PATH-${String(addressPathRecords.length + 1).padStart(4, "0")}`;
    const directionName = item.relation === "上游" ? "上游来源路径" : item.relation === "下游" ? "下游出金路径" : "双向资金路径";
    const name = `当前地址${directionName}`;
    const newRecord = createPathRecord(item, { id, "路径名称": name, status: "待生成", createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16) });
    setAddressPathRecords((records) => [newRecord, ...records]);
    setActivePathId(id);
    setTab("flow");
    pushToast("已加入资金流路径");
  };
  const removePathRecord = (record) => showAction({
    kind: "confirm",
    title: "移除路径数据",
    hideKindTag: true,
    width: 620,
    message: record.status === "已生成" ? "该路径已生成拓扑，移除后将不再展示路径图和关联交易视图。" : "该路径尚未生成，移除后不会影响原始交易数据。",
    summary: [detail("路径名称", record.name), detail("状态", record.status)],
    confirmText: "确认移除",
    onConfirm: () => {
      setAddressPathRecords((records) => records.filter((item) => item.id !== record.id));
      if (activePathId === record.id) setActivePathId("");
      pushToast("路径数据已移除");
    }
  });
  const generateSavedPath = (record) => showAction({
    kind: "form",
    title: "生成资金流路径",
    hideKindTag: true,
    width: 760,
    summary: [
      detail("当前地址", record.currentAddress),
      detail("对手方地址", record.counterpartyAddress),
      detail("上下游关系", record.relation),
      detail("种子交易笔数", `${record.txCount} 笔`),
      detail("种子交易金额", money(record.amount)),
      detail("主要币种", record.token)
    ],
    fields: [
      field("最大跳数", "3跳", "radio", ["1跳", "2跳", "3跳"]),
      field("时间范围", `${record.firstTx} 至 ${record.lastTx}`),
      field("最小交易金额", "10000", "number"),
      field("每层扩展数量", "20", "number"),
      field("终止条件", ["命中交易所", "无下游交易", "达到最大跳数"], "multiselect", ["命中交易所", "无下游交易", "达到最大跳数", "金额低于阈值"]),
      field("生成范围说明", "本次路径以当前地址与该对手方之间的聚合交易为种子交易生成。系统只基于这批种子交易继续追查后续路径，不会扫描当前地址的全部交易。")
    ],
    confirmText: "生成路径",
    onConfirm: (values) => {
      setAddressPathRecords((records) => records.map((item) => item.id === record.id ? { ...item, status: "生成中", generatedAt: "-" } : item));
      setActivePathId(record.id);
      setTab("flow");
      pushToast("资金流路径生成中");
      window.setTimeout(() => {
        setAddressPathRecords((records) => records.map((item) => item.id === record.id ? {
          ...item,
          status: "已生成",
          maxHop: values["最大跳数"],
          generatedCount: 3,
          terminateReason: item.tags?.includes("Exchange") ? "命中交易所" : "达到最大跳数",
          generatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          graph: createGraphForPath({ ...item, status: "已生成" })
        } : item));
        setSelectedPathElement(null);
        pushToast("资金流路径已生成");
      }, 500);
    }
  });
  const getTransactionsByElement = (graph, element) => {
    if (!graph) return [];
    if (!element) return graph.transactions || [];
    if (element.from) return (graph.transactions || []).filter((tx) => tx.edgeId === element.id);
    return (graph.transactions || []).filter((tx) => tx.nodeIds?.includes(element.id));
  };
  const openPathTransactions = (item, scopeElement = null) => {
    const graph = item.graph || createGraphForPath(item);
    const scopedTransactions = getTransactionsByElement(graph, scopeElement);
    return showAction({
      kind: "detail",
      title: `路径关联交易 · ${item.id}`,
      hideKindTag: true,
      width: 980,
      table: {
        columns: ["交易哈希", "时间", "交易类型", "路径关系", "from", "to", "链", "币种", "数量", "所属边", "状态", "操作"],
        rows: scopedTransactions.map((tx) => [
          tx.hash,
          tx.time,
          tx.type,
          tx.relation || (tx.direction === "转入" ? "流入当前地址" : "从当前地址流出"),
          tx.from,
          tx.to,
          tx.chain,
          tx.token,
          money(tx.amount),
          tx.edgeLabel || tx.relation,
          statusText[tx.txStatus],
          <RowActions className="row-actions-compact" actions={["复制哈希", "跳转浏览器"]} onAction={(action) => pushToast(action === "复制哈希" ? "交易哈希已复制" : "已模拟跳转区块浏览器")} />
        ])
      },
      confirmText: "关闭"
    });
  };
  const openPathFailure = (record) => showAction({
    kind: "detail",
    title: "生成失败原因",
    hideKindTag: true,
    width: 680,
    summary: [detail("路径名称", record.name), detail("失败原因", "部分对手方缺少可用交易边，无法生成完整拓扑。")],
    confirmText: "关闭"
  });
  const openHitProjectModal = (item) => showAction({
    kind: "detail",
    title: "命中项目明细",
    hideKindTag: true,
    width: 980,
    summary: [
      detail("当前地址", address.address),
      detail("对手方地址", item.address),
      detail("上下游关系", item.relation),
      detail("命中项目数", `${item.projectCount} 个`)
    ],
    table: {
      columns: ["项目名称", "项目状态", "项目内标签", "命中交易笔数", "首次命中时间", "最近命中时间"],
      rows: projectRows.slice(0, item.projectCount).map((row, index) => [
        row.projectName,
        getProjectStatusLabelByName(row.projectName),
        row.tags.join(" / ") || "-",
        `${Math.max(2, item.txCount - index * 4)} 笔`,
        index === 0 ? "2026-06-21 10:12" : "2026-06-24 12:02",
        item.last
      ])
    },
    confirmText: "关闭"
  });
  const openCounterpartyTransactions = (item) => showAction({
    kind: "detail",
    title: `查看交易 · ${item.address}`,
    hideKindTag: true,
    width: 980,
    summary: [detail("当前地址", address.address), detail("对手方地址", item.address), detail("上下游关系", item.relation)],
    table: {
      columns: ["交易哈希", "时间", "交易类型", "方向", "from", "to", "币种", "数量", "状态", "操作"],
      rows: Array.from({ length: Math.min(item.txCount, 6) }).map((_, index) => {
        const tx = transactions[index % transactions.length];
        return [
          tx.hash,
          tx.time,
          "种子交易",
          item.relation === "上游" ? "流入" : item.relation === "下游" ? "流出" : tx.direction,
          tx.from,
          tx.to,
          tx.token,
          money(tx.amount),
          statusText[tx.txStatus],
          <RowActions
            className="row-actions-compact"
            actions={["复制哈希", "跳转浏览器"]}
            onAction={(action) => pushToast(action === "复制哈希" ? "交易哈希已复制" : "已模拟跳转区块浏览器")}
          />
        ];
      })
    },
    confirmText: "关闭"
  });
  const openCounterpartyTagForm = (item) => showAction({
    kind: "form",
    hideKindTag: true,
    title: "给对手方打标签",
    width: 760,
    summaryTitle: "当前项目",
    summary: [detail("地址", item.address), detail("适用范围", "当前项目内地址标签")],
    fields: [
      field("标签类型", "人工标签", "radio", ["人工标签", "案件标签"]),
      field("标签名称", [], "creatable-multiselect", (values) => {
        const tagMap = {
          "人工标签": ["重点监控地址", "待复核地址", "观察地址", "疑似跨链中转"],
          "案件标签": ["疑似归集地址", "疑似分发地址", "疑似交易所充值地址", "资金出口地址"]
        };
        return tagMap[values["标签类型"]] || [];
      }, { placeholder: "搜索或新增项目内地址标签" }),
      field("可信度", "待复核", "select", ["高", "中", "低", "待复核"]),
      field("操作原因", "", "textarea", [], { placeholder: "请输入本次打标原因" })
    ],
    canConfirm: (values) => values["标签名称"]?.length && values["操作原因"]?.trim(),
    confirmText: "确认打标",
    onConfirm: () => pushToast("对手方标签已添加")
  });
  const openPathExport = (item) => showAction({
    kind: "form",
    title: "创建路径导出任务",
    hideKindTag: true,
    width: 720,
    summary: [
      detail("当前地址", address.address),
      detail("路径ID", item.id)
    ],
    fields: [
      field("导出对象", selectedPathElement?.isSeed ? "种子交易" : selectedPathElement?.from ? "当前边" : selectedPathElement ? "当前节点" : "当前路径", "radio", ["当前路径", "种子交易", "当前节点", "当前边"]),
      field("导出内容", ["路径节点", "关联交易"], "multiselect", ["路径节点", "关联交易", "标签", "终止原因"]),
      field("文件格式", "Excel", "radio", ["Excel"]),
      field("备注", "", "textarea", [], { placeholder: "选填" })
    ],
    canConfirm: (values) => values["导出内容"]?.length,
    confirmText: "创建导出任务",
    onConfirm: () => pushToast("路径导出任务已创建")
  });
  const statRows = [
    ["当前余额", money(address.balance)], ["当前估值", money(address.balance)], ["累计转入", money(address.totalIn)], ["累计转出", money(address.totalOut)], ["净流入", money(address.totalIn - address.totalOut)], ["转入笔数", "724"], ["转出笔数", "562"], ["总交易笔数", address.txCount.toLocaleString()], ["最大单笔转入", money(360000)], ["最大转入哈希", "0x98ca...51bb"], ["最大转入时间", "2026-06-28 18:32"], ["最大单笔转出", money(187000)], ["最大转出哈希", "0xb921...7f10"], ["最大转出时间", "2026-06-29 13:09"], ["高频对手方", "TDUk...82xA"], ["最大金额对手方", "0xBina...Hot"], ["统计更新时间", "2026-06-29 15:42"]
  ];
  const activePath = addressPathRecords.find((item) => item.id === activePathId) || addressPathRecords.find((item) => item.status === "已生成") || addressPathRecords[0];
  const activeGraph = activePath ? (activePath.graph || createGraphForPath(activePath)) : null;
  const selectedElement = selectedPathElement;
  const activeTransactions = getTransactionsByElement(activeGraph, selectedElement);
  const graphSequenceIds = activeGraph?.sequence?.length ? activeGraph.sequence : activeGraph?.nodes?.map((node) => node.id) || [];
  const graphSequenceNodes = graphSequenceIds.map((id) => activeGraph?.nodes?.find((node) => node.id === id)).filter(Boolean);
  const graphEdgeGroups = graphSequenceIds.slice(0, -1).map((id, index) => {
    const nextId = graphSequenceIds[index + 1];
    return activeGraph?.edges?.filter((edge) => (
      (edge.from === id && edge.to === nextId) || (edge.from === nextId && edge.to === id)
    )) || [];
  });
  const traceNextHop = (record, node) => {
    if (record.status !== "已生成") {
      pushToast("请先生成路径再追查下一跳");
      return;
    }
    const currentIndex = record.graph?.nodes?.findIndex((item) => item.id === node.id) ?? 0;
    if (currentIndex >= 3 || node.role === "终点") {
      pushToast("已达到最大跳数，无法继续追查");
      return;
    }
    setLoadingPathNodeId(node.id);
    window.setTimeout(() => {
      setAddressPathRecords((records) => records.map((item) => {
        if (item.id !== record.id || !item.graph) return item;
        const nextId = `mock-hop-${Date.now()}`;
        const newNode = {
          id: nextId,
          label: "0xNext...7a9c",
          fullAddress: "0xNextHop7a9cE85D401AF0C2",
          subtitle: "追查新增",
          chain: node.chain || address.chain,
          role: "中转",
          type: "external",
          addressType: "普通地址",
          amount: 26400,
          pathAmount: 26400,
          inAmount: 26400,
          outAmount: 0,
          txCount: 2,
          first: "2026-06-29 16:02",
          last: "2026-06-29 16:18",
          risk: "中",
          tags: ["未审计", "追查新增"]
        };
        const newEdge = {
          id: `mock-edge-${Date.now()}`,
          from: node.id,
          to: nextId,
          chain: node.chain || address.chain,
          label: `21% · ${money(26400)} · 2 笔 · USDT`,
          amount: 26400,
          count: 2,
          token: "USDT",
          ratio: "21%",
          first: "2026-06-29 16:02",
          last: "2026-06-29 16:18",
          direction: "下一跳",
          counterpart: "0xNext...7a9c",
          tags: ["未审计"],
          dashed: false
        };
        const graph = {
          ...item.graph,
          nodes: [...item.graph.nodes, newNode],
          edges: [...item.graph.edges, newEdge],
          sequence: [...(item.graph.sequence || item.graph.nodes.map((graphNode) => graphNode.id)), nextId],
          transactions: [
            ...item.graph.transactions,
            {
              ...transactions[0],
              hash: "0xtrace...7a9c",
              time: "2026-06-29 16:18",
              from: node.label,
              to: newNode.label,
              chain: newEdge.chain,
              token: "USDT",
              amount: 26400,
              relation: `${node.label} → ${newNode.label}`,
              pathId: item.id,
              edgeId: newEdge.id,
              edgeLabel: `${node.label} → ${newNode.label}`,
              nodeIds: [node.id, nextId],
              type: "延展交易",
              txStatus: "success"
            }
          ]
        };
        return { ...item, graph, generatedCount: graph.nodes.length };
      }));
      setLoadingPathNodeId("");
      setSelectedPathElement(null);
      pushToast("已展开下一跳路径");
    }, 500);
  };
  const renderAddressFlowSide = () => {
    if (!activePath) return <aside className="address-flow-side"><h3>路径详情</h3><p className="muted-text">暂无路径数据。</p></aside>;
    if (!activeGraph) {
      return (
        <aside className="address-flow-side">
          <h3>路径任务详情</h3>
          <div className="detail-grid detail-grid-compact">
            <KeyValue label="路径ID" value={activePath.id} />
            <KeyValue label="路径名称" value={activePath.name} />
            <KeyValue label="当前状态" value={pathStatusBadge(activePath.status)} />
            <KeyValue label="当前地址" value={activePath.currentAddress} />
            <KeyValue label="对手方地址" value={activePath.counterpartyAddress} />
            <KeyValue label="上下游关系" value={activePath.relation} />
            <KeyValue label="种子交易笔数" value={`${activePath.txCount} 笔`} />
            <KeyValue label="种子交易金额" value={money(activePath.amount)} />
            <KeyValue label="主要币种" value={activePath.token} />
            <KeyValue label="最近生成时间" value={activePath.generatedAt} />
            {activePath.status === "生成失败" && <KeyValue label="终止原因" value={activePath.terminateReason} />}
          </div>
          <RowActions actions={[activePath.status === "生成失败" ? "重新生成" : "生成路径", "查看交易", "创建导出任务", "移除"]} onAction={(action) => {
            if (action === "生成路径" || action === "重新生成") generateSavedPath(activePath);
            if (action === "查看交易") openPathTransactions(activePath);
            if (action === "创建导出任务") openPathExport(activePath);
            if (action === "移除") removePathRecord(activePath);
          }} />
        </aside>
      );
    }
    if (selectedElement?.from) {
      return (
        <aside className="address-flow-side">
          <button className="link" onClick={() => setSelectedPathElement(null)}>返回路径详情</button>
          <h3>交易聚合详情</h3>
          <div className="detail-grid detail-grid-compact">
            <KeyValue label="from" value={getEdgeEndpointLabel(activeGraph, selectedElement.from)} />
            <KeyValue label="to" value={getEdgeEndpointLabel(activeGraph, selectedElement.to)} />
            <KeyValue label="边类型" value={selectedElement.isSeed ? "种子聚合边" : "延展边"} />
            <KeyValue label="链" value={selectedElement.chain} />
            <KeyValue label="币种" value={selectedElement.token} />
            <KeyValue label="聚合金额" value={money(selectedElement.amount)} />
            <KeyValue label="交易笔数" value={`${selectedElement.count} 笔`} />
            <KeyValue label="占比" value={selectedElement.ratio} />
            <KeyValue label="时间范围" value={`${selectedElement.first} 至 ${selectedElement.last}`} />
            <KeyValue label="标签" value={<div className="tag-row tag-row-compact">{(selectedElement.tags || []).map((tag) => <Tag key={tag} type={tag === "Exchange" || tag === "Bridge" ? "rule" : "project"}>{tag}</Tag>)}</div>} />
            <KeyValue label="所属路径" value={activePath.id} />
          </div>
          <RowActions actions={["查看交易"]} onAction={() => openPathTransactions(activePath, selectedElement)} />
        </aside>
      );
    }
    if (selectedElement) {
      return (
        <aside className="address-flow-side">
          <button className="link" onClick={() => setSelectedPathElement(null)}>返回路径详情</button>
          <h3>节点详情</h3>
          <div className="detail-grid detail-grid-compact">
            <KeyValue label="地址" value={selectedElement.fullAddress || selectedElement.label} />
            <KeyValue label="地址简称" value={selectedElement.label} />
            <KeyValue label="链" value={selectedElement.chain} />
            <KeyValue label="节点角色" value={selectedElement.role} />
            <KeyValue label="地址类型" value={selectedElement.addressType} />
            <KeyValue label="风险等级" value={selectedElement.risk} />
            <KeyValue label="关联金额" value={money(selectedElement.amount || 0)} />
            <KeyValue label="累计流入" value={money(selectedElement.inAmount || 0)} />
            <KeyValue label="累计流出" value={money(selectedElement.outAmount || 0)} />
            <KeyValue label="交易笔数" value={`${selectedElement.txCount || 0} 笔`} />
            <KeyValue label="首次交易时间" value={selectedElement.first || "-"} />
            <KeyValue label="最近交易时间" value={selectedElement.last || "-"} />
            <KeyValue label="标签" value={<div className="tag-row tag-row-compact">{(selectedElement.tags || []).map((tag) => <Tag key={tag} type={tag === "Exchange" || tag === "Bridge" ? "rule" : "project"}>{tag}</Tag>)}</div>} />
          </div>
          <RowActions actions={activePath.status === "已生成" ? ["追查下一跳", "查看交易"] : ["查看交易"]} onAction={(action) => {
            if (action === "追查下一跳") traceNextHop(activePath, selectedElement);
            if (action === "查看交易") openPathTransactions(activePath, selectedElement);
          }} />
        </aside>
      );
    }
    return (
      <aside className="address-flow-side address-flow-side-scroll">
        <h3>当前路径线性明细</h3>
        <strong>{activePath.id} - {activePath.name}</strong>
        <div className="detail-grid detail-grid-compact address-flow-side-summary">
          <KeyValue label="当前地址" value={activePath.currentAddress} />
          <KeyValue label="对手方地址" value={activePath.counterpartyAddress} />
          <KeyValue label="上下游关系" value={activePath.relation} />
          <KeyValue label="种子交易" value={`${activePath.txCount} 笔 / ${money(activePath.amount)} / ${activePath.token}`} />
          <KeyValue label="当前状态" value={pathStatusBadge(activePath.status)} />
          <KeyValue label="最近生成" value={activePath.generatedAt} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
          {graphSequenceNodes.map((node, index) => {
            const isCurrentAndCp = (node.id === "current" && graphSequenceNodes[index + 1]?.id === "cp") || (node.id === "cp" && graphSequenceNodes[index + 1]?.id === "current");
            return (
              <React.Fragment key={node.id}>
                <div className="address-flow-node-card" style={{ margin: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-node-role" style={{ background: node.id === "current" ? '#dbeafe' : (node.id === "cp" ? '#fee2e2' : '#f1f5f9'), color: node.id === "current" ? '#1e40af' : (node.id === "cp" ? '#991b1b' : '#334155'), padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                      {node.id === "current" ? "当前地址" : (node.id === "cp" ? "对手方" : node.subtitle)}
                    </span>
                    {node.role === "终点" && node.tags?.includes("Exchange") ? <span className="text-danger" style={{ fontSize: '11px' }}>终止原因：命中交易所</span> : null}
                  </div>
                  <div style={{ margin: '8px 0', fontSize: '13px', fontWeight: 'bold', wordBreak: 'break-all' }}>{node.fullAddress || node.label}</div>
                  <p style={{ margin: '2px 0', fontSize: '11px', color: '#64748b' }}>{node.chain} · {money(node.amount || 0)} · {node.txCount || 0} 笔</p>
                  <p style={{ margin: '2px 0', fontSize: '11px', color: '#64748b' }}>{node.first || "-"} 至 {node.last || "-"}</p>
                  <div className="tag-row tag-row-compact" style={{ marginTop: 4 }}>{(node.tags || []).map((tag) => <Tag key={tag} type={tag === "Exchange" || tag === "Bridge" ? "rule" : "project"}>{tag}</Tag>)}</div>
                  <RowActions actions={activePath.status === "已生成" ? ["追查下一跳", "查看交易"] : ["查看交易"]} onAction={(action) => {
                    if (action === "追查下一跳") traceNextHop(activePath, node);
                    if (action === "查看交易") openPathTransactions(activePath, node);
                  }} />
                </div>
                {isCurrentAndCp && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '4px 0', color: '#3b82f6' }}>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', background: '#eff6ff', padding: '2px 8px', borderRadius: '10px', border: '1px solid #bfdbfe' }}>种子聚合交易</span>
                    <span style={{ fontSize: '14px', margin: '-4px 0' }}>↓</span>
                  </div>
                )}
                {!isCurrentAndCp && index < graphSequenceNodes.length - 1 && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '4px 0', color: '#94a3b8' }}>
                    <span style={{ fontSize: '11px', fontWeight: 'normal', color: '#64748b' }}>延伸路径</span>
                    <span style={{ fontSize: '14px', margin: '-4px 0' }}>↓</span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </aside>
    );
  };

  return (
    <div className="content-stack">
      <button className="back-btn" onClick={onBack}><ChevronLeft size={16} /> 返回地址列表</button>
      <div className="tabs address-detail-tabs">
        {tabs.map(([id, label]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button>)}
      </div>

      {tab === "overview" && (
        <>
          <section className="panel">
            <PanelTitle icon={Tags} title="地址基础信息" />
            <div className="detail-grid">
              <KeyValue label="链" value={address.chain} />
              <KeyValue label="地址" value={address.address} />
              <KeyValue label="标准化地址" value={normalizeAddressValue(address)} />
              <KeyValue label="地址类型" value={getAddressType(address)} />
              <KeyValue label="风险等级" value={address.risk === "high" ? "高" : address.risk === "medium" ? "中" : "低"} />
              <KeyValue label="首次交易时间" value={address.firstTx} />
              <KeyValue label="最后交易时间" value={address.lastTx} />
              <KeyValue label="地址监控状态" value={<StatusBadge value={address.status} />} />
            </div>
            <div className="tag-section">
              <div><span>全局标签</span>{address.globalTags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>
              <div><span>系统规则标签</span>{address.ruleTags.map((tag) => <Tag key={tag} type="rule">{tag}</Tag>)}</div>
              <div><span>项目内地址标签</span>{getProjectScopedTags(address, address.projects[0]).map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>
            </div>
            <div className="remark-block">
              <div>
                <span>备注</span>
                <p>{addressNote || "暂无备注"}</p>
              </div>
              <button onClick={openNoteEditor}>编辑备注</button>
            </div>
          </section>
          <div className="metric-grid">
            <Card title="当前余额" value={money(address.balance)} icon={CircleDollarSign} tone="blue" />
            <Card title="USDT余额" value={money(address.usdt)} icon={Download} tone="green" />
            <Card title="USDC余额" value={money(address.usdc)} icon={FileDown} tone="purple" />
            <Card title="累计流入" value={money(address.totalIn)} icon={Download} tone="green" />
            <Card title="累计流出" value={money(address.totalOut)} icon={FileDown} tone="orange" />
            <Card title="交易笔数" value={address.txCount.toLocaleString()} icon={ArrowDownUp} tone="purple" />
          </div>
        </>
      )}

      {tab === "tx" && (
        <section className="panel">
          <Toolbar>
            <div className="searchbox"><Search size={16} /><input placeholder="搜索交易哈希 / 币种" /></div>
            <select><option>全部链</option>{chains.map((chain) => <option key={chain}>{chain}</option>)}</select>
            <select><option>全部币种</option><option>USDT</option><option>USDC</option><option>原生币</option></select>
            <select><option>全部方向</option><option>转入</option><option>转出</option></select>
          </Toolbar>
          <TransactionTable rows={relatedTransactions} setDrawerTx={setDrawerTx} pushToast={pushToast} />
        </section>
      )}

      {tab === "stats" && (
        <section className="panel">
          <PanelTitle icon={ListChecks} title="地址统计明细" action={<select><option>全部币种</option><option>USDT</option><option>USDC</option><option>原生币</option></select>} />
          <div className="metric-grid metric-grid-compact">
            <Card title="净流入" value={money(address.totalIn - address.totalOut)} icon={CircleDollarSign} tone="blue" />
            <Card title="总交易笔数" value={address.txCount.toLocaleString()} icon={ArrowDownUp} tone="purple" />
            <Card title="最大单笔转入" value={money(360000)} icon={Download} tone="green" />
            <Card title="最大单笔转出" value={money(187000)} icon={FileDown} tone="orange" />
          </div>
          <Table className="project-detail-table" columns={["统计项", "统计值"]} rows={statRows} />
        </section>
      )}

      {tab === "counterparties" && (
        <section className="panel">
          <PanelTitle icon={UsersRound} title="对手方统计" />
          <Table
            className="project-detail-table"
            columns={["对手方地址", "链", "上下游", "交易笔数", "累计流入", "累计流出", "最近交易时间", "对手方标签", "命中项目数量", "操作"]}
            rows={counterpartyItems.map((item) => [
              item.address,
              item.chain,
              item.relation,
              `${item.txCount} 笔`,
              money(item.inAmount),
              money(item.outAmount),
              item.last,
              <div className="tag-row tag-row-compact">{item.tags.map((tag) => <Tag key={tag} type={tag === "Exchange" || tag === "Bridge" ? "rule" : "project"}>{tag}</Tag>)}</div>,
              <button className="link" onClick={() => openHitProjectModal(item)}>{item.projectCount} 个项目</button>,
              <RowActions
                actions={["查看交易", "打标签", "加入路径"]}
                onAction={(action) => {
                  if (action === "查看交易") openCounterpartyTransactions(item);
                  if (action === "打标签") openCounterpartyTagForm(item);
                  if (action === "加入路径") addCounterpartyToPath(item);
                }}
              />
            ])}
          />
        </section>
      )}

      {tab === "flow" && (
        <>
          <section className="panel">
            <PanelTitle icon={GitBranch} title="资金流路径" />
            <Toolbar>
              <select><option>全部分析方向</option><option>上游</option><option>下游</option><option>双向</option></select>
              <select><option>全部路径状态</option><option>待生成</option><option>生成中</option><option>已生成</option><option>生成失败</option></select>
              <select><option>全部终止原因</option><option>命中交易所</option><option>达到最大跳数</option><option>无下游交易</option><option>金额低于阈值</option></select>
            </Toolbar>
            {addressPathRecords.length === 0 ? (
              <div className="flow-empty-state">
                <GitBranch size={28} />
                <strong>暂无已保存路径数据</strong>
                <p>请先到“上下游与对手方”Tab，选择对手方并点击“加入路径”。</p>
              </div>
            ) : (
              <div className="address-flow-workspace">
                <aside className="address-flow-task-list">
                  <div className="project-flow-section-title">路径任务列表</div>
                  {addressPathRecords.map((item) => (
                    <button
                      key={item.id}
                      className={`address-flow-task-card ${activePath?.id === item.id ? "active" : ""}`}
                      onClick={() => {
                        setActivePathId(item.id);
                        setSelectedPathElement(null);
                      }}
                      style={{ border: activePath?.id === item.id ? '1px solid #3b82f6' : '1px solid #e2e8f0', background: activePath?.id === item.id ? '#f0f9ff' : '#fff' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{item.id}</strong>
                        {pathStatusBadge(item.status)}
                      </div>
                      <div className="address-flow-task-meta">
                        <div>对手方：{shortAddress(item.counterpartyAddress)}</div>
                        <div>上下游关系：{item.relation}</div>
                        <div>种子交易：{item.txCount} 笔 / {money(item.amount)} / {item.token}</div>
                        <div>最近生成：{item.generatedAt}</div>
                      </div>
                    </button>
                  ))}
                </aside>
                <div className="address-flow-main">
                  <div className="address-flow-path-header">
                    <div>
                      <strong>{activePath?.name || "未选择路径"}</strong>
                      <span>{activePath?.id} · {activePath?.relation} · 种子交易 {activePath?.txCount || 0} 笔 / {money(activePath?.amount || 0)} / {activePath?.token}</span>
                    </div>
                    {activePath ? (
                      <RowActions
                        className="row-actions-compact"
                        actions={activePath.status === "已生成"
                          ? ["创建导出任务", "移除"]
                          : activePath.status === "生成中"
                            ? ["创建导出任务", "移除"]
                            : [activePath.status === "生成失败" ? "重新生成" : "生成路径", "创建导出任务", activePath.status === "生成失败" ? "查看失败原因" : "移除"]}
                        onAction={(action) => {
                          if (action === "生成路径" || action === "重新生成") generateSavedPath(activePath);
                          if (action === "创建导出任务") openPathExport(activePath);
                          if (action === "查看失败原因") openPathFailure(activePath);
                          if (action === "移除") removePathRecord(activePath);
                        }}
                      />
                    ) : null}
                  </div>
                  <div className="address-flow-graph" style={{ position: 'relative', minHeight: '300px' }}>
                    {activePath?.status === "生成中" && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.78)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10, borderRadius: 10 }}>
                        <Network className="is-loading" size={32} style={{ color: '#3b82f6' }} />
                        <strong style={{ marginTop: 8, color: '#1e3a8a' }}>路径生成中...</strong>
                        <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>系统正在追查后续节点</p>
                      </div>
                    )}
                    {activeGraph && (
                      <>
                        <div className="address-flow-graph-head">
                          <div>
                            <strong>资金流图谱</strong>
                            <span>以当前地址与单个对手方的聚合交易为种子交易，按 {activePath.relation} 方向延展</span>
                          </div>
                          <div className="address-flow-graph-legend">
                            <span><i className="is-current" />当前地址</span>
                            <span><i className="is-seed" />种子聚合边</span>
                            <span><i className="is-bridge" />Bridge / Exchange</span>
                          </div>
                        </div>
                        <div className="address-flow-graph-canvas">
                          <div className="address-flow-graph-track">
                            {graphSequenceNodes.map((node, index) => (
                              <React.Fragment key={node.id}>
                                <button
                                  className={`graph-node address-flow-graph-node node-${node.type === "current" ? "project" : node.type} ${selectedElement?.id === node.id ? "selected" : ""} ${loadingPathNodeId === node.id ? "is-loading" : ""}`}
                                  onClick={() => setSelectedPathElement(node)}
                                >
                                  <div className="address-flow-node-top">
                                    <span className={`address-flow-node-role role-${node.id === "current" ? "current" : node.id === "cp" ? "counterparty" : "hop"}`}>
                                      {node.id === "current" ? "当前地址" : node.id === "cp" ? "对手方" : node.role}
                                    </span>
                                    {node.tags?.includes("Bridge") ? <span className="address-flow-node-flag is-bridge">Bridge</span> : null}
                                    {node.tags?.includes("Exchange") ? <span className="address-flow-node-flag is-exchange">Exchange</span> : null}
                                  </div>
                                  <strong className="address-flow-node-label" title={node.label}>{node.label}</strong>
                                  <span className="address-flow-node-address" title={node.fullAddress}>{node.fullAddress}</span>
                                  <em className="address-flow-node-meta">{node.chain} · {money(node.amount || 0)} · {node.txCount || 0} 笔</em>
                                </button>
                                {index < graphEdgeGroups.length && (
                                  <div className={`address-flow-connector-stack ${graphEdgeGroups[index].length > 1 ? "is-multi" : ""}`}>
                                    {graphEdgeGroups[index].map((edge) => {
                                      const nextId = graphSequenceIds[index + 1];
                                      const isForward = edge.from === graphSequenceIds[index] && edge.to === nextId;
                                      const fromLabel = getEdgeEndpointLabel(activeGraph, edge.from);
                                      const toLabel = getEdgeEndpointLabel(activeGraph, edge.to);
                                      return (
                                        <button
                                          key={edge.id}
                                          className={`address-flow-edge address-flow-graph-edge ${edge.dashed ? "is-dashed" : ""} ${edge.isSeed ? "is-seed" : ""} ${selectedElement?.id === edge.id ? "selected" : ""}`}
                                          onClick={() => setSelectedPathElement(edge)}
                                        >
                                          <div className="address-flow-edge-direction">
                                            <span className="address-flow-edge-endpoint" title={fromLabel}>{fromLabel}</span>
                                            <span className="address-flow-edge-arrow">{isForward ? "→" : "←"}</span>
                                            <span className="address-flow-edge-endpoint" title={toLabel}>{toLabel}</span>
                                          </div>
                                          <span className="address-flow-edge-kind">{edge.isSeed ? "种子聚合边" : edge.type}</span>
                                          <strong>{edge.label}</strong>
                                          <em>{edge.chain} · 占比 {edge.ratio}</em>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                        <div className="address-flow-edge-list" style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', borderTop: '1px solid #e2e8f0' }}>
                          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748b', marginBottom: 6 }}>路径关联边关系：</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {activeGraph.edges.map((edge) => (
                              <button
                                key={edge.id}
                                className={`address-flow-edge ${edge.dashed ? "is-dashed" : ""} ${edge.isSeed ? "is-seed" : ""} ${selectedElement?.id === edge.id ? "selected" : ""}`}
                                onClick={() => setSelectedPathElement(edge)}
                                style={{
                                  border: selectedElement?.id === edge.id ? '2px solid #2563eb' : (edge.isSeed ? '1px solid #3b82f6' : '1px solid #e2e8f0'),
                                  background: edge.isSeed ? '#eff6ff' : '#fff',
                                  padding: '8px 12px',
                                  borderRadius: '8px'
                                }}
                              >
                                <span style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#64748b', marginBottom: 2 }}>
                                  {edge.isSeed && (
                                    <span className="badge badge-seed" style={{ marginRight: 6, background: '#dbeafe', color: '#1e40af', border: '1px solid #bfdbfe', padding: '1px 4px', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold' }}>
                                      种子聚合边
                                    </span>
                                  )}
                                  {getEdgeEndpointLabel(activeGraph, edge.from)} → {getEdgeEndpointLabel(activeGraph, edge.to)}
                                </span>
                                <strong style={{ fontSize: '12px', color: '#0f172a' }}>{edge.label}</strong>
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                {renderAddressFlowSide()}
              </div>
            )}
          </section>
          {activePath && (
            <section className="panel project-flow-transactions">
              <PanelTitle icon={ArrowDownUp} title="关联交易明细" action={selectedElement ? "随当前选中对象刷新" : "当前路径全部交易"} />
              {activeTransactions.length ? (
                <Table
                  className="project-detail-table"
                  columns={["交易哈希", "时间", "交易类型", "from", "to", "链", "币种", "数量", "所属边", "状态", "操作"]}
                  rows={activeTransactions.map((tx) => [
                    tx.hash,
                    tx.time,
                    <span className={`badge ${tx.type === "种子交易" ? "badge-seed" : "badge-extended"}`} style={{ background: tx.type === "种子交易" ? '#eff6ff' : '#f8fafc', color: tx.type === "种子交易" ? '#1d4ed8' : '#64748b', border: tx.type === "种子交易" ? '1px solid #bfdbfe' : '1px solid #cbd5e1', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                      {tx.type || "种子交易"}
                    </span>,
                    tx.from,
                    tx.to,
	                    tx.chain,
	                    tx.token,
	                    money(tx.amount),
	                    tx.edgeLabel || tx.relation || `${tx.from} → ${tx.to}`,
	                    <StatusBadge value={tx.txStatus} />,
                    <RowActions className="row-actions-compact" actions={["复制哈希", "跳转浏览器"]} onAction={(action) => pushToast(action === "复制哈希" ? "交易哈希已复制" : "已模拟跳转区块浏览器")} />
                  ])}
                />
              ) : (
                <div className="flow-empty-state">
                  <ArrowDownUp size={24} />
                  <strong>暂无关联交易明细</strong>
                  <p>生成路径后将展示当前路径、节点或连线对应的交易证据。</p>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {tab === "projects" && (
        <>
          <section className="panel">
            <PanelTitle icon={Tags} title="所属项目与标签" />
            <div className="tag-section">
              <div><span>系统规则标签</span>{address.ruleTags.map((tag) => <Tag key={tag} type="rule">{tag}</Tag>)}</div>
              <div><span>第三方标签</span><Tag type="rule">Exchange</Tag><Tag type="rule">Bridge</Tag></div>
            </div>
            <Table className="project-detail-table" columns={["项目名称", "项目状态", "项目内监控状态", "项目内标签", "加入时间"]} rows={projectRows.map((row) => [row.projectName, getProjectStatusLabelByName(row.projectName), row.projectMonitorStatus === "monitoring" ? "启用" : "暂停", <div className="tag-row tag-row-compact">{row.tags.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>, row.addedAt])} />
          </section>
          <section className="panel">
            <PanelTitle icon={History} title="标签变更记录" action="当前地址相关 Demo 静态数据" />
            <Table
              className="project-detail-table"
              columns={["操作时间", "操作人", "操作类型", "标签名称", "标签类型", "变更字段", "修改前", "修改后", "操作原因"]}
              rows={addressTagChangeRows}
            />
          </section>
        </>
      )}

      {tab === "snapshots" && (
        <section className="panel">
          <Toolbar><DateRangeField label="快照时间" value={{ start: "2026-06-01", end: "2026-06-30" }} onChange={() => {}} /></Toolbar>
          <Table className="project-detail-table" columns={["快照时间", "链", "币种", "Token合约", "余额", "折算USD", "数据来源"]} rows={[["2026-06-29 15:40", address.chain, "USDT", address.chain === "TRON" ? "TRC20-USDT" : "0x55d398...", money(address.usdt), money(address.usdt), "节点余额同步"], ["2026-06-29 15:40", address.chain, "USDC", "USDC Contract", money(address.usdc), money(address.usdc), "节点余额同步"], ["2026-06-28 15:40", address.chain, "原生币", "-", money(Math.max(address.balance - address.usdt - address.usdc, 0)), money(Math.max(address.balance - address.usdt - address.usdc, 0)), "定时快照"]]} />
        </section>
      )}

      {tab === "exports" && (
        <section className="panel">
          <PanelTitle icon={Download} title="地址相关导出任务" />
          <Table className="project-detail-table" columns={["任务编号", "导出类型", "任务状态", "创建人", "创建时间", "完成时间", "操作"]} rows={exportTasks.slice(0, 4).map((item) => [item.id, item.exportType, <StatusBadge value={item.status} label={getTaskStatusLabel(item.status)} />, item.createdBy, item.createdAt, item.finishedAt, item.status === "success" ? <button>下载</button> : item.status === "failed" ? <button>查看失败原因</button> : <span className="muted-text">--</span>])} />
        </section>
      )}
    </div>
  );
}

function createTransactionFilterState(projectName = "") {
  return {
    project: projectName || "",
    chain: "",
    token: "",
    status: "",
    search: "",
    timeStart: "",
    timeEnd: "",
    txHash: "",
    address: "",
    from: "",
    to: "",
    minAmount: "",
    maxAmount: "",
    minUsd: "",
    maxUsd: "",
    direction: "",
    tag: "",
    confirmationStatus: "",
    txType: "",
    contractAddress: "",
    minBlock: "",
    maxBlock: ""
  };
}

function TransactionHashCell({ tx, setDrawerTx, pushToast }) {
  return (
    <div className="transaction-hash-cell">
      <button className="hash-link" title={tx.tx_hash} onClick={() => setDrawerTx(tx)}>
        {shortenMiddle(tx.tx_hash, 10, 8)}
      </button>
      <button className="copy-mini" title="复制交易哈希" onClick={() => copyToClipboard(tx.tx_hash, pushToast, "交易哈希已复制")}>
        <Copy size={12} />
      </button>
    </div>
  );
}

function TransactionAddressCell({ value, hit = false }) {
  return (
    <div className={`transaction-address ${hit ? "is-hit" : ""}`} title={value}>
      <strong>{shortenMiddle(value, 8, 6)}</strong>
      {hit ? <span>命中地址</span> : null}
    </div>
  );
}

function formatTransactionHitRole(role) {
  if (role === "from") return "from";
  if (role === "to") return "to";
  return "关联命中";
}

function openTransactionHitProjects(tx, showAction) {
  if (typeof showAction !== "function") return;

  showAction({
    kind: "detail",
    title: `命中项目明细 · ${tx.tx_detail_id}`,
    hideKindTag: true,
    width: 980,
    summary: [
      detail("tx_detail_id", tx.tx_detail_id),
      detail("交易哈希", tx.tx_hash),
      detail("事件索引", tx.event_index_label),
      detail("命中项目", joinValues(tx.hit_project_names) || "--"),
      detail("命中地址", joinValues(tx.hit_address_list.map((item) => shortenMiddle(item, 10, 8))) || "--")
    ],
    table: {
      columns: ["项目名称", "命中地址", "地址角色", "关联标签（地址/项目）"],
      rows: tx.hit_project_rows.map((row) => [
        row.name,
        joinValues(row.hit_addresses.map((item) => shortenMiddle(item, 10, 8))) || "--",
        joinValues(row.roles.map(formatTransactionHitRole)) || "--",
        joinValues([
          row.address_labels.length > 0 ? `地址标签：${row.address_labels.join("、")}` : "",
          row.project_labels.length > 0 ? `项目内标签：${row.project_labels.join("、")}` : ""
        ]) || "--"
      ])
    },
    confirmText: "关闭"
  });
}

function TransactionProjectsCell({ tx, showAction }) {
  const title = joinValues(tx.hit_project_names);
  if (typeof showAction !== "function") {
    return <span>{tx.hit_projects_label}</span>;
  }

  return (
    <button
      type="button"
      className="link transaction-project-link"
      title={title}
      aria-label={`查看 ${tx.hit_projects_label} 命中项目明细`}
      onClick={() => openTransactionHitProjects(tx, showAction)}
    >
      {tx.hit_projects_label}
    </button>
  );
}

function TransactionHitAddressCell({ tx }) {
  const addresses = tx.hit_address_list || [];
  const visible = addresses.slice(0, 2);
  const hiddenCount = Math.max(addresses.length - visible.length, 0);
  return (
    <div className="transaction-hit-list" title={addresses.join("\n")}>
      {visible.map((address) => <TransactionAddressCell key={address} value={address} hit />)}
      {hiddenCount > 0 ? <span className="transaction-hit-more">+{hiddenCount}</span> : null}
    </div>
  );
}

function TransactionTagsCell({ tags }) {
  const visible = (tags || []).slice(0, 2);
  const hiddenCount = Math.max((tags || []).length - visible.length, 0);
  const title = joinValues(tags || []);
  return (
    <div className="transaction-tag-list" title={title}>
      {visible.map((tag, index) => <Tag key={`${tag}-${index}`}>{tag}</Tag>)}
      {hiddenCount > 0 ? <span className="transaction-tag-more">+{hiddenCount}</span> : null}
    </div>
  );
}

function Transactions({ projects, currentProject, setDrawerTx, showAction, pushToast }) {
  const projectOptions = projects.map((item) => item.name);
  const defaultFilters = useMemo(() => createTransactionFilterState(currentProject?.name), [currentProject?.name]);
  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  useEffect(() => {
    setDraftFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  }, [defaultFilters]);

  const rows = useMemo(() => applyTransactionFilters(transactions, appliedFilters), [appliedFilters]);
  const updateFilter = (key, value) => setDraftFilters((current) => ({ ...current, [key]: value }));
  const runQuery = () => setAppliedFilters(draftFilters);
  const resetFilters = () => {
    setDraftFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  };
  const openExportTask = () => {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "创建交易明细导出任务",
      description: "导出当前筛选条件命中的交易明细结果，导出内容与页面查询结果保持一致。",
      width: 860,
      summaryTitle: "当前筛选结果",
      summary: [
        detail("导出范围", "当前筛选结果"),
        detail("当前项目", appliedFilters.project || currentProject?.name || "全部项目"),
        detail("时间范围", summarizeFilterRange(appliedFilters)),
        detail("数据条数", `${rows.length} 条`),
        detail("文件格式", "Excel")
      ],
      fields: [
        field("导出字段", transactionExportFields.join("、"), "disabled"),
        field("备注", "", "textarea", [], { placeholder: "选填，补充导出用途或证据链说明" })
      ],
      confirmText: "创建导出任务",
      onConfirm: () => pushToast(`交易明细导出任务已创建，当前筛选结果 ${rows.length} 条`)
    });
  };

  return (
    <div className="content-stack">
      <section className="panel transaction-filter-panel">
        <div className="transaction-filter-grid">
          <div className="searchbox transaction-search">
            <Search size={16} />
            <input
              value={draftFilters.search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="搜索交易哈希或地址"
            />
          </div>
          <select value={draftFilters.project} onChange={(event) => updateFilter("project", event.target.value)}>
            <option value="">全部项目</option>
            {projectOptions.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={draftFilters.chain} onChange={(event) => updateFilter("chain", event.target.value)}>
            <option value="">全部链</option>
            {transactionFilterOptions.chains.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={draftFilters.token} onChange={(event) => updateFilter("token", event.target.value)}>
            <option value="">全部币种</option>
            {transactionFilterOptions.tokens.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={draftFilters.status} onChange={(event) => updateFilter("status", event.target.value)}>
            <option value="">全部状态</option>
            {transactionFilterOptions.statuses.map((item) => <option key={item} value={item}>{statusText[item]}</option>)}
          </select>
          <DateRangeField
            label="时间范围"
            value={{ start: draftFilters.timeStart, end: draftFilters.timeEnd }}
            onChange={(value) => setDraftFilters((current) => ({ ...current, timeStart: value.start, timeEnd: value.end }))}
          />
        </div>

        {showAdvancedFilters ? (
          <div className="transaction-advanced-grid">
            <input value={draftFilters.txHash} onChange={(event) => updateFilter("txHash", event.target.value)} placeholder="交易哈希" />
            <input value={draftFilters.address} onChange={(event) => updateFilter("address", event.target.value)} placeholder="地址 / 命中地址" />
            <input value={draftFilters.from} onChange={(event) => updateFilter("from", event.target.value)} placeholder="from 地址" />
            <input value={draftFilters.to} onChange={(event) => updateFilter("to", event.target.value)} placeholder="to 地址" />
            <div className="range-pair">
              <input value={draftFilters.minAmount} onChange={(event) => updateFilter("minAmount", event.target.value)} placeholder="金额最小值" />
              <span>至</span>
              <input value={draftFilters.maxAmount} onChange={(event) => updateFilter("maxAmount", event.target.value)} placeholder="金额最大值" />
            </div>
            <div className="range-pair">
              <input value={draftFilters.minUsd} onChange={(event) => updateFilter("minUsd", event.target.value)} placeholder="折算金额最小值" />
              <span>至</span>
              <input value={draftFilters.maxUsd} onChange={(event) => updateFilter("maxUsd", event.target.value)} placeholder="折算金额最大值" />
            </div>
            <select value={draftFilters.direction} onChange={(event) => updateFilter("direction", event.target.value)}>
              <option value="">全部方向</option>
              {transactionFilterOptions.directions.map((item) => <option key={item}>{item}</option>)}
            </select>
            <select value={draftFilters.tag} onChange={(event) => updateFilter("tag", event.target.value)}>
              <option value="">全部标签</option>
              {transactionFilterOptions.tags.map((item) => <option key={item}>{item}</option>)}
            </select>
            <select value={draftFilters.confirmationStatus} onChange={(event) => updateFilter("confirmationStatus", event.target.value)}>
              <option value="">全部确认状态</option>
              {transactionFilterOptions.confirmations.map((item) => <option key={item} value={item}>{statusText[item]}</option>)}
            </select>
            <select value={draftFilters.txType} onChange={(event) => updateFilter("txType", event.target.value)}>
              <option value="">全部交易类型</option>
              {transactionFilterOptions.txTypes.map((item) => <option key={item} value={item}>{transactionTypeText[item] || item}</option>)}
            </select>
            <input value={draftFilters.contractAddress} onChange={(event) => updateFilter("contractAddress", event.target.value)} placeholder="合约地址" />
            <div className="range-pair">
              <input value={draftFilters.minBlock} onChange={(event) => updateFilter("minBlock", event.target.value)} placeholder="区块高度最小值" />
              <span>至</span>
              <input value={draftFilters.maxBlock} onChange={(event) => updateFilter("maxBlock", event.target.value)} placeholder="区块高度最大值" />
            </div>
          </div>
        ) : null}

        <div className="transaction-filter-actions">
          <button onClick={() => setShowAdvancedFilters((current) => !current)}>
            <Filter size={16} />
            {showAdvancedFilters ? "收起更多筛选" : "更多筛选"}
          </button>
          <button className="primary" onClick={runQuery}>
            <Search size={16} />
            查询
          </button>
          <button onClick={resetFilters}>
            <RefreshCcw size={16} />
            重置
          </button>
          <button className="primary" onClick={openExportTask}>
            <Download size={16} />
            导出结果
          </button>
        </div>
      </section>

      <section className="panel">
        <PanelTitle
          icon={ArrowDownUp}
          title="交易明细列表"
          action={<span>按资产转移事件展示，单个交易哈希可能包含多条明细记录。当前共 {rows.length} 条。</span>}
        />
        <TransactionTable rows={rows} setDrawerTx={setDrawerTx} pushToast={pushToast} showAction={showAction} />
      </section>
    </div>
  );
}

function ProjectTransactions({ rows, setDrawerTx, pushToast }) {
  const [search, setSearch] = useState("");
  const [chainFilter, setChainFilter] = useState([]);
  const [tokenFilter, setTokenFilter] = useState([]);
  const filteredRows = useMemo(() => rows.filter((tx) => {
    if (search) {
      const haystack = [tx.tx_hash, tx.from_address, tx.to_address, ...(tx.hit_address_list || [])].join(" ").toLowerCase();
      if (!haystack.includes(search.toLowerCase())) return false;
    }
    if (chainFilter.length > 0 && !chainFilter.includes(tx.chain)) return false;
    if (tokenFilter.length > 0 && !tokenFilter.includes(tx.token_symbol)) return false;
    return true;
  }), [chainFilter, rows, search, tokenFilter]);

  return (
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索交易哈希 / 地址" />
          </div>
          <FilterMultiSelect label="链" options={transactionFilterOptions.chains} values={chainFilter} onChange={setChainFilter} />
          <FilterMultiSelect label="币种" options={transactionFilterOptions.tokens} values={tokenFilter} onChange={setTokenFilter} />
        </div>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={ArrowDownUp} title="项目交易明细" action={<span>按资产转移事件展示项目命中的交易明细。</span>} />
        <TransactionTable rows={filteredRows} setDrawerTx={setDrawerTx} pushToast={pushToast} showProject={false} />
      </section>
    </div>
  );
}

function TransactionTable({ rows, setDrawerTx = () => {}, compact = false, showProject = true, pushToast, showAction }) {
  return (
    <Table
      className={compact ? "" : "transaction-table"}
      columns={compact
        ? ["时间", "哈希", "方向", "币种", "金额", "状态"]
        : ["链", "交易哈希", "时间", "from", "to", "方向", "币种", "金额", "折算金额", "状态", "确认状态", ...(showProject ? ["命中项目"] : []), "命中地址", "标签", "操作"]}
      rows={rows.map((tx) => compact ? [
        tx.block_time,
        <button className="hash-link" title={tx.tx_hash} onClick={() => setDrawerTx(tx)}>{shortenMiddle(tx.tx_hash, 10, 8)}</button>,
        <span className={`direction-badge direction-${directionToneMap[tx.direction] || "multi"}`}>{tx.direction}</span>,
        tx.token_symbol,
        money(tx.amount),
        <StatusBadge value={tx.tx_status} />
      ] : [
        <span className="chain">{tx.chain}</span>,
        <TransactionHashCell tx={tx} setDrawerTx={setDrawerTx} pushToast={pushToast} />,
        tx.block_time,
        <TransactionAddressCell value={tx.from_address} hit={tx.hit_addresses.some((item) => item.address === tx.from_address)} />,
        <TransactionAddressCell value={tx.to_address} hit={tx.hit_addresses.some((item) => item.address === tx.to_address)} />,
        <span className={`direction-badge direction-${directionToneMap[tx.direction] || "multi"}`}>{tx.direction}</span>,
        <div className="transaction-token-cell">
          <strong>{tx.token_symbol}</strong>
          <span>{transactionTypeText[tx.tx_type] || tx.tx_type}</span>
        </div>,
        money(tx.amount),
        money(tx.amount_usd),
        <StatusBadge value={tx.tx_status} />,
        <StatusBadge value={tx.confirmation_status} />,
        ...(showProject ? [<TransactionProjectsCell tx={tx} showAction={showAction} />] : []),
        <TransactionHitAddressCell tx={tx} />,
        <TransactionTagsCell tags={tx.tags} />,
        <RowActions
          className="row-actions-compact"
          actions={["详情", "浏览器"]}
          onAction={(action) => {
            if (action === "详情") setDrawerTx(tx);
            if (action === "浏览器") openBrowserLink(tx.browser_url, pushToast);
          }}
        />
      ])}
    />
  );
}

function FlowAnalysis({ projects, onGenericAction, showAction, pushToast }) {
  const [filters, setFilters] = useState(DEFAULT_FLOW_FILTERS);
  const flowTagOptions = ["Exchange", "Bridge", "OTC", "疑似归集地址", "疑似分发地址", "高频来源"];
  const processSteps = useMemo(() => getFlowAnalysisProcessSteps(filters), [filters]);

  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const setTimeRangeValue = (key, value) => setFilters((current) => ({
    ...current,
    timeRange: { ...current.timeRange, [key]: value }
  }));
  const toggleTagFilter = (tag) => setFilters((current) => ({
    ...current,
    tagFilters: current.tagFilters.includes(tag)
      ? current.tagFilters.filter((item) => item !== tag)
      : [...current.tagFilters, tag]
  }));
  const resetFlowFilters = () => setFilters(DEFAULT_FLOW_FILTERS);
  const runAnalysis = () => {
    pushToast?.("资金流分析已刷新");
    onGenericAction?.("资金流分析已刷新", "系统已按当前条件重新计算一跳/二跳/三跳路径，并更新边关系、候选发现和导出范围。", [
      detail("选择项目", filters.project),
      detail("输入起点地址", filters.seedAddress),
      detail("选择方向", filters.direction),
      detail("选择层级", filters.hopLevel),
      detail("金额阈值", `不少于 ${money(Number(filters.minAmount || 0))}`)
    ]);
  };
  const openExportDialog = () => {
    const exportSummary = buildFlowAnalysisExportSummary({
      filters,
      selectedExports: FLOW_ANALYSIS_EXPORT_OPTIONS
    });
    if (!showAction) {
      pushToast?.("资金流分析导出任务已创建");
      return;
    }
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "导出分析结果",
      width: 760,
      summaryTitle: "导出范围",
      summary: [
        detail("项目", exportSummary.project),
        detail("起点地址", exportSummary.seedAddress),
        detail("方向", exportSummary.direction),
        detail("层级", exportSummary.hopLevel),
        detail("预估边关系", `${exportSummary.rowEstimate} 条`)
      ],
      fields: [
        field("导出内容", FLOW_ANALYSIS_EXPORT_OPTIONS, "multiselect", FLOW_ANALYSIS_EXPORT_OPTIONS),
        field("导出格式", "Excel", "radio", ["Excel", "CSV"]),
        field("备注", "", "textarea", [], { placeholder: "可填写导出用途或复核说明" })
      ],
      canConfirm: (values) => values["导出内容"]?.length > 0,
      confirmText: "创建导出任务",
      onConfirm: () => pushToast?.("资金流分析导出任务已创建")
    });
  };

  return (
    <div className="content-stack">
      <section className="panel flow-analysis-workbench">
        <PanelTitle icon={Network} title="资金流分析工作台" action="一键分析 · 证据下钻 · 可导出" />
        <div className="flow-workbench-grid">
          <label className="flow-workbench-field">
            <span>选择项目</span>
            <select value={filters.project} onChange={(event) => setFilter("project", event.target.value)}>
              {projects.map((item) => <option key={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="flow-workbench-field flow-workbench-field-wide">
            <span>输入起点地址</span>
            <input value={filters.seedAddress} onChange={(event) => setFilter("seedAddress", event.target.value)} />
          </label>
          <label className="flow-workbench-field">
            <span>选择方向</span>
            <select value={filters.direction} onChange={(event) => setFilter("direction", event.target.value)}>
              {["上游", "下游", "双向"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="flow-workbench-field">
            <span>选择层级</span>
            <select value={filters.hopLevel} onChange={(event) => setFilter("hopLevel", event.target.value)}>
              {["一跳", "二跳", "三跳"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="flow-workbench-field">
            <span>金额阈值</span>
            <input type="number" value={filters.minAmount} onChange={(event) => setFilter("minAmount", Number(event.target.value || 0))} />
          </label>
          <label className="flow-workbench-field">
            <span>时间范围</span>
            <div className="date-range">
              <input type="date" value={filters.timeRange.start} onChange={(event) => setTimeRangeValue("start", event.target.value)} />
              <input type="date" value={filters.timeRange.end} onChange={(event) => setTimeRangeValue("end", event.target.value)} />
            </div>
          </label>
          <div className="flow-workbench-field flow-workbench-field-tags">
            <span>过滤标签</span>
            <div className="chip-row">
              {flowTagOptions.map((tag) => (
                <button key={tag} type="button" className={filters.tagFilters.includes(tag) ? "active" : ""} onClick={() => toggleTagFilter(tag)}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className="flow-analysis-primary-actions">
            <button className="primary" onClick={runAnalysis}><Search size={16} /> 开始分析</button>
            <button onClick={openExportDialog}><Download size={16} /> 导出分析结果</button>
            <button onClick={resetFlowFilters}><RefreshCcw size={16} /> 重置</button>
          </div>
        </div>
      </section>

      <div className="flow-process-chain">
        {processSteps.map((step, index) => (
          <div key={step.label} className="flow-process-step">
            <span>{index + 1}</span>
            <strong>{step.label}</strong>
            <em>{step.count}</em>
          </div>
        ))}
      </div>

      <FlowPanelV130 filters={filters} onGenericAction={onGenericAction} showAction={showAction} pushToast={pushToast} />
    </div>
  );
}

function FlowPanelV130({ filters, onGenericAction, showAction, pushToast }) {
  const [activeTab, setActiveTab] = useState("graph");
  const [selection, setSelection] = useState(null);
  const graph = useMemo(() => buildFlowAnalysisGraph(filters), [filters]);
  const edgeRows = graph.edges;
  const pathGraphRows = graph.paths;
  const selectionDetail = useMemo(() => buildFlowSelectionDetail(graph, selection || {}), [graph, selection]);
  const highlight = selectionDetail.highlight || { nodeIds: [], edgeIds: [], pathId: null };

  useEffect(() => {
    const seedNode = graph.nodes.find((node) => node.role === "起点地址") || graph.nodes[0];
    setSelection(seedNode ? { type: "node", id: seedNode.id } : null);
  }, [graph]);

  const focusGraphSelection = (nextSelection) => {
    setSelection(nextSelection);
    setActiveTab("graph");
  };

  const renderTags = (tags = [], type = "project") => (
    <div className="tag-row tag-row-compact">
      {tags.length ? tags.map((tag) => <Tag key={tag} type={type}>{tag}</Tag>) : <span className="muted-text">-</span>}
    </div>
  );

  const actionCell = (row) => (
    <RowActions className="row-actions-compact" actions={["复制哈希"]} onAction={() => {
      copyToClipboard(row.txHash || row.evidenceTx || row.relatedTxHashes?.[0], pushToast, "交易哈希已复制");
    }} />
  );

  const findNodeForAddress = (value) => {
    const text = String(value || "");
    return graph.nodes.find((node) => node.address === text || node.shortAddress === text);
  };

  const findNodeByEvidence = (row) => {
    const edge = graph.edges.find((item) => item.txHash === row.evidenceTx || item.txHash === row.relatedTxHashes?.[0]);
    if (!edge) return null;
    if (row.direction === "上游") return graph.nodes.find((node) => node.id === edge.fromNodeId);
    if (row.direction === "下游") return graph.nodes.find((node) => node.id === edge.toNodeId);
    return graph.nodes.find((node) => [edge.fromNodeId, edge.toNodeId].includes(node.id) && node.role !== "起点地址");
  };

  const selectNodeButton = (node, label = node?.shortAddress || node?.address) => {
    if (!node) return <span className="muted-text">-</span>;
    return (
      <button className="hash-link hash-link-compact" title={node.address} onClick={() => focusGraphSelection({ type: "node", id: node.id })}>
        {label}
      </button>
    );
  };

  const selectPathButton = (path, label = path?.id) => {
    if (!path) return <span className="muted-text">-</span>;
    return (
      <button className="hash-link hash-link-compact" title={path.id} onClick={() => focusGraphSelection({ type: "path", id: path.id })}>
        {label}
      </button>
    );
  };

  const renderDetailValue = (field) => {
    const canCopy = field.value && field.value !== "-" && field.label.includes("交易哈希");
    return (
      <div className="flow-v130-detail-value">
        <span title={field.value}>{field.value}</span>
        {canCopy ? (
          <button className="copy-mini" title="复制哈希" onClick={() => copyToClipboard(field.value, pushToast, "交易哈希已复制")}><Copy size={12} /></button>
        ) : null}
      </div>
    );
  };

  const renderGraphNode = (node) => {
    const active = highlight.nodeIds?.includes(node.id);
    return (
      <button
        key={node.id}
        type="button"
        className={`flow-v130-node ${active ? "is-active" : ""}`}
        title={node.address}
        onClick={() => setSelection({ type: "node", id: node.id })}
      >
        <span className="flow-v130-node-role">{node.role}</span>
        <strong>{node.shortAddress || shortenMiddle(node.address, 10, 8)}</strong>
        <small>{node.chains.join(" / ") || "-"} · {node.hopLabels.join(" / ") || "-"}</small>
        <em>{money(node.totalIn)} 入 / {money(node.totalOut)} 出</em>
        <span className="flow-v130-node-tags">{node.tags.slice(0, 3).join(" / ") || "-"}</span>
      </button>
    );
  };

  const renderGraphEdge = (edge) => {
    const active = highlight.edgeIds?.includes(edge.id) || highlight.pathId === edge.pathId;
    return (
      <button
        key={edge.id}
        type="button"
        className={`flow-v130-edge ${active ? "is-active" : ""}`}
        onClick={() => setSelection({ type: "edge", id: edge.id })}
      >
        <span>{edge.hop}</span>
        <strong>{edge.fromShort} → {edge.toShort}</strong>
        <small>{edge.chain} · {edge.token} · {money(edge.amount)}</small>
        <em>{edge.edgeType}</em>
      </button>
    );
  };

  const renderCurrentTable = () => {
    if (activeTab === "graph") {
      return (
        <div className="flow-v130-graph-shell">
          <div className="flow-v130-graph-main">
            <div className="flow-v130-graph-title">
              <h3>资金流图谱</h3>
              <span>{graph.edges.length} 条边 / {graph.paths.length} 条路径</span>
            </div>
            <div className="flow-v130-graph-layers">
              {graph.layers.map((layer) => (
                <div key={layer.id} className={`flow-v130-layer flow-v130-layer-${layer.id}`}>
                  <div className="flow-v130-layer-title">
                    <strong>{layer.label}</strong>
                    <span>{layer.nodes.length}</span>
                  </div>
                  <div className="flow-v130-node-list">
                    {layer.nodes.map(renderGraphNode)}
                  </div>
                </div>
              ))}
            </div>
            <div className="flow-v130-edge-list">
              {graph.edges.map(renderGraphEdge)}
            </div>
            <div className="flow-v130-path-strip">
              {graph.paths.map((path) => (
                <button key={path.id} className={highlight.pathId === path.id ? "is-active" : ""} onClick={() => setSelection({ type: "path", id: path.id })}>
                  <strong>{path.id}</strong>
                  <span>{path.path.join(" → ")}</span>
                </button>
              ))}
            </div>
          </div>
          <aside className="flow-v130-detail-panel">
            <div className="flow-v130-detail-head">
              <span>节点/边详情</span>
              <strong>{selectionDetail.title}</strong>
              <small>{selectionDetail.subtitle}</small>
            </div>
            <div className="flow-v130-detail-grid">
              {selectionDetail.fields.map((field) => (
                <div key={field.label} className="flow-v130-detail-row">
                  <span>{field.label}</span>
                  {renderDetailValue(field)}
                </div>
              ))}
            </div>
          </aside>
        </div>
      );
    }
    if (activeTab === "oneHop") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["方向", "对手方", "链", "币种", "金额", "交易笔数", "标签", "证据交易", "操作"]}
          rows={oneHopRows.map((row) => {
            const node = findNodeByEvidence(row);
            return [
              <StatusBadge value={row.direction === "上游" ? "pending" : "success"} label={row.direction} />,
              selectNodeButton(node, row.counterparty),
              <span className="chain">{row.chain}</span>,
              row.token,
              money(row.amount),
              row.txCount,
              renderTags(row.tags),
              row.evidenceTx,
              actionCell(row)
            ];
          })}
        />
      );
    }
    if (activeTab === "edges") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["交易哈希", "区块时间", "from 地址", "from 地址标签", "to 地址", "to 地址标签", "链", "币种", "金额", "折算金额", "项目", "路径关系", "操作"]}
          rows={edgeRows.map((row) => {
            const fromNode = graph.nodes.find((node) => node.id === row.fromNodeId);
            const toNode = graph.nodes.find((node) => node.id === row.toNodeId);
            return [
              <button className="hash-link" onClick={() => copyToClipboard(row.txHash, pushToast, "交易哈希已复制")}>{row.txHash}</button>,
              row.blockTime,
              selectNodeButton(fromNode, row.fromShort),
              renderTags(row.fromTags),
              selectNodeButton(toNode, row.toShort),
              renderTags(row.toTags),
              <span className="chain">{row.chain}</span>,
              row.token,
              money(row.amount),
              money(row.amountUsd),
              row.project,
              <button className="hash-link hash-link-compact" onClick={() => focusGraphSelection({ type: "edge", id: row.id })}>{row.hop} · {row.edgeType}</button>,
              actionCell(row)
            ];
          })}
        />
      );
    }
    if (activeTab === "paths") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["路径ID", "路径列表", "层级", "路径类型", "终点类型", "链", "币种", "累计金额", "关联交易哈希", "操作"]}
          rows={pathGraphRows.map((row) => [
            selectPathButton(row),
            <button className="hash-link hash-link-compact flow-path-inline" onClick={() => focusGraphSelection({ type: "path", id: row.id })}>{row.path.join(" → ")}</button>,
            row.hopLevel,
            row.pathType,
            row.endpointType,
            row.chain,
            row.token,
            money(row.amount),
            row.relatedTxHashes.join(" / "),
            actionCell(row)
          ])}
        />
      );
    }
    if (activeTab === "collect") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["归集候选地址", "链", "地址标签", "来源地址数", "来源项目数", "累计汇入金额", "交易笔数", "可信度", "证据交易", "操作"]}
          rows={collectCandidateRows.map((row) => [selectNodeButton(findNodeForAddress(row.address), row.address), row.chain, renderTags(row.tags), row.sourceAddressCount, row.sourceProjectCount, money(row.amount), row.txCount, row.confidence, row.evidenceTx, actionCell(row)])}
        />
      );
    }
    if (activeTab === "distribute") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["分发候选地址", "链", "地址标签", "下游地址数", "下游项目数", "累计分发金额", "交易笔数", "可信度", "证据交易", "操作"]}
          rows={distributeCandidateRows.map((row) => [selectNodeButton(findNodeForAddress(row.address), row.address), row.chain, renderTags(row.tags), row.downstreamAddressCount, row.downstreamProjectCount, money(row.amount), row.txCount, row.confidence, row.evidenceTx, actionCell(row)])}
        />
      );
    }
    if (activeTab === "cashout") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["出金候选地址", "链", "出金类型", "标签", "累计出金金额", "交易笔数", "可信度", "标签来源", "证据交易", "操作"]}
          rows={cashoutCandidateRows.map((row) => [selectNodeButton(findNodeForAddress(row.address), row.address), row.chain, row.type, renderTags(row.tags), money(row.amount), row.txCount, row.confidence, row.source, row.evidenceTx, actionCell(row)])}
        />
      );
    }
    if (activeTab === "commonCounterparties") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["共同对手方", "链", "关联项目", "关联地址数", "累计金额", "标签", "证据交易", "操作"]}
          rows={commonCounterpartyRows.map((row) => [selectNodeButton(findNodeForAddress(row.address), row.address), row.chain, row.projects.join(" / "), row.relatedAddressCount, money(row.amount), renderTags(row.tags), row.evidenceTx, actionCell(row)])}
        />
      );
    }
    if (activeTab === "crossProject") {
      return (
        <Table
          className="project-detail-table flow-table flow-v130-table"
          columns={["跨项目交叉地址", "链", "命中项目", "全局标签", "项目内标签", "累计金额", "证据交易", "操作"]}
          rows={crossProjectRows.map((row) => [selectNodeButton(findNodeForAddress(row.address), row.address), row.chain, row.projects.join(" / "), renderTags(row.globalTags), renderTags(row.projectTags), money(row.amount), row.evidenceTx, actionCell(row)])}
        />
      );
    }
    return (
      <Table
        className="project-detail-table flow-table flow-v130-table"
        columns={["对手方地址", "链", "类型", "交互方向", "标签", "累计金额", "交易笔数", "证据交易", "操作"]}
        rows={counterpartyRows.map((row) => [selectNodeButton(findNodeForAddress(row.address), row.address), row.chain, row.type, row.direction, renderTags(row.tags), money(row.amount), row.txCount, row.evidenceTx, actionCell(row)])}
      />
    );
  };

  return (
    <section className="panel flow-v130-panel">
      <PanelTitle icon={Network} title="资金流分析结果" />
      <div className="tabs flow-result-tabs">
        {FLOW_ANALYSIS_TABS.map((tab) => (
          <button key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>
      {renderCurrentTable()}
    </section>
  );
}

function FlowPanel({ tab: controlledTab, setTab: setControlledTab, onGenericAction, showAction, pushToast }) {
  const [localTab, setLocalTab] = useState(controlledTab || "edges");
  const [drawerDetail, setDrawerDetail] = useState(null);
  const [copiedText, setCopiedText] = useState("");
  const [keyword, setKeyword] = useState("");
  const [chainFilter, setChainFilter] = useState([]);
  const [tokenFilter, setTokenFilter] = useState([]);
  const [tagFilter, setTagFilter] = useState([]);
  const [dateRange, setDateRange] = useState({ start: "2026-06-01", end: "2026-06-30" });
  const [edgeTypeFilter, setEdgeTypeFilter] = useState("全部边类型");
  const [minCount, setMinCount] = useState("");
  const [pathBasket, setPathBasket] = useState([]);
  const [savedPaths, setSavedPaths] = useState([]);
  const [selectedPathIds, setSelectedPathIds] = useState([]);
  const [expandedPathIds, setExpandedPathIds] = useState([]);
  const [expandedNodeKeys, setExpandedNodeKeys] = useState([]);
  const [pathView, setPathView] = useState("list");
  const [activePathId, setActivePathId] = useState("PATH-0001");
  const [selectedGraphElement, setSelectedGraphElement] = useState(null);
  const [loadingNodeId, setLoadingNodeId] = useState("");
  const [confidenceSort, setConfidenceSort] = useState("高到低");
  const currentTab = controlledTab ?? localTab;
  const setCurrentTab = setControlledTab ?? setLocalTab;
  const tabs = [["edges", "边关系"], ["paths", "路径列表"], ["counterparties", "对手方汇总"], ["collect", "归集候选"], ["distribute", "分发候选"], ["cashout", "出金候选"], ["cross", "跨项目交叉"]];
  const exportLabelMap = {
    edges: "导出边关系",
    paths: "导出路径",
    counterparties: "导出对手方",
    collect: "导出归集候选",
    distribute: "导出分发候选",
    cashout: "导出出金候选",
    cross: "导出跨项目交叉"
  };

  useEffect(() => {
    if (controlledTab) setLocalTab(controlledTab);
  }, [controlledTab]);

  useEffect(() => {
    if (!copiedText) return undefined;
    const timer = window.setTimeout(() => setCopiedText(""), 1600);
    return () => window.clearTimeout(timer);
  }, [copiedText]);

  const edgeRows = [
    {
      from: "TDUk...82xA",
      fromFull: "TDUkx6v2Q8m3fL9Q72ZxA",
      fromTag: "普通来源地址",
      fromTags: { project: ["普通来源地址"], global: ["高频交易地址"], rule: [], third: [] },
      fromInside: false,
      to: "TQ9m...sX",
      toFull: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
      toTag: "疑似归集地址",
      toTags: { project: ["疑似归集地址"], global: ["USDT大额"], rule: ["多地址汇入"], third: [] },
      toInside: true,
      chain: "TRON",
      token: "USDT",
      amount: 128000,
      usd: 128000,
      count: 18,
      first: "2026-06-21 10:14",
      last: "2026-06-29 15:42",
      edgeType: "外部流入",
      label: "多地址汇入",
      project: "东南亚跑分团伙监控"
    },
    {
      from: "TPa8...44c2",
      fromFull: "TPa8dr81A4sC21kP64c2",
      fromTag: "高频来源地址",
      fromTags: { project: ["高频来源地址"], global: ["高频交易地址"], rule: [], third: [] },
      fromInside: false,
      to: "TQ9m...sX",
      toFull: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
      toTag: "疑似归集地址",
      toTags: { project: ["疑似归集地址"], global: ["USDT大额"], rule: ["多地址汇入"], third: [] },
      toInside: true,
      chain: "TRON",
      token: "USDT",
      amount: 90500,
      usd: 90500,
      count: 12,
      first: "2026-06-20 09:28",
      last: "2026-06-29 13:16",
      edgeType: "外部流入",
      label: "高频来源",
      project: "东南亚跑分团伙监控"
    },
    {
      from: "TQ9m...sX",
      fromFull: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
      fromTag: "疑似归集地址",
      fromTags: { project: ["疑似归集地址"], global: ["USDT大额"], rule: ["多地址汇入"], third: [] },
      fromInside: true,
      to: "0x8a6f...5D71",
      toFull: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
      toTag: "疑似跨链中转",
      toTags: { project: ["疑似跨链中转"], global: [], rule: ["高频转出"], third: ["Bridge", "Contract"] },
      toInside: true,
      chain: "BSC",
      token: "USDT",
      amount: 187000,
      usd: 187000,
      count: 6,
      first: "2026-06-24 12:02",
      last: "2026-06-29 13:09",
      edgeType: "内部互转",
      label: "跨链中转",
      project: "东南亚跑分团伙监控"
    },
    {
      from: "0x8a6f...5D71",
      fromFull: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
      fromTag: "疑似跨链中转",
      fromTags: { project: ["疑似跨链中转"], global: [], rule: ["高频转出"], third: ["Bridge", "Contract"] },
      fromInside: true,
      to: "0xBina...Hot",
      toFull: "0xBinanceHotWalletD38c7E1",
      toTag: "Exchange",
      toTags: { project: ["疑似交易所充值地址"], global: ["Exchange"], rule: [], third: ["Binance"] },
      toInside: false,
      chain: "BSC",
      token: "USDT",
      amount: 87500,
      usd: 87500,
      count: 2,
      first: "2026-06-28 18:36",
      last: "2026-06-29 13:09",
      edgeType: "外部流出",
      label: "疑似出金",
      project: "东南亚跑分团伙监控"
    }
  ];
  const pathRows = [
    {
      path: ["TDUk...82xA", "TQ9m...sX", "0x8a6f...5D71", "0xBina...Hot"],
      level: "3 跳",
      start: "TDUk...82xA",
      end: "0xBina...Hot",
      pathType: "归集后出金",
      token: "USDT",
      amount: 128000,
      count: 18,
      first: "2026-06-21 10:14",
      last: "2026-06-29 15:42",
      tags: ["多地址汇入", "疑似出金"],
      chain: "TRON",
      usd: 128000
    },
    {
      path: ["TPa8...44c2", "TQ9m...sX", "0x8a6f...5D71"],
      level: "2 跳",
      start: "TPa8...44c2",
      end: "0x8a6f...5D71",
      pathType: "归集路径",
      token: "USDT",
      amount: 90500,
      count: 12,
      first: "2026-06-20 09:28",
      last: "2026-06-29 13:16",
      tags: ["高频来源", "跨链中转"],
      chain: "TRON",
      usd: 90500
    },
    {
      path: ["TQ9m...sX", "TMix...43aB", "0xWash...2d8F"],
      level: "2 跳",
      start: "TQ9m...sX",
      end: "0xWash...2d8F",
      pathType: "异常路径",
      token: "USDT",
      amount: 360000,
      count: 1,
      first: "2026-06-28 18:32",
      last: "2026-06-28 18:32",
      tags: ["单笔大额", "需复核"],
      chain: "TRON",
      usd: 360000
    }
  ];
  const counterpartyRows = [
    {
      address: "0xBina...Hot",
      full: "0xBinanceHotWalletD38c7E1",
      chain: "BSC",
      tag: "Exchange",
      type: "交易所",
      direction: "仅流出",
      projectCount: 2,
      projects: "东南亚跑分团伙监控 / 博彩平台资金归集分析",
      contactAddressCount: 3,
      count: 11,
      inAmount: 0,
      outAmount: 87500,
      totalAmount: 87500,
      maxAmount: 52000,
      first: "2026-06-28 18:36",
      last: "2026-06-29 13:09",
      tags: ["Exchange", "出金通道"],
      confidence: "高",
      confidenceScore: 92,
      token: "USDT",
      usd: 87500
    },
    {
      address: "0x40E2...29ad",
      full: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
      chain: "Ethereum",
      tag: "Bridge Aggregator",
      type: "Bridge",
      direction: "双向",
      projectCount: 1,
      projects: "东南亚跑分团伙监控",
      contactAddressCount: 2,
      count: 8,
      inAmount: 64000,
      outAmount: 52000,
      totalAmount: 116000,
      maxAmount: 54000,
      first: "2026-06-22 11:14",
      last: "2026-06-28 22:11",
      tags: ["Bridge", "跨链中转"],
      confidence: "中",
      confidenceScore: 68,
      token: "USDC",
      usd: 116000
    }
  ];
  const collectRows = [
    {
      address: "TQ9m...sX",
      full: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
      chain: "TRON",
      tags: ["多地址汇入", "疑似归集"],
      sourceAddressCount: 18,
      sourceProjectCount: 2,
      amount: 2470000,
      count: 1286,
      maxAmount: 128000,
      span: "9 天",
      first: "2026-06-21 10:14",
      last: "2026-06-29 15:42",
      inside: "是",
      confidence: "中",
      confidenceScore: 68,
      reason: "18 个来源地址在 9 天内集中汇入，且来源覆盖 2 个项目。",
      token: "USDT",
      usd: 2470000
    },
    {
      address: "TV8h...2pL",
      full: "TV8h8dW3cK41mA7J2pL",
      chain: "TRON",
      tags: ["归集复核", "待观察"],
      sourceAddressCount: 9,
      sourceProjectCount: 1,
      amount: 682000,
      count: 314,
      maxAmount: 90000,
      span: "4 天",
      first: "2026-06-25 09:10",
      last: "2026-06-29 11:06",
      inside: "否",
      confidence: "待复核",
      confidenceScore: null,
      reason: "多个新地址短时间内向同一地址小额汇入，疑似阶段性归集。",
      token: "USDT",
      usd: 682000
    }
  ];
  const distributeRows = [
    {
      address: "0x8a6f...5D71",
      full: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
      chain: "BSC",
      tags: ["疑似分发", "高频转出"],
      downstreamCount: 9,
      downstreamProjectCount: 2,
      amount: 1930000,
      count: 742,
      maxAmount: 210000,
      span: "6 天",
      first: "2026-06-24 12:02",
      last: "2026-06-29 13:09",
      inside: "是",
      confidence: "中",
      confidenceScore: 73,
      reason: "归集地址向多个下游地址分散转出，存在跨链中转特征。",
      token: "USDT",
      usd: 1930000
    },
    {
      address: "TMix...43aB",
      full: "TMixz42p12R3ZaB",
      chain: "TRON",
      tags: ["异常分发", "待复核"],
      downstreamCount: 5,
      downstreamProjectCount: 0,
      amount: 360000,
      count: 12,
      maxAmount: 180000,
      span: "1 天",
      first: "2026-06-28 18:32",
      last: "2026-06-28 22:06",
      inside: "否",
      confidence: "待复核",
      confidenceScore: null,
      reason: "单日向多个新地址分发，最大单笔金额显著高于历史均值。",
      token: "USDT",
      usd: 360000
    }
  ];
  const cashoutRows = [
    {
      address: "0xBina...Hot",
      full: "0xBinanceHotWalletD38c7E1",
      chain: "BSC",
      type: "交易所",
      tags: ["Binance", "Exchange"],
      source: "Tronscan",
      sourceAddressCount: 3,
      amount: 87500,
      count: 11,
      maxAmount: 52000,
      first: "2026-06-28 18:36",
      last: "2026-06-29 13:09",
      projectCount: 2,
      confidence: "高",
      confidenceScore: 92,
      reason: "项目资金多次流向交易所热钱包，且命中第三方标签库。",
      token: "USDT",
      usd: 87500
    },
    {
      address: "0x40E2...29ad",
      full: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
      chain: "Ethereum",
      type: "Bridge",
      tags: ["Bridge", "跨链通道"],
      source: "第三方标签库",
      sourceAddressCount: 2,
      amount: 116000,
      count: 8,
      maxAmount: 54000,
      first: "2026-06-22 11:14",
      last: "2026-06-28 22:11",
      projectCount: 1,
      confidence: "中",
      confidenceScore: 68,
      reason: "资金流向跨链聚合器地址，存在出金前跨链转换迹象。",
      token: "USDC",
      usd: 116000
    }
  ];
  const crossRows = [
    {
      address: "TQ9m...sX",
      full: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX",
      chain: "TRON",
      globalTag: "高频交易地址",
      currentTag: "疑似归集地址",
      otherTag: "资金出口地址",
      projectCount: 2,
      projects: "东南亚跑分团伙监控 / 博彩平台资金归集分析",
      counterpartyCount: 8,
      amount: 2468000,
      first: "2026-06-21 10:14",
      last: "2026-06-29 15:42",
      type: "同地址多项目",
      token: "USDT",
      usd: 2468000
    },
    {
      address: "0x77e0...7c7B",
      full: "0x77e031F6161b932e3F7dcA91A76Ccc495A5B7c7",
      chain: "Polygon",
      globalTag: "Phishing",
      currentTag: "疑似分发地址",
      otherTag: "历史关联地址",
      projectCount: 2,
      projects: "博彩平台资金归集分析 / 历史黑产地址归档项目",
      counterpartyCount: 4,
      amount: 438000,
      first: "2026-04-21 12:08",
      last: "2026-05-03 08:12",
      type: "共同对手方",
      token: "USDT",
      usd: 438000
    }
  ];

  const allTagOptions = [...new Set([
    ...edgeRows.map((item) => item.label),
    ...pathRows.flatMap((item) => item.tags),
    ...counterpartyRows.flatMap((item) => item.tags),
    ...collectRows.flatMap((item) => item.tags),
    ...distributeRows.flatMap((item) => item.tags),
    ...cashoutRows.flatMap((item) => item.tags),
    ...crossRows.flatMap((item) => [item.globalTag, item.currentTag, item.otherTag])
  ])];

  const withinDateRange = (value) => {
    const day = String(value || "").slice(0, 10);
    if (!day) return true;
    if (dateRange.start && day < dateRange.start) return false;
    if (dateRange.end && day > dateRange.end) return false;
    return true;
  };

  const commonFilter = (record) => {
    const searchTargets = [
      record.from,
      record.to,
      record.start,
      record.end,
      record.address,
      record.projects,
      ...(record.path || []),
      ...(record.tags || []),
      record.globalTag,
      record.currentTag,
      record.otherTag,
      record.label,
      record.type,
      record.pathType
    ].filter(Boolean).join(" ").toLowerCase();
    if (keyword && !searchTargets.includes(keyword.toLowerCase())) return false;
    if (chainFilter.length > 0 && !chainFilter.includes(record.chain)) return false;
    if (tokenFilter.length > 0 && record.token && !tokenFilter.includes(record.token)) return false;
    if (tagFilter.length > 0) {
      const values = new Set([...(record.tags || []), record.label, record.globalTag, record.currentTag, record.otherTag, record.fromTag, record.toTag].filter(Boolean));
      if (!tagFilter.some((item) => values.has(item))) return false;
    }
    const usd = Number(record.usd || record.amount || 0);
    const countValue = Number(record.count || 0);
    if (minCount && countValue < Number(minCount)) return false;
    const lastTime = record.last || record.lastTime;
    if (!withinDateRange(lastTime)) return false;
    if (edgeTypeFilter !== "全部边类型") {
      const edgeType = record.edgeType || record.direction || record.type || record.pathType;
      if (edgeType !== edgeTypeFilter) return false;
    }
    return true;
  };

  const filteredEdges = edgeRows.filter(commonFilter);
  const sortByConfidence = (records) => [...records].sort((left, right) => {
    const leftScore = left.confidenceScore ?? (confidenceSort === "高到低" ? -1 : 101);
    const rightScore = right.confidenceScore ?? (confidenceSort === "高到低" ? -1 : 101);
    return confidenceSort === "低到高" ? leftScore - rightScore : rightScore - leftScore;
  });
  const filteredPaths = savedPaths.filter(commonFilter);
  const filteredCounterparties = sortByConfidence(counterpartyRows.filter(commonFilter));
  const filteredCollect = sortByConfidence(collectRows.filter(commonFilter));
  const filteredDistribute = sortByConfidence(distributeRows.filter(commonFilter));
  const filteredCashout = sortByConfidence(cashoutRows.filter(commonFilter));
  const filteredCross = crossRows.filter(commonFilter);
  const supportsConfidenceSort = ["counterparties", "collect", "distribute", "cashout"].includes(currentTab);

  const notify = (message) => {
    if (pushToast) pushToast(message);
    else setCopiedText(message);
  };

  const exportByTab = () => {
    const label = exportLabelMap[currentTab] || "导出资金流结果";
    notify("导出任务已创建，可在导出任务中查看");
    onGenericAction?.(label, "已按当前筛选条件创建异步导出任务。", [
      detail("导出内容", tabs.find((item) => item[0] === currentTab)?.[1] || "资金流路径"),
      detail("格式", "Excel"),
      detail("时间范围", `${dateRange.start || "-"} 至 ${dateRange.end || "-"}`)
    ]);
  };

  const resetFilters = () => {
    setKeyword("");
    setChainFilter([]);
    setTokenFilter([]);
    setTagFilter([]);
    setDateRange({ start: "2026-06-01", end: "2026-06-30" });
    setEdgeTypeFilter("全部边类型");
    setMinCount("");
  };

  const copyAddress = async (value) => {
    try {
      await window.navigator.clipboard?.writeText(value);
      setCopiedText("地址已复制");
    } catch {
      setCopiedText("当前环境未授予复制权限");
    }
  };

  const renderAddress = (short, full = short) => (
    <div className="flow-address-cell">
      <button className="hash-link hash-link-compact" title={full}>{short}</button>
      <button className="copy-mini" onClick={() => copyAddress(full)} title="复制地址"><Copy size={12} /></button>
    </div>
  );

  const renderTagBundle = (groups = {}) => {
    const allTags = [
      ...(groups.project || []).map((tag) => ({ tag, type: "project", group: "项目内地址标签" })),
      ...(groups.global || []).map((tag) => ({ tag, type: "global", group: "地址全局画像标签" })),
      ...(groups.rule || []).map((tag) => ({ tag, type: "rule", group: "系统规则标签" })),
      ...(groups.third || []).map((tag) => ({ tag, type: "global", group: "第三方标签" }))
    ];
    const title = [
      `项目内地址标签：${groups.project?.join(" / ") || "-"}`,
      `地址全局画像标签：${groups.global?.join(" / ") || "-"}`,
      `系统规则标签：${groups.rule?.join(" / ") || "-"}`,
      `第三方标签：${groups.third?.join(" / ") || "-"}`
    ].join("\n");
    return (
      <div className="tag-row tag-row-compact flow-tag-bundle" title={title}>
        {allTags.length ? allTags.map((item) => <Tag key={`${item.group}-${item.tag}`} type={item.type}>{item.tag}</Tag>) : <span className="muted-text">-</span>}
      </div>
    );
  };

  const renderConfidence = (record) => {
    if (!record.confidenceScore) return <span className="muted-text">--</span>;
    const tone = record.confidenceScore >= 80 ? "success" : record.confidenceScore >= 50 ? "warning" : "danger";
    return <span className={`badge status-${tone}`}>{record.confidence} {record.confidenceScore}%</span>;
  };

  const buildPathTree = (edge) => {
    if (edge.to === "TQ9m...sX" || edge.from === "TQ9m...sX") {
      return {
        id: `${edge.from}-root`,
        hop: "起点",
        address: edge.from,
        chain: edge.chain,
        amount: edge.amount,
        ratio: "100%",
        count: edge.count,
        first: edge.first,
        last: edge.last,
        confidence: "高 92%",
        tags: ["新开户地址", edge.fromTag],
        nodeType: edge.fromInside ? "project" : "external",
        children: [
          {
            id: "collect-hub",
            hop: "1跳",
            address: "TQ9m...sX",
            chain: "TRON",
            amount: edge.amount,
            ratio: "100%",
            count: 18,
            first: edge.first,
            last: edge.last,
            confidence: "中 68%",
            tags: ["疑似归集地址", "多分支合流", "高频沉淀地址"],
            nodeType: "project",
            children: [
              {
                id: "branch-main",
                hop: "2跳",
                address: "0x8a6f...5D71",
                chain: "BSC",
                amount: 105000,
                ratio: "82%",
                count: 6,
                first: "2026-06-24 12:02",
                last: "2026-06-29 13:09",
                confidence: "中 73%",
                tags: ["疑似跨链中转", "风险情报命中"],
                nodeType: "project",
                children: [
                  {
                    id: "exchange-hot-main",
                    hop: "3跳",
                    address: "0xBina...Hot",
                    chain: "BSC",
                    amount: 87500,
                    ratio: "83%",
                    count: 2,
                    first: "2026-06-28 18:36",
                    last: "2026-06-29 13:09",
                    confidence: "高 92%",
                    tags: ["交易所热钱包", "多分支合流", "Exchange"],
                    nodeType: "exchange",
                    mergeNode: true,
                    terminalReason: "命中交易所",
                    children: []
                  }
                ]
              },
              {
                id: "branch-side",
                hop: "2跳",
                address: "0x40E2...29ad",
                chain: "Ethereum",
                amount: 15000,
                ratio: "12%",
                count: 1,
                first: "2026-06-28 22:11",
                last: "2026-06-28 22:11",
                confidence: "中 68%",
                tags: ["Bridge", "疑似分发地址"],
                nodeType: "bridge",
                children: [
                  {
                    id: "exchange-hot-side",
                    hop: "3跳",
                    address: "0xBina...Hot",
                    chain: "BSC",
                    amount: 15000,
                    ratio: "100%",
                    count: 1,
                    first: "2026-06-29 12:48",
                    last: "2026-06-29 12:48",
                    confidence: "高 92%",
                    tags: ["交易所热钱包", "多分支合流"],
                    nodeType: "exchange",
                    mergeNode: true,
                    terminalReason: "命中交易所",
                    children: []
                  }
                ]
              },
              {
                id: "branch-risk",
                hop: "2跳",
                address: "0x91b7...7710",
                chain: "BSC",
                amount: 8000,
                ratio: "6%",
                count: 3,
                first: "2026-06-29 10:18",
                last: "2026-06-29 11:05",
                confidence: "低 35%",
                tags: ["疑似分发地址"],
                nodeType: "external",
                terminalReason: "金额低于阈值",
                children: []
              },
              {
                id: "branch-fresh-1",
                hop: "2跳",
                address: "0xFresh...12ad",
                chain: "BSC",
                amount: 6200,
                ratio: "5%",
                count: 2,
                first: "2026-06-29 09:42",
                last: "2026-06-29 10:20",
                confidence: "低 41%",
                tags: ["新开户地址"],
                nodeType: "external",
                terminalReason: "无下游交易",
                children: []
              },
              {
                id: "branch-fresh-2",
                hop: "2跳",
                address: "0xFresh...44cb",
                chain: "BSC",
                amount: 5800,
                ratio: "4%",
                count: 2,
                first: "2026-06-29 08:56",
                last: "2026-06-29 09:36",
                confidence: "低 38%",
                tags: ["新开户地址"],
                nodeType: "external",
                terminalReason: "无下游交易",
                children: []
              },
              {
                id: "branch-fresh-3",
                hop: "2跳",
                address: "0xFresh...88fe",
                chain: "BSC",
                amount: 5300,
                ratio: "4%",
                count: 1,
                first: "2026-06-29 08:12",
                last: "2026-06-29 08:12",
                confidence: "低 32%",
                tags: ["新开户地址"],
                nodeType: "external",
                terminalReason: "无下游交易",
                children: []
              }
            ],
            hiddenChildCount: 17,
            childLimitHit: true
          }
        ]
      };
    }

    return {
      id: `${edge.from}-root`,
      hop: "起点",
      address: edge.from,
      chain: edge.chain,
      amount: edge.amount,
      ratio: "100%",
      count: edge.count,
      first: edge.first,
      last: edge.last,
      confidence: "中 68%",
      tags: [edge.fromTag],
      nodeType: edge.fromInside ? "project" : "external",
      children: [
        {
          id: `${edge.to}-node`,
          hop: "1跳",
          address: edge.to,
          chain: edge.chain,
          amount: edge.amount,
          ratio: "100%",
          count: edge.count,
          first: edge.first,
          last: edge.last,
          confidence: "中 68%",
          tags: [edge.toTag, edge.label],
          nodeType: edge.toInside ? "project" : "external",
          terminalReason: "达到最大跳数",
          children: []
        }
      ]
    };
  };

  const flattenTree = (node) => [node, ...(node.children || []).flatMap(flattenTree)];

  const updateTreeNode = (tree, nodeId, updater) => {
    if (!tree) return tree;
    if (tree.id === nodeId) return updater(tree);
    if (!tree.children?.length) return tree;
    return {
      ...tree,
      children: tree.children.map((child) => updateTreeNode(child, nodeId, updater))
    };
  };

  const summarizePathTree = (tree) => {
    const nodes = flattenTree(tree);
    return {
      branchCount: Math.max(0, nodes.filter((node) => (node.children || []).length > 1).length),
      exchangeCount: nodes.filter((node) => node.nodeType === "exchange").length,
      mergeCount: nodes.filter((node) => node.mergeNode).length,
      mainPath: nodes.slice(0, 4).map((node) => node.address).join(" → ")
    };
  };

  const nodeTransactions = (node) => {
    if (node.address === "0xBina...Hot") {
      return [
        ["0xb921...7f10", "2026-06-29 13:09", "0x8a6f...5D71", "0xBina...Hot", "BSC", "USDT", "$87.5K", "$87.5K", "2跳 → 3跳", "交易所热钱包"],
        ["0xe1af...02ac", "2026-06-28 22:11", "0x40E2...29ad", "0xBina...Hot", "Ethereum", "USDC", "$15.0K", "$15.0K", "2跳 → 3跳", "多分支合流"],
        ["0x7ac2...17df", "2026-06-29 12:48", "0x91b7...7710", "0xBina...Hot", "BSC", "USDT", "$8.0K", "$8.0K", "2跳 → 3跳", "疑似分发地址"]
      ];
    }
    if (node.address === "TQ9m...sX") {
      return [
        ["0x4ad3...91e8", "2026-06-29 15:42", "TDUk...82xA", "TQ9m...sX", "TRON", "USDT", "$128.0K", "$128.0K", "起点 → 1跳", "疑似归集地址"],
        ["0xd817...ef10", "2026-06-29 13:16", "TPa8...44c2", "TQ9m...sX", "TRON", "USDT", "$90.5K", "$90.5K", "起点 → 1跳", "高频来源"]
      ];
    }
    return [
      ["0x4ad3...91e8", node.last, "TDUk...82xA", node.address, node.chain, "USDT", money(node.amount), money(node.amount), "上游 → 当前节点", node.tags?.[0] || "--"]
    ];
  };

  const getDownstreamCandidates = (node) => {
    if (node.address === "TQ9m...sX") {
      return [
        { address: "0x8a6f...5D71", chain: "BSC", amount: 105000, count: 6, risk: "高 88%", tags: ["疑似跨链中转", "Bridge"], ratio: "82%" },
        { address: "0x40E2...29ad", chain: "Ethereum", amount: 15000, count: 1, risk: "中 68%", tags: ["Bridge", "新地址"], ratio: "12%" },
        { address: "0x91b7...7710", chain: "BSC", amount: 8000, count: 3, risk: "低 35%", tags: ["疑似分发地址"], ratio: "6%" },
        { address: "0xMixer...18A", chain: "TRON", amount: 6200, count: 2, risk: "高 84%", tags: ["混币器", "风险情报命中"], ratio: "5%" },
        { address: "0xFresh...44cb", chain: "BSC", amount: 5800, count: 2, risk: "低 38%", tags: ["新开户地址"], ratio: "4%" },
        { address: "0xFresh...88fe", chain: "BSC", amount: 5300, count: 1, risk: "低 32%", tags: ["新开户地址"], ratio: "4%" }
      ];
    }
    if (node.address === "0x8a6f...5D71") {
      return [
        { address: "0xBina...Hot", chain: "BSC", amount: 87500, count: 2, risk: "高 92%", tags: ["交易所热钱包", "Exchange"], ratio: "83%" },
        { address: "0xOKX...Depo", chain: "BSC", amount: 9600, count: 1, risk: "高 86%", tags: ["OKX", "交易所"], ratio: "9%" },
        { address: "0xBybit...Sub", chain: "BSC", amount: 5400, count: 1, risk: "中 61%", tags: ["交易所"], ratio: "5%" }
      ];
    }
    return [
      { address: "0xLeaf...901c", chain: node.chain, amount: Math.round(node.amount * 0.36), count: 2, risk: "中 55%", tags: ["观察地址"], ratio: "36%" },
      { address: "0xLeaf...23de", chain: node.chain, amount: Math.round(node.amount * 0.24), count: 1, risk: "低 33%", tags: ["新开户地址"], ratio: "24%" }
    ];
  };

  const openTraceNextHop = (path, node) => {
    if (!showAction) return;
    const candidates = getDownstreamCandidates(node);
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "追查下一跳",
      width: 860,
      summaryTitle: "当前节点",
      summary: [
        detail("路径ID", path.id),
        detail("当前地址", node.address),
        detail("当前链", node.chain),
        detail("当前金额", money(node.amount))
      ],
      table: {
        columns: ["下游地址", "链", "交易金额", "交易笔数", "权重/可信度", "标签预览"],
        rows: candidates.map((item) => [
          item.address,
          item.chain,
          money(item.amount),
          `${item.count} 笔`,
          item.risk,
          item.tags.join(" / ")
        ])
      },
      fields: [
        field("选择下游地址", [], "multiselect", candidates.map((item) => item.address)),
        field("操作原因", "", "textarea", [], { placeholder: "请输入继续追查该节点下游的原因" })
      ],
      canConfirm: (values) => values["选择下游地址"]?.length && values["操作原因"]?.trim(),
      confirmText: "确认插入分支",
      onConfirm: (values) => {
        const selected = candidates.filter((item) => values["选择下游地址"].includes(item.address));
        const currentHop = Number(String(node.hop).replace(/\D/g, "")) || 0;
        const nextHop = Math.min(currentHop + 1, 3);
        const nextChildren = selected.map((item) => ({
          id: `${node.id}-${item.address}`,
          hop: `${nextHop}跳`,
          address: item.address,
          chain: item.chain,
          amount: item.amount,
          ratio: item.ratio,
          count: item.count,
          first: "2026-06-29 09:18",
          last: "2026-06-29 15:42",
          confidence: item.risk,
          tags: item.tags,
          nodeType: item.tags.includes("Exchange") || item.tags.includes("交易所热钱包") ? "exchange" : item.tags.includes("Bridge") ? "bridge" : "external",
          mergeNode: item.address === "0xBina...Hot",
          terminalReason: nextHop >= 3 ? "达到最大跳数" : undefined,
          children: []
        }));
        setSavedPaths((current) => current.map((item) => item.id === path.id
          ? {
            ...item,
            generatedTree: updateTreeNode(item.generatedTree || buildPathTree(item.sourceEdge), node.id, (currentNode) => ({
              ...currentNode,
              terminalReason: undefined,
              children: [...(currentNode.children || []), ...nextChildren]
            }))
          }
          : item));
        setExpandedPathIds((current) => [...new Set([...current, path.id])]);
        notify("已在当前节点下追加新的下游分支");
      }
    });
  };

  const openNodeTransactions = (path, node) => {
    const inAmount = Math.round(node.amount / ((Number(String(node.ratio || "").replace("%", "")) || 100) / 100));
    const outAmount = node.children?.length ? node.children.reduce((sum, child) => sum + child.amount, 0) : Math.round(node.amount * 0.82);
    const balance = Math.max(0, inAmount - outAmount);
    openDetail({
      kind: "path-node-transactions",
      title: node.address,
      subtitle: "节点交易核对",
      tags: node.tags,
      sections: [
        {
          title: "资金留存分析",
          items: [
            detail("进账总额", money(inAmount)),
            detail("出账总额", money(outAmount)),
            detail("当前余额（留存资金）", money(balance)),
            detail("当前节点关系", `${node.hop} · ${path.id}`)
          ]
        },
        {
          title: "精简交易流水",
          table: {
            columns: ["TxID", "交易时间", "from", "to", "币种", "交易金额", "Gas Fee", "当前路径关系", "操作"],
            rows: nodeTransactions(node).map((row, index) => [
              row[0],
              row[1],
              row[2],
              row[3],
              row[5],
              row[6],
              index === 0 ? "2.1" : index === 1 ? "0.46" : "0.08",
              row[8],
              <RowActions actions={["复制哈希", "跳转浏览器"]} onAction={(action) => notify(action === "复制哈希" ? "交易哈希已复制" : "已模拟跳转区块浏览器")} />
            ])
          }
        }
      ]
    });
  };

  const openAddressDetailInNewTab = (node) => {
    const target = `${window.location.pathname}#page=addressDetail&address=${encodeURIComponent(node.address)}`;
    window.open(target, "_blank", "noopener,noreferrer");
    notify("已在新标签页打开地址详情");
  };

  const openNodeExportTask = (path, node) => {
    if (!showAction) return;
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "创建导出任务",
      width: 760,
      summaryTitle: "导出对象",
      summary: [
        detail("路径ID", path.id),
        detail("当前地址", node.address),
        detail("当前链", node.chain)
      ],
      fields: [
        field("导出范围", "仅导出当前单条路径", "radio", ["仅导出当前单条路径", "导出当前地址及其所有下游"]),
        field("导出格式", "Excel/CSV", "radio", ["Excel/CSV", "PDF 研判报告"]),
        field("导出内容", ["交易流水", "路径节点"], "multiselect", ["交易流水", "路径节点", "标签信息", "风险摘要"]),
        field("操作原因", "", "textarea", [], { placeholder: "请输入导出该路径或地址链路的原因" })
      ],
      canConfirm: (values) => values["导出内容"]?.length && values["操作原因"]?.trim(),
      confirmText: "创建任务",
      onConfirm: (values) => {
        onGenericAction?.("创建导出任务", "导出任务已加入下载中心 / 任务管理。", [
          detail("路径ID", path.id),
          detail("导出范围", values["导出范围"]),
          detail("导出格式", values["导出格式"])
        ]);
        notify("导出任务已创建");
      }
    });
  };

  const openPathNodeDetail = (path, node) => {
    openDetail({
      kind: "path-node",
      title: node.address,
      subtitle: "关联交易明细",
      tags: node.tags,
      sections: [
        {
          title: "节点信息",
          items: [
            detail("跳数", node.hop),
            detail("链", node.chain),
            detail("当前节点金额", money(node.amount)),
            detail("分流比例", node.ratio || "--"),
            detail("交易笔数", `${node.count} 笔`),
            detail("时间范围", `${node.first} 至 ${node.last}`),
            detail("可信度", node.confidence || "--"),
            detail("终止原因", node.terminalReason || "--")
          ]
        },
        {
          title: "关联交易明细",
          table: {
            columns: ["交易哈希", "时间", "from", "to", "链", "币种", "金额", "USD估值", "当前路径关系", "标签"],
            rows: nodeTransactions(node)
          }
        }
      ]
    });
  };

  const transactionRows = (seed) => [
    ["0x4ad3...91e8", seed.last || "2026-06-29 15:42", seed.from || seed.start || "TQ9m...sX", seed.to || seed.end || "0xBina...Hot", seed.token || "USDT", money(seed.maxAmount || 128000), money(seed.maxAmount || 128000), <StatusBadge value="success" />, <StatusBadge value="confirmed" />, <button className="link">查看交易详情</button>],
    ["0xb921...7f10", "2026-06-29 13:09", seed.from || "0x8a6f...5D71", seed.to || "0xBina...Hot", seed.token || "USDT", money(87500), money(87500), <StatusBadge value="success" />, <StatusBadge value="confirmed" />, <button className="link">查看交易详情</button>],
    ["0xe1af...02ac", "2026-06-28 22:11", seed.from || "0x40E2...29ad", seed.to || "0xBina...Hot", seed.token || "USDC", money(54000), money(54000), <StatusBadge value="success" />, <StatusBadge value="confirmed" />, <button className="link">查看交易详情</button>]
  ];

  const getHopNumber = (node) => Number(String(node?.hop || "").replace(/\D/g, "")) || 0;

  const collectGraphEdges = (node, parent = null, edges = []) => {
    if (parent) {
      edges.push({
        id: `${parent.id}-${node.id}`,
        from: parent,
        to: node,
        chain: node.chain,
        token: node.chain?.includes("Ethereum") ? "USDC" : "USDT",
        amount: node.amount,
        count: node.count,
        ratio: node.ratio || "--",
        first: node.first,
        last: node.last,
        tags: [...(parent.tags || []), ...(node.tags || [])],
        dashed: parent.nodeType === "bridge" || node.nodeType === "bridge" || String(node.chain).includes("/")
      });
    }
    (node.children || []).forEach((child) => collectGraphEdges(child, node, edges));
    return edges;
  };

  const getNodeRole = (node) => {
    if (node.nodeType === "exchange") return "Exchange";
    if (node.nodeType === "bridge") return "Bridge / 跨链中转";
    if ((node.tags || []).some((tag) => tag.includes("归集"))) return "疑似归集";
    if ((node.tags || []).some((tag) => tag.includes("分发"))) return "疑似分发";
    if (node.nodeType === "project") return "项目监控地址";
    return node.hop === "起点" ? "起点地址" : "中转地址";
  };

  const getFlowNodeTagGroups = (node) => {
    const groups = { project: [], global: [], rule: [], third: [] };
    (node.tags || []).forEach((tag) => {
      if (/(Exchange|交易所|Binance|OKX|Bybit|Bridge|混币器)/.test(tag)) {
        groups.third.push(tag);
        return;
      }
      if (/(风险情报命中|多分支合流|高频入金|高频来源|无下游交易)/.test(tag)) {
        groups.rule.push(tag);
        return;
      }
      groups.project.push(tag);
    });
    return groups;
  };

  const getProjectFlowTransactions = (path, selection) => {
    const tree = path?.generatedTree || (path?.sourceEdge ? buildPathTree(path.sourceEdge) : null);
    if (!tree) return [];
    if (selection?.type === "node") {
      return nodeTransactions(selection.node).map((row) => ({
        hash: row[0],
        time: row[1],
        relation: row[8],
        from: row[2],
        to: row[3],
        chain: row[4],
        token: row[5],
        amount: row[6],
        path: path.id,
        status: "成功"
      }));
    }
    if (selection?.type === "edge") {
      const edge = selection.edge;
      return nodeTransactions(edge.to).slice(0, 3).map((row, index) => ({
        hash: row[0],
        time: index === 0 ? edge.last : row[1],
        relation: `${edge.from.hop} → ${edge.to.hop}`,
        from: edge.from.address,
        to: edge.to.address,
        chain: edge.chain,
        token: edge.token,
        amount: index === 0 ? money(edge.amount) : row[6],
        path: path.id,
        status: "成功"
      }));
    }
    return flattenTree(tree).slice(0, 5).flatMap((node) => nodeTransactions(node).slice(0, 1)).map((row) => ({
      hash: row[0],
      time: row[1],
      relation: row[8],
      from: row[2],
      to: row[3],
      chain: row[4],
      token: row[5],
      amount: row[6],
      path: path.id,
      status: "成功"
    })).slice(0, 5);
  };

  const traceNextHopInline = (path, node) => {
    if (getHopNumber(node) >= 3) {
      notify("已达到最大跳数，无法继续追查");
      return;
    }
    const candidates = getDownstreamCandidates(node).slice(0, 2);
    setLoadingNodeId(node.id);
    window.setTimeout(() => {
      const nextHop = Math.min(getHopNumber(node) + 1, 3);
      const nextChildren = candidates.map((item) => ({
        id: `${node.id}-${item.address}-${Date.now()}`,
        hop: `${nextHop}跳`,
        address: item.address,
        chain: item.chain,
        amount: item.amount,
        ratio: item.ratio,
        count: item.count,
        first: "2026-06-29 09:18",
        last: "2026-06-29 15:42",
        confidence: item.risk,
        tags: item.tags,
        nodeType: item.tags.includes("Exchange") || item.tags.includes("交易所热钱包") || item.tags.includes("交易所") ? "exchange" : item.tags.includes("Bridge") ? "bridge" : "external",
        mergeNode: item.address === "0xBina...Hot",
        terminalReason: nextHop >= 3 ? "达到最大跳数" : undefined,
        children: []
      }));
      setSavedPaths((current) => current.map((item) => item.id === path.id
        ? {
          ...item,
          generatedTree: updateTreeNode(item.generatedTree || buildPathTree(item.sourceEdge), node.id, (currentNode) => ({
            ...currentNode,
            terminalReason: undefined,
            children: [...(currentNode.children || []), ...nextChildren]
          }))
        }
        : item));
      setLoadingNodeId("");
      notify(nextChildren.length ? "已展开下一跳分支" : "未发现符合条件的下一跳交易");
    }, 700);
  };

  const addToPathBasket = (edge) => {
    setPathBasket((current) => current.some((item) => item.from === edge.from && item.to === edge.to)
      ? current
      : [...current, edge]);
    notify("已加入路径分析");
  };

  const makeSavedPath = (edge, index) => ({
    id: `PATH-${String(index).padStart(4, "0")}`,
    path: [edge.from, edge.to],
    level: "1 跳",
    start: edge.from,
    end: edge.to,
    direction: edge.edgeType === "外部流入" ? "转入来源" : "转出去向",
    seedEdge: `${edge.from} → ${edge.to}`,
    chain: edge.chain,
    token: edge.token,
    amount: edge.amount,
    usd: edge.usd,
    count: edge.count,
    first: edge.first,
    last: edge.last,
    edgeType: edge.edgeType,
    status: "待生成",
    pathType: edge.label,
    endpointType: "-",
    creator: "林研判",
    createdAt: "2026-06-30 14:26",
    tags: [edge.label, edge.edgeType],
    sourceEdge: edge,
    generatedTree: buildPathTree(edge)
  });

  const makeDemoPaths = () => {
    const pathOne = {
      ...makeSavedPath(edgeRows[0], 1),
      status: "已生成",
      direction: "转出去向",
      level: "3 跳",
      start: "TDUk...82xA",
      end: "0xBina...Hot",
      endpointType: "交易所",
      pathType: "归集后出金",
      seedEdge: "TDUk...82xA → TQ9m...sX",
      path: ["TDUk...82xA", "TQ9m...sX", "0x8a6f...5D71", "0xBina...Hot"],
      generatedTree: buildPathTree(edgeRows[0])
    };
    const pathTwo = {
      ...makeSavedPath(edgeRows[1], 2),
      status: "已生成",
      direction: "转入来源",
      level: "1 跳",
      start: "0xFrosh...88fa",
      end: "TDUk...82xA",
      chain: "TRON",
      token: "USDT",
      amount: 90500,
      count: 42,
      endpointType: "项目监控地址",
      pathType: "高频来源",
      seedEdge: "0xFrosh...88fa → TDUk...82xA",
      path: ["0xFrosh...88fa", "TDUk...82xA"],
      generatedTree: {
        id: "source-high-frequency",
        hop: "起点",
        address: "0xFrosh...88fa",
        fullAddress: "0xFroshA921983FcB88fa",
        chain: "TRON",
        amount: 90500,
        ratio: "100%",
        count: 42,
        first: "2026-06-20 09:28",
        last: "2026-06-29 13:16",
        confidence: "中 71%",
        tags: ["高频来源", "未审计地址"],
        nodeType: "external",
        children: [
          {
            id: "project-source-target",
            hop: "1跳",
            address: "TDUk...82xA",
            fullAddress: "TDUkx6v2Q8m3fL9Q72ZxA",
            chain: "TRON",
            amount: 90500,
            ratio: "100%",
            count: 42,
            first: "2026-06-20 09:28",
            last: "2026-06-29 13:16",
            confidence: "高 88%",
            tags: ["项目监控地址", "高频入金"],
            nodeType: "project",
            terminalReason: "当前项目监控地址",
            children: []
          }
        ]
      }
    };
    const pathThree = {
      ...makeSavedPath(edgeRows[2], 3),
      status: "已生成",
      direction: "转出去向",
      level: "3 跳",
      start: "TDUk...82xA",
      end: "0xOKX...Depo",
      chain: "TRON / BSC",
      token: "USDT",
      amount: 116000,
      count: 8,
      endpointType: "交易所",
      pathType: "跨链中转",
      seedEdge: "TDUk...82xA → Bridge",
      path: ["TDUk...82xA", "Bridge", "0x8a6f...5D71", "0xOKX...Depo"],
      generatedTree: {
        id: "cross-chain-root",
        hop: "起点",
        address: "TDUk...82xA",
        fullAddress: "TDUkx6v2Q8m3fL9Q72ZxA",
        chain: "TRON",
        amount: 116000,
        ratio: "100%",
        count: 8,
        first: "2026-06-22 11:14",
        last: "2026-06-28 22:11",
        confidence: "高 86%",
        tags: ["项目监控地址", "起点"],
        nodeType: "project",
        children: [
          {
            id: "bridge-hop",
            hop: "1跳",
            address: "Bridge",
            fullAddress: "0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad",
            chain: "TRON / Ethereum",
            amount: 116000,
            ratio: "100%",
            count: 8,
            first: "2026-06-22 11:14",
            last: "2026-06-28 22:11",
            confidence: "中 68%",
            tags: ["Bridge", "跨链中转"],
            nodeType: "bridge",
            children: [
              {
                id: "bridge-bsc-target",
                hop: "2跳",
                address: "0x8a6f...5D71",
                fullAddress: "0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71",
                chain: "BSC",
                amount: 96000,
                ratio: "83%",
                count: 5,
                first: "2026-06-24 12:02",
                last: "2026-06-29 13:09",
                confidence: "中 73%",
                tags: ["疑似跨链中转", "疑似分发地址"],
                nodeType: "project",
                children: [
                  {
                    id: "okx-deposit-end",
                    hop: "3跳",
                    address: "0xOKX...Depo",
                    fullAddress: "0xOKXDepositClusterA91c",
                    chain: "BSC",
                    amount: 82000,
                    ratio: "85%",
                    count: 3,
                    first: "2026-06-28 20:12",
                    last: "2026-06-29 12:31",
                    confidence: "高 89%",
                    tags: ["Exchange", "OKX Deposit Cluster"],
                    nodeType: "exchange",
                    terminalReason: "命中交易所",
                    children: []
                  }
                ]
              }
            ]
          }
        ]
      }
    };
    return [pathOne, pathTwo, pathThree];
  };

  useEffect(() => {
    setSavedPaths((current) => current.length ? current : makeDemoPaths());
    setSelectedPathIds((current) => current.length ? current : ["PATH-0001"]);
    setExpandedPathIds((current) => current.length ? current : ["PATH-0001"]);
  }, []);

  const savePathBasket = () => {
    if (!pathBasket.length) return;
    setSavedPaths((current) => [...current, ...pathBasket.map((edge, index) => makeSavedPath(edge, current.length + index + 1))]);
    setPathBasket([]);
    setCurrentTab("paths");
    notify("已保存到路径列表");
  };

  const openGeneratePathForm = (paths) => {
    const targets = paths.filter(Boolean);
    if (!targets.length || !showAction) return;
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "生成资金流路径",
      width: 760,
      summaryTitle: "生成对象",
      summary: [detail("路径数量", `${targets.length} 条`), detail("路径ID", targets.map((item) => item.id).join(" / "))],
      fields: [
        field("路径方向", "转出去向", "radio", ["转出去向", "转入来源", "双向扩展"]),
        field("最大跳数", "3 跳", "select", ["1 跳", "2 跳", "3 跳"]),
        field("查询时间范围", dateRange, "daterange"),
        field("链", [...new Set(targets.map((item) => item.chain))], "multiselect", [...new Set(targets.map((item) => item.chain))]),
        field("币种", [...new Set(targets.map((item) => item.token))], "multiselect", [...new Set(targets.map((item) => item.token))]),
        field("最小交易金额", "", "number", [], { placeholder: "可为空" }),
        field("最小交易笔数", "5", "number"),
        field("每层最多扩展节点", "Top 20", "select", ["Top 10", "Top 20", "Top 50"]),
        field("终止条件", ["命中交易所", "命中跨链桥", "无下游交易", "达到最大跳数"], "multiselect", ["命中交易所", "命中跨链桥", "无下游交易", "达到最大跳数"]),
        field("重复节点处理", "合并重复节点", "radio", ["合并重复节点", "保留重复路径"]),
        field("操作原因", "", "textarea", [], { placeholder: "请输入生成路径原因" })
      ],
      canConfirm: (values) => values["操作原因"]?.trim() && values["链"]?.length && values["币种"]?.length,
      confirmText: "生成路径",
      onConfirm: () => {
        const ids = new Set(targets.map((item) => item.id));
        setSavedPaths((current) => current.map((item) => ids.has(item.id) ? { ...item, status: "生成中" } : item));
        notify("路径生成任务已提交");
        window.setTimeout(() => {
          setSavedPaths((current) => current.map((item) => {
            if (!ids.has(item.id)) return item;
            const nodes = flattenTree(item.generatedTree || buildPathTree(item.sourceEdge));
            const lastNode = nodes[nodes.length - 1];
            return {
              ...item,
              status: "已生成",
              level: "3 跳",
              endpointType: lastNode?.nodeType === "exchange" ? "交易所" : lastNode?.nodeType === "bridge" ? "跨链桥" : "外部地址",
              path: nodes.slice(0, 4).map((node) => node.address),
              end: lastNode?.address || item.end
            };
          }));
          setExpandedPathIds((current) => [...new Set([...current, ...targets.map((item) => item.id)])]);
          notify("路径已生成");
        }, 1200);
      }
    });
  };

  const removeSavedPath = (path) => {
    showAction?.({
      kind: "status",
      hideKindTag: true,
      title: "移除路径",
      width: 680,
      description: "确认从路径列表中移除该路径？移除后不会删除原始交易、边关系和地址数据。",
      summaryTitle: "路径信息",
      summary: [detail("路径ID", path.id), detail("初始边", path.seedEdge)],
      fields: [field("操作原因", "", "textarea", [], { placeholder: "请输入移除路径原因" })],
      canConfirm: (values) => values["操作原因"]?.trim(),
      confirmText: "确认移除",
      confirmTone: "danger",
      onConfirm: () => {
        setSavedPaths((current) => current.filter((item) => item.id !== path.id));
        setSelectedPathIds((current) => current.filter((id) => id !== path.id));
        notify("路径已移除");
      }
    });
  };

  const openTagForm = (address, title = "给地址打标签") => {
    if (!showAction) {
      notify("已打开打标签表单");
      return;
    }
    const tagOptions = {
      "人工标签": ["重点监控地址", "待复核地址", "观察地址", "疑似跨链中转"],
      "案件标签": ["疑似归集地址", "疑似分发地址", "疑似交易所充值地址", "资金出口地址"]
    };
    const allTagNames = Object.values(tagOptions).flat();
    showAction({
      kind: "form",
      hideKindTag: true,
      title,
      width: 760,
      summaryTitle: "当前项目",
      summary: [detail("地址", address), detail("适用范围", "当前项目内地址标签")],
      fields: [
        field("标签类型", "人工标签", "radio", ["人工标签", "案件标签"]),
        field("标签名称", [], "creatable-multiselect", (values) => tagOptions[values["标签类型"]] || [], { placeholder: "搜索或新增项目内地址标签" }),
        field("可信度", "待复核", "select", ["高", "中", "低", "待复核"]),
        field("操作原因", "", "textarea", [], { placeholder: "请输入本次打标原因" })
      ],
      normalizeValues: (values) => {
        const visible = tagOptions[values["标签类型"]] || [];
        const selected = Array.isArray(values["标签名称"]) ? values["标签名称"] : [];
        return { ...values, "标签名称": selected.filter((item) => visible.includes(item) || !allTagNames.includes(item)) };
      },
      canConfirm: (values) => values["标签名称"]?.length && values["操作原因"]?.trim(),
      confirmText: "确认打标",
      onConfirm: () => notify("标签已添加，标签记录已更新")
    });
  };

  const openLabelRecordDrawer = (address) => openDetail({
    kind: "tag-records",
    title: `${address} · 标签记录`,
    subtitle: "当前项目内标签操作记录",
    sections: [
      {
        title: "标签记录",
        table: {
          columns: ["操作时间", "操作人", "操作类型", "标签类型", "标签名称", "修改前", "修改后", "操作原因"],
          rows: [
            ["2026-06-29 16:12", "林研判", "新增标签", "案件标签", "疑似归集地址", "-", "已添加", "资金流路径复核后打标"],
            ["2026-06-28 18:43", "周分析", "编辑标签", "人工标签", "重点监控地址", "待复核", "中", "补充交易明细后调整可信度"]
          ]
        }
      }
    ]
  });

  const visiblePaths = filteredPaths.length ? filteredPaths : savedPaths;
  const activePath = visiblePaths.find((item) => item.id === activePathId) || visiblePaths[0];
  const activeTree = activePath ? (activePath.generatedTree || buildPathTree(activePath.sourceEdge)) : null;
  const activeNodes = activeTree ? flattenTree(activeTree) : [];
  const activeEdges = activeTree ? collectGraphEdges(activeTree) : [];
  const activeOverview = activeTree ? summarizePathTree(activeTree) : null;
  const activeTransactions = activePath ? getProjectFlowTransactions(activePath, selectedGraphElement) : [];

  const selectFlowPath = (path) => {
    setActivePathId(path.id);
    setSelectedGraphElement(null);
    setExpandedPathIds((current) => [...new Set([...current, path.id])]);
  };

  const renderPathLinearNode = (path, node, depth = 0) => (
    <React.Fragment key={`${path.id}-linear-${node.id}`}>
      <div className="project-flow-linear-node" style={{ marginLeft: `${depth * 16}px` }}>
        <div className="project-flow-linear-head">
          <span>{depth === 0 ? "起点" : node.hop}</span>
          <strong>{node.address}</strong>
        </div>
        <div className="project-flow-linear-meta">
          {node.chain} · {money(node.amount)} · {node.ratio || "--"} · {node.count} 笔
        </div>
        <div className="project-flow-linear-meta">{node.first} 至 {node.last}</div>
        {renderTagBundle(getFlowNodeTagGroups(node))}
        {node.terminalReason ? <div className="node-terminal">终止原因：{node.terminalReason}</div> : null}
        <div className="flow-path-actions">
          <button className="primary" disabled={getHopNumber(node) >= 3 || loadingNodeId === node.id} title={getHopNumber(node) >= 3 ? "已达到最大跳数，无法继续追查" : ""} onClick={() => traceNextHopInline(path, node)}>
            {loadingNodeId === node.id ? "追查中..." : "追查下一跳"}
          </button>
          <button onClick={() => openNodeTransactions(path, node)}>查看交易</button>
        </div>
      </div>
      {(node.children || []).map((child) => renderPathLinearNode(path, child, depth + 1))}
    </React.Fragment>
  );

  const renderProjectFlowSidePanel = () => {
    if (!activePath || !activeTree) return <div className="flow-empty-state"><strong>暂无路径详情</strong></div>;
    if (selectedGraphElement?.type === "node") {
      const node = selectedGraphElement.node;
      return (
        <aside className="project-flow-side-panel">
          <button className="link" onClick={() => setSelectedGraphElement(null)}>返回路径线性明细</button>
          <div className="project-flow-side-title">
            <span>节点详情</span>
            <strong>{node.address}</strong>
          </div>
          <div className="detail-list compact-detail-list">
            {[
              detail("地址", node.fullAddress || node.address),
              detail("地址简称", node.address),
              detail("链", node.chain),
              detail("节点角色", getNodeRole(node)),
              detail("地址类型", node.nodeType === "exchange" ? "交易所地址" : node.nodeType === "bridge" ? "合约地址" : "普通地址"),
              detail("风险等级", node.confidence || "--"),
              detail("当前余额", money(Math.max(0, Math.round(node.amount * 0.18)))),
              detail("累计流入", money(node.amount)),
              detail("累计流出", money(Math.round(node.amount * 0.82))),
              detail("交易笔数", `${node.count} 笔`),
              detail("首次交易时间", node.first),
              detail("最近交易时间", node.last),
              detail("终止原因", node.terminalReason || "--")
            ].map((item) => <div key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>)}
          </div>
          <div className="tag-row tag-row-compact">
            {(node.tags || []).map((tag) => <Tag key={tag} type={node.nodeType === "exchange" ? "rule" : node.nodeType === "bridge" ? "global" : "project"}>{tag}</Tag>)}
          </div>
          <div className="flow-path-actions">
            <button className="primary" disabled={getHopNumber(node) >= 3 || loadingNodeId === node.id} title={getHopNumber(node) >= 3 ? "已达到最大跳数，无法继续追查" : ""} onClick={() => traceNextHopInline(activePath, node)}>
              {loadingNodeId === node.id ? "追查中..." : "追查下一跳"}
            </button>
            <button onClick={() => openNodeTransactions(activePath, node)}>查看交易</button>
            <button onClick={() => openNodeExportTask(activePath, node)}>创建导出任务</button>
          </div>
        </aside>
      );
    }
    if (selectedGraphElement?.type === "edge") {
      const edge = selectedGraphElement.edge;
      return (
        <aside className="project-flow-side-panel">
          <button className="link" onClick={() => setSelectedGraphElement(null)}>返回路径线性明细</button>
          <div className="project-flow-side-title">
            <span>资金流向详情</span>
            <strong>{edge.from.address} → {edge.to.address}</strong>
          </div>
          <div className="detail-list compact-detail-list">
            {[
              detail("from", edge.from.address),
              detail("to", edge.to.address),
              detail("链", edge.chain),
              detail("币种", edge.token),
              detail("聚合金额", money(edge.amount)),
              detail("交易笔数", `${edge.count} 笔`),
              detail("占比", edge.ratio),
              detail("首次交易时间", edge.first),
              detail("最近交易时间", edge.last),
              detail("命中标签", edge.tags.slice(0, 4).join(" / ") || "--"),
              detail("所属路径", activePath.id)
            ].map((item) => <div key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>)}
          </div>
          <Table
            className="compact-table project-flow-side-table"
            columns={["交易哈希", "时间", "from", "to", "币种", "数量", "状态"]}
            rows={getProjectFlowTransactions(activePath, { type: "edge", edge }).slice(0, 3).map((row) => [row.hash, row.time, row.from, row.to, row.token, row.amount, row.status])}
          />
        </aside>
      );
    }
    return (
      <aside className="project-flow-side-panel">
        <div className="project-flow-side-title">
          <span>路径线性明细</span>
          <strong>{activePath.id}</strong>
        </div>
        <div className="project-flow-linear-list">
          {renderPathLinearNode(activePath, activeTree)}
        </div>
      </aside>
    );
  };

  const openDetail = (detail, focus) => setDrawerDetail({ ...detail, focus });

  return (
    <section className="panel">
      <PanelTitle
        icon={GitBranch}
        title="资金流路径"
        action={<button className="link" onClick={exportByTab}>{exportLabelMap[currentTab]}</button>}
      />
      <div className="sub-tabs">
        {tabs.map(([id, label]) => <button key={id} className={currentTab === id ? "active" : ""} onClick={() => setCurrentTab(id)}>{label}</button>)}
      </div>
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox"><Search size={16} /><input placeholder="搜索地址 / 对手方地址" value={keyword} onChange={(event) => setKeyword(event.target.value)} /></div>
          <FilterMultiSelect label="链" options={chains} values={chainFilter} onChange={setChainFilter} />
          <FilterMultiSelect label="币种" options={["USDT", "USDC", "TRX", "ETH", "BNB"]} values={tokenFilter} onChange={setTokenFilter} />
          <DateRangeField label="时间范围" value={dateRange} onChange={setDateRange} />
          {supportsConfidenceSort ? (
            <select className="filter-select" value={confidenceSort} onChange={(event) => setConfidenceSort(event.target.value)}>
              <option>高到低</option>
              <option>低到高</option>
            </select>
          ) : null}
          <select className="filter-select" value={edgeTypeFilter} onChange={(event) => setEdgeTypeFilter(event.target.value)}>
            <option>全部边类型</option>
            <option>外部流入</option>
            <option>外部流出</option>
            <option>内部互转</option>
            <option>项目外交互</option>
            <option>归集路径</option>
            <option>归集后出金</option>
            <option>异常路径</option>
            <option>交易所</option>
            <option>Bridge</option>
            <option>同地址多项目</option>
            <option>共同对手方</option>
          </select>
          <FilterMultiSelect label="标签" options={allTagOptions} values={tagFilter} onChange={setTagFilter} />
          <label className="toolbar-inline-number">
            <span>最小交易笔数</span>
            <input value={minCount} onChange={(event) => setMinCount(event.target.value)} placeholder="例如 5" />
          </label>
          <button onClick={resetFilters}><RefreshCcw size={16} /> 重置</button>
        </div>
      </Toolbar>
      {copiedText ? <div className="flow-copy-notice">{copiedText}</div> : null}
      {pathBasket.length > 0 && (
        <div className="path-basket">
          <div className="path-basket-head">
            <strong>路径分析篮（{pathBasket.length}）</strong>
            <div>
              <button className="primary" onClick={savePathBasket}>保存路径</button>
              <button onClick={() => setPathBasket([])}>清空</button>
            </div>
          </div>
          <Table
            className="compact-table"
            columns={["from", "to", "链", "币种", "累计金额", "交易笔数", "边类型", "操作"]}
            rows={pathBasket.map((edge) => [
              edge.from,
              edge.to,
              edge.chain,
              edge.token,
              money(edge.amount),
              edge.count,
              edge.edgeType,
              <button className="link" onClick={() => setPathBasket((current) => current.filter((item) => item !== edge))}>移除</button>
            ])}
          />
        </div>
      )}
      {currentTab === "edges" && (
        <Table
          className="project-detail-table flow-table"
          columns={["from 地址", "from 标签", "from 是否项目内", "to 地址", "to 标签", "to 是否项目内", "链", "币种", "累计金额", "折算金额", "交易笔数", "首次交互时间", "最后交互时间", "边类型", "命中项目", "操作"]}
          rows={filteredEdges.map((edge) => [
            renderAddress(edge.from, edge.fromFull),
            renderTagBundle(edge.fromTags),
            edge.fromInside ? "是" : "否",
            renderAddress(edge.to, edge.toFull),
            renderTagBundle(edge.toTags),
            edge.toInside ? "是" : "否",
            <span className="chain">{edge.chain}</span>,
            edge.token,
            money(edge.amount),
            money(edge.usd),
            edge.count,
            edge.first,
            edge.last,
            edge.edgeType,
            edge.project,
            <RowActions className="row-actions-compact" actions={["详情", "加入路径"]} onAction={(action) => action === "详情"
              ? openDetail({
                kind: "edge",
                title: `${edge.from} → ${edge.to}`,
                subtitle: "资金边详情",
                tags: [edge.label, edge.edgeType],
                sections: [
                  { title: "基础信息", items: [detail("from 地址", edge.fromFull), detail("to 地址", edge.toFull), detail("链", edge.chain), detail("币种", edge.token), detail("边类型", edge.edgeType), detail("from 是否项目内", edge.fromInside ? "是" : "否"), detail("to 是否项目内", edge.toInside ? "是" : "否"), detail("命中项目", edge.project)] },
                  { title: "地址标签信息", content: <div className="drawer-label-grid"><div><strong>from 地址标签</strong>{renderTagBundle(edge.fromTags)}</div><div><strong>to 地址标签</strong>{renderTagBundle(edge.toTags)}</div></div> },
                  { title: "聚合统计", items: [detail("累计金额", money(edge.amount)), detail("折算金额", money(edge.usd)), detail("交易笔数", `${edge.count} 笔`), detail("最大单笔金额", money(Math.max(edge.amount * 0.42, 52000))), detail("最小单笔金额", money(Math.max(edge.amount / edge.count * 0.28, 1200))), detail("平均单笔金额", money(Math.round(edge.amount / edge.count))), detail("首次交互时间", edge.first), detail("最后交互时间", edge.last)] },
                  { title: "该边包含的交易明细列表", table: { columns: ["交易哈希", "时间", "from", "to", "链", "币种", "金额", "交易状态", "确认状态"], rows: transactionRows(edge).map((row) => [row[0], row[1], row[2], row[3], edge.chain, row[4], row[5], row[7], row[8]]) } }
                ],
                actions: [
                  { label: "加入路径", onClick: () => addToPathBasket(edge) },
                  { label: "导出边关系", onClick: () => notify("边关系导出任务已创建") }
                ]
              })
              : addToPathBasket(edge)} />
          ])}
        />
      )}
      {currentTab === "paths" && (
        <div className="flow-card-list">
          {visiblePaths.length === 0 ? (
            <div className="flow-empty-state">
              <strong>暂无路径</strong>
              <span>请先在「边关系」中选择资金边并保存路径</span>
              <button className="primary" onClick={() => setCurrentTab("edges")}>去边关系添加</button>
            </div>
          ) : (
            <>
              <div className="project-flow-controlbar">
                <select className="filter-select" defaultValue="全部">
                  <option>全部</option>
                  <option>转入来源</option>
                  <option>转出去向</option>
                  <option>双向</option>
                </select>
                <select className="filter-select">
                  <option>全部跳数</option>
                  <option>1跳</option>
                  <option>2跳</option>
                  <option>3跳</option>
                </select>
                <select className="filter-select">
                  <option>全部币种</option>
                  <option>USDT</option>
                  <option>USDC</option>
                  <option>TRX</option>
                </select>
                <select className="filter-select">
                  <option>全部终止原因</option>
                  <option>命中交易所</option>
                  <option>达到最大跳数</option>
                  <option>无下游交易</option>
                </select>
                <select className="filter-select">
                  <option>全部路径状态</option>
                  <option>待生成</option>
                  <option>生成中</option>
                  <option>已生成</option>
                  <option>生成失败</option>
                </select>
                <div className="project-flow-control-actions">
                  <button className="primary" onClick={() => openGeneratePathForm(selectedPathIds.length ? savedPaths.filter((item) => selectedPathIds.includes(item.id)) : [activePath])}>生成路径</button>
                  <button onClick={() => notify("路径导出任务已创建")}>导出</button>
                  <button onClick={() => notify("当前路径图谱已刷新")}><RefreshCcw size={16} /> 刷新</button>
                </div>
              </div>
              <Table
                className="project-detail-table flow-path-table"
                columns={["选择", "路径ID", "起点地址", "当前终点", "方向", "初始边", "链", "币种", "累计金额", "交易笔数", "路径状态", "操作"]}
                rows={visiblePaths.map((item) => [
                  <input type="checkbox" checked={selectedPathIds.includes(item.id)} onChange={(event) => setSelectedPathIds((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} />,
                  item.id,
                  item.start,
                  item.end,
                  item.direction,
                  item.seedEdge,
                  <span className="chain">{item.chain}</span>,
                  item.token,
                  money(item.amount),
                  item.count,
                  <span className={`badge ${item.status === "已生成" ? "status-success" : item.status === "生成中" ? "status-warning" : "muted"}`}>{item.status}</span>,
                  <RowActions className="row-actions-compact" actions={[item.status === "已生成" ? "重新生成" : "生成路径", "移除"]} onAction={(action) => {
                    if (action === "生成路径" || action === "重新生成") openGeneratePathForm([item]);
                    else if (action === "移除") removeSavedPath(item);
                  }} />
                ])}
              />
              {activePath && activeOverview ? (
                <div className="flow-path-summary">
                  <div className="flow-path-summary-head">
                    <strong>路径概览</strong>
                    <span>{activePath.id} · 最大跳数：3跳</span>
                  </div>
                  <div className="flow-path-summary-grid">
                    <div><span>起点地址</span><strong>{activePath.start}</strong></div>
                    <div><span>最大跳数</span><strong>{activePath.level}</strong></div>
                    <div><span>路径分支数</span><strong>{activeOverview.branchCount}</strong></div>
                    <div><span>命中交易所</span><strong>{activeOverview.exchangeCount}</strong></div>
                    <div><span>合流节点</span><strong>{activeOverview.mergeCount}</strong></div>
                    <div className="wide"><span>主要资金流</span><strong>{activeOverview.mainPath}</strong></div>
                  </div>
                </div>
              ) : null}
              <div className="project-flow-workspace">
                <div className="project-flow-task-list">
                  <div className="project-flow-section-title">路径任务列表</div>
                  {visiblePaths.map((item) => (
                    <button key={`${item.id}-selector`} className={`project-flow-task ${activePath?.id === item.id ? "active" : ""}`} onClick={() => selectFlowPath(item)}>
                      <strong>{item.id}</strong>
                      <span>{item.direction} · {item.level} · {money(item.amount)}</span>
                      <em>{item.start} → {item.end}</em>
                    </button>
                  ))}
                </div>
                <div className="project-flow-graph-panel">
                  <div className="project-flow-section-title">资金流图谱</div>
                  <div className="project-flow-canvas">
                    {activeNodes.map((node, index) => (
                      <React.Fragment key={`${activePath?.id}-${node.id}`}>
                        <button
                          className={`project-flow-node node-${node.nodeType} ${selectedGraphElement?.type === "node" && selectedGraphElement.node.id === node.id ? "selected" : ""}`}
                          style={{ gridColumn: `${Math.min(getHopNumber(node) + 1, 4)}`, gridRow: `${index + 1}` }}
                          onClick={() => setSelectedGraphElement({ type: "node", node })}
                          title={`${node.address}\n${node.chain} / ${getNodeRole(node)} / ${money(node.amount)} / ${node.count} 笔`}
                        >
                          <span>{node.hop}</span>
                          <strong>{node.address}</strong>
                          <em>{getNodeRole(node)}</em>
                          <small>{money(node.amount)} · {node.count} 笔</small>
                        </button>
                      </React.Fragment>
                    ))}
                    <div className="project-flow-edge-layer">
                      {activeEdges.map((edge) => (
                        <button
                          key={edge.id}
                          className={`project-flow-edge ${edge.dashed ? "dashed" : ""} ${selectedGraphElement?.type === "edge" && selectedGraphElement.edge.id === edge.id ? "selected" : ""}`}
                          onClick={() => setSelectedGraphElement({ type: "edge", edge })}
                          title={`${edge.from.address} → ${edge.to.address}\n${money(edge.amount)} / ${edge.count} 笔 / ${edge.token}`}
                        >
                          <span>{edge.from.address} → {edge.to.address}</span>
                          <strong>{edge.ratio} · {money(edge.amount)} · {edge.count}笔 · {edge.token}</strong>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {renderProjectFlowSidePanel()}
              </div>
              <section className="project-flow-transactions">
                <div className="project-flow-section-title">关联交易明细</div>
                <Table
                  className="project-detail-table compact-table"
                  columns={["交易哈希", "时间", "路径关系", "from", "to", "链", "币种", "数量", "所属路径", "状态", "操作"]}
                  rows={activeTransactions.map((row) => [
                    <button className="hash-link" onClick={() => copyAddress(row.hash)}>{row.hash}</button>,
                    row.time,
                    row.relation,
                    row.from,
                    row.to,
                    <span className="chain">{row.chain}</span>,
                    row.token,
                    row.amount,
                    row.path,
                    <span className="badge status-success">{row.status}</span>,
                    <button className="link" onClick={() => copyAddress(row.hash)}>复制哈希</button>
                  ])}
                />
              </section>
            </>
          )}
        </div>
      )}
      {currentTab === "counterparties" && (
        <Table
          className="project-detail-table flow-table"
          columns={["对手方地址", "链", "对手方标签", "可信度", "对手方类型", "交互方向", "命中项目数", "命中项目", "交互地址数", "交互笔数", "累计流入金额", "累计流出金额", "累计交互金额", "最大单笔金额", "首次交互时间", "最后交互时间", "操作"]}
          rows={filteredCounterparties.map((item) => [
            renderAddress(item.address, item.full),
            <span className="chain">{item.chain}</span>,
            <div className="tag-row tag-row-compact">{item.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>,
            renderConfidence(item),
            item.type,
            item.direction,
            item.projectCount,
            item.projects,
            item.contactAddressCount,
            item.count,
            money(item.inAmount),
            money(item.outAmount),
            money(item.totalAmount),
            money(item.maxAmount),
            item.first,
            item.last,
            <RowActions className="row-actions-compact" actions={["详情", "打标签", "标签记录"]} onAction={(action) => action === "打标签"
              ? openTagForm(item.address, "给对手方打标签")
              : action === "标签记录"
                ? openLabelRecordDrawer(item.address)
              : openDetail({
                kind: "counterparty",
                title: item.address,
                subtitle: "对手方详情",
                tags: item.tags,
                sections: [
                  { title: "对手方画像", items: [detail("地址", item.full), detail("链", item.chain), detail("对手方类型", item.type), detail("对手方标签", item.tags.join(" / ")), detail("地址全局画像标签", item.tag), detail("第三方标签", item.type), detail("系统规则标签", item.direction === "双向" ? "双向交互" : "项目外交互"), detail("标签来源", item.type === "交易所" ? "第三方标签库" : "资金流分析")] },
                  { title: "可信度判断", items: [detail("可信度", `${item.confidence} ${item.confidenceScore}%`), detail("判断依据", item.type === "交易所" ? "命中第三方交易所热钱包标签，且为主要资金流终点。" : "与项目地址双向交互，且资金规模与频次符合跨链中转特征。")] },
                  { title: "项目交互统计", items: [detail("交互方向", item.direction), detail("交互地址数", `${item.contactAddressCount} 个`), detail("交互笔数", `${item.count} 笔`), detail("累计流入金额", money(item.inAmount)), detail("累计流出金额", money(item.outAmount)), detail("累计交互金额", money(item.totalAmount)), detail("最大单笔金额", money(item.maxAmount)), detail("首次交互时间", item.first), detail("最后交互时间", item.last)] },
                  { title: "关联项目", table: { columns: ["项目", "命中类型", "累计交互金额", "最近交互时间"], rows: item.projects.split(" / ").map((projectName) => [projectName, item.type, money(Math.round(item.totalAmount / item.projectCount)), item.last]) } },
                  { title: "关联交易明细", table: { columns: ["交易哈希", "时间", "from", "to", "币种", "金额", "折算金额", "交易状态", "确认状态", "操作"], rows: transactionRows(item) } },
                  { title: "关联路径", table: { columns: ["路径", "路径类型", "累计金额", "交易笔数"], rows: pathRows.filter((path) => path.path.includes(item.address)).map((path) => [path.path.join(" → "), path.pathType, money(path.amount), path.count]) } }
                ]
              })} />
          ])}
        />
      )}
      {currentTab === "collect" && (
        <Table
          className="project-detail-table flow-table"
          columns={["归集候选地址", "链", "候选标签", "可信度", "来源地址数", "来源项目数", "累计汇入金额", "汇入交易笔数", "最大单笔汇入", "汇入时间跨度", "首次汇入时间", "最后汇入时间", "是否项目内地址", "操作"]}
          rows={filteredCollect.map((item) => [
            renderAddress(item.address, item.full),
            <span className="chain">{item.chain}</span>,
            <div className="tag-row tag-row-compact">{item.tags.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
            renderConfidence(item),
            item.sourceAddressCount,
            item.sourceProjectCount,
            money(item.amount),
            item.count,
            money(item.maxAmount),
            item.span,
            item.first,
            item.last,
            item.inside,
            <RowActions className="row-actions-compact" actions={["详情", "打标签", "标签记录"]} onAction={(action) => action === "打标签"
              ? openTagForm(item.address, "给归集候选打标签")
              : action === "标签记录"
                ? openLabelRecordDrawer(item.address)
              : openDetail({
                kind: "collect",
                title: item.address,
                subtitle: "归集候选详情",
                tags: item.tags,
                sections: [
                  { title: "候选概览", items: [detail("来源地址数", `${item.sourceAddressCount} 个`), detail("来源项目数", `${item.sourceProjectCount} 个`), detail("累计汇入金额", money(item.amount)), detail("汇入交易笔数", `${item.count} 笔`), detail("最大单笔汇入", money(item.maxAmount)), detail("是否项目内地址", item.inside)] },
                  { title: "可信度判断", items: [detail("可信度", item.confidenceScore ? `${item.confidence} ${item.confidenceScore}%` : "--"), detail("判断依据", item.reason)] },
                  { title: "来源地址清单", table: { columns: ["来源地址", "链", "来源地址标签", "是否项目内地址", "累计汇入金额", "汇入交易笔数", "首次汇入时间", "最后汇入时间"], rows: [["TDUk...82xA", item.chain, "普通来源地址", "否", money(128000), 18, item.first, item.last], ["TPa8...44c2", item.chain, "高频来源地址", "否", money(90500), 12, "2026-06-20 09:28", "2026-06-29 13:16"]] } },
                  { title: "汇入交易明细", table: { columns: ["交易哈希", "时间", "from", "to", "币种", "金额", "折算金额", "交易状态", "确认状态", "操作"], rows: transactionRows(item) } }
                ]
              })} />
          ])}
        />
      )}
      {currentTab === "distribute" && (
        <Table
          className="project-detail-table flow-table"
          columns={["分发候选地址", "链", "候选标签", "可信度", "下游地址数", "下游项目数", "累计分发金额", "分发交易笔数", "最大单笔分发", "分发时间跨度", "首次分发时间", "最后分发时间", "是否项目内地址", "操作"]}
          rows={filteredDistribute.map((item) => [
            renderAddress(item.address, item.full),
            <span className="chain">{item.chain}</span>,
            <div className="tag-row tag-row-compact">{item.tags.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
            renderConfidence(item),
            item.downstreamCount,
            item.downstreamProjectCount,
            money(item.amount),
            item.count,
            money(item.maxAmount),
            item.span,
            item.first,
            item.last,
            item.inside,
            <RowActions className="row-actions-compact" actions={["详情", "打标签", "标签记录"]} onAction={(action) => action === "打标签"
              ? openTagForm(item.address, "给分发候选打标签")
              : action === "标签记录"
                ? openLabelRecordDrawer(item.address)
              : openDetail({
                kind: "distribute",
                title: item.address,
                subtitle: "分发候选详情",
                tags: item.tags,
                sections: [
                  { title: "候选概览", items: [detail("下游地址数", `${item.downstreamCount} 个`), detail("下游项目数", `${item.downstreamProjectCount} 个`), detail("累计分发金额", money(item.amount)), detail("分发交易笔数", `${item.count} 笔`), detail("最大单笔分发", money(item.maxAmount)), detail("是否项目内地址", item.inside)] },
                  { title: "可信度判断", items: [detail("可信度", item.confidenceScore ? `${item.confidence} ${item.confidenceScore}%` : "--"), detail("判断依据", item.reason)] },
                  { title: "下游地址清单", table: { columns: ["下游地址", "链", "下游地址标签", "是否项目内地址", "累计分发金额", "分发交易笔数", "首次分发时间", "最后分发时间"], rows: [["0xBina...Hot", "BSC", "Exchange", "否", money(87500), 2, item.first, item.last], ["0x40E2...29ad", "Ethereum", "Bridge", "否", money(54000), 1, "2026-06-28 22:11", "2026-06-28 22:11"]] } },
                  { title: "分发交易明细", table: { columns: ["交易哈希", "时间", "from", "to", "币种", "金额", "折算金额", "交易状态", "确认状态", "操作"], rows: transactionRows(item) } }
                ]
              })} />
          ])}
        />
      )}
      {currentTab === "cashout" && (
        <Table
          className="project-detail-table flow-table"
          columns={["出金候选地址", "链", "出金类型", "标签", "可信度", "标签来源", "来源项目地址数", "累计出金金额", "出金交易笔数", "最大单笔出金", "首次出金时间", "最后出金时间", "命中项目数", "操作"]}
          rows={filteredCashout.map((item) => [
            renderAddress(item.address, item.full),
            <span className="chain">{item.chain}</span>,
            item.type,
            <div className="tag-row tag-row-compact">{item.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>,
            renderConfidence(item),
            item.source,
            item.sourceAddressCount,
            money(item.amount),
            item.count,
            money(item.maxAmount),
            item.first,
            item.last,
            item.projectCount,
            <RowActions className="row-actions-compact" actions={["详情", "打标签", "标签记录"]} onAction={(action) => action === "打标签"
              ? openTagForm(item.address, "给出金候选打标签")
              : action === "标签记录"
                ? openLabelRecordDrawer(item.address)
              : openDetail({
                kind: "cashout",
                title: item.address,
                subtitle: "出金候选详情",
                tags: item.tags,
                sections: [
                  { title: "出金地址画像", items: [detail("地址", item.full), detail("链", item.chain), detail("出金类型", item.type), detail("标签", item.tags.join(" / ")), detail("标签来源", item.source)] },
                  { title: "可信度判断", items: [detail("可信度", item.confidenceScore ? `${item.confidence} ${item.confidenceScore}%` : "--"), detail("判断依据", item.reason)] },
                  { title: "出金统计", items: [detail("来源项目地址数", `${item.sourceAddressCount} 个`), detail("累计出金金额", money(item.amount)), detail("出金交易笔数", `${item.count} 笔`), detail("最大单笔出金", money(item.maxAmount)), detail("首次出金时间", item.first), detail("最后出金时间", item.last), detail("命中项目数", `${item.projectCount} 个`)] },
                  { title: "来源地址清单", table: { columns: ["来源地址", "链", "来源地址标签", "累计出金金额", "出金交易笔数"], rows: [["0x8a6f...5D71", "BSC", "疑似跨链中转", money(item.amount), item.count], ["TQ9m...sX", "TRON", "疑似归集地址", money(item.maxAmount), 1]] } },
                  { title: "出金路径", table: { columns: ["路径", "路径类型", "累计金额", "交易笔数"], rows: [["TQ9m...sX → 0x8a6f...5D71 → 0xBina...Hot", "归集后出金", money(item.amount), item.count]] } },
                  { title: "出金交易明细", table: { columns: ["交易哈希", "时间", "from", "to", "币种", "金额", "折算金额", "交易状态", "确认状态", "操作"], rows: transactionRows(item) } }
                ]
              })} />
          ])}
        />
      )}
      {currentTab === "cross" && (
        <Table
          className="project-detail-table flow-table"
          columns={["地址", "链", "地址全局画像标签", "当前项目内地址标签", "其他项目内地址标签", "命中项目数", "命中项目名称", "共同对手方数", "累计交互金额", "首次交互时间", "最后交互时间", "交叉类型", "操作"]}
          rows={filteredCross.map((item) => [
            renderAddress(item.address, item.full),
            <span className="chain">{item.chain}</span>,
            <Tag>{item.globalTag}</Tag>,
            <Tag type="project">{item.currentTag}</Tag>,
            <Tag type="project">{item.otherTag}</Tag>,
            item.projectCount,
            item.projects,
            item.counterpartyCount,
            money(item.amount),
            item.first,
            item.last,
            item.type,
            <RowActions className="row-actions-compact" actions={["详情", "打标签", "标签记录"]} onAction={(action) => action === "打标签"
              ? openTagForm(item.address, "给跨项目交叉地址打标签")
              : action === "标签记录"
                ? openLabelRecordDrawer(item.address)
                : openDetail({
                kind: "cross",
                title: item.address,
                subtitle: "跨项目交叉详情",
                tags: [item.globalTag, item.currentTag, item.otherTag],
                sections: [
                  { title: "地址画像", items: [detail("地址", item.full), detail("链", item.chain), detail("地址全局画像标签", item.globalTag), detail("交叉类型", item.type)] },
                  { title: "命中项目对比", table: { columns: ["项目", "命中关系", "累计交互金额", "最近交互时间"], rows: [["东南亚跑分团伙监控", "当前项目", money(item.amount), item.last], ["博彩平台资金归集分析", "其他项目", money(Math.round(item.amount * 0.46)), "2026-06-27 11:24"]] } },
                  { title: "项目内标签对比", table: { columns: ["项目", "项目内地址标签", "最近交互时间"], rows: [["东南亚跑分团伙监控", item.currentTag, item.last], ["博彩平台资金归集分析", item.otherTag, "2026-06-27 11:24"]] } },
                  { title: "共同对手方", table: { columns: ["对手方地址", "链", "标签", "累计交互金额"], rows: [["0xBina...Hot", "BSC", "Exchange", money(87500)], ["0x40E2...29ad", "Ethereum", "Bridge", money(54000)]] } },
                  { title: "关联交易明细", table: { columns: ["交易哈希", "时间", "from", "to", "币种", "金额", "折算金额", "交易状态", "确认状态", "操作"], rows: transactionRows(item) } }
                ]
              })} />
          ])}
        />
      )}
      {drawerDetail && <FlowDetailDrawer detail={drawerDetail} onClose={() => setDrawerDetail(null)} onGenericAction={onGenericAction} />}
    </section>
  );
}

function TagsPage({ compact = false, onGenericAction = () => {}, showAction = () => {}, pushToast = () => {}, project, projects = [] }) {
  const [tagState, setTagState] = useState(() => createInitialTagManagementState());
  const [filters, setFilters] = useState(DEFAULT_TAG_FILTERS);
  const [activeTagTab, setActiveTagTab] = useState("list");
  const [drawerState, setDrawerState] = useState(null);
  const currentUser = "林研判";
  const projectOptions = useMemo(
    () => [...new Set([project?.name, ...projects.map((item) => item.name), ...tagState.tags.map((item) => item.project)].filter(Boolean))],
    [project, projects, tagState.tags]
  );

  const filteredTags = useMemo(() => applyTagFilters(tagState.tags, filters), [tagState.tags, filters]);
  const filteredBindings = useMemo(() => applyBindingFilters(tagState.bindingRecords, filters), [tagState.bindingRecords, filters]);
  const activeDetailTag = drawerState ? tagState.tags.find((item) => item.tag_id === drawerState.tagId) : null;

  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const resetFilters = () => setFilters(DEFAULT_TAG_FILTERS);
  const resolveTagTone = (tag) => (
    tag.tag_type === "系统规则标签"
      ? "rule"
      : tag.tag_type === "第三方标签"
        ? "global"
        : tag.confidence === "待复核"
          ? "warning"
          : "project"
  );
  const renderTagName = (tag) => (
    <div className="tag-name-cell">
      <Tag type={resolveTagTone(tag)}>{tag.tag_name}</Tag>
      <small>{tag.tag_id}</small>
    </div>
  );
  const renderStatus = (isActive) => (
    isActive ? <StatusBadge value="active" label="启用" /> : <span className="badge muted">停用</span>
  );
  const renderConfidence = (value) => (
    <span className={`confidence-pill confidence-${value === "高" ? "high" : value === "中" ? "medium" : value === "低" ? "low" : "pending"}`}>{value}</span>
  );
  const renderSource = (tag) => (
    <div className="tag-meta-cell">
      <span>{tag.source}</span>
      {!isMutableTag(tag) && tag.source_detail ? (
        <small title={tag.source_detail}>{summarizeEvidence(tag.source_detail, 32)}</small>
      ) : null}
    </div>
  );
  const renderSummary = (value, fallback = "--", limit = 30) => (
    <span title={value || fallback}>{summarizeEvidence(value || fallback, limit) || fallback}</span>
  );
  const buildNamingHint = (name) => {
    const value = String(name || "").trim();
    if (value.includes("已核实")) return "已核实类标签建议在备注中说明确认范围与适用前提。";
    if (value.includes("疑似")) return "疑似类标签仅表示分析判断，避免在标签名称里混入证据结论。";
    return "标签名称需清晰区分疑似、已核实与业务分类口径。";
  };
  const sourceFallbackByType = {
    "人工标签": "人工创建",
    "案件标签": "人工审核"
  };
  const normalizeFormValues = (values) => {
    const next = { ...values };
    if (!isMutableTag(next["标签类型"])) next["标签类型"] = "人工标签";
    if (next["标签范围"] === "全局") next["适用项目"] = "";
    if (next["标签范围"] === "项目" && !next["适用项目"]) next["适用项目"] = project?.name || projectOptions[0] || "";
    return next;
  };
  const validateTagForm = (values, editing = false) => {
    if (!values["标签名称"]?.trim()) return { enabled: false, reason: "请填写标签名称" };
    if (!isMutableTag(values["标签类型"])) return { enabled: false, reason: "仅支持人工标签或案件标签" };
    if (!values["标签范围"]) return { enabled: false, reason: "请选择标签范围" };
    if (values["标签范围"] === "项目" && !values["适用项目"]) return { enabled: false, reason: "项目范围标签必须选择适用项目" };
    if (editing && !values["修改原因"]?.trim()) return { enabled: false, reason: "编辑标签必须填写修改原因" };
    return { enabled: true };
  };
  const buildTagPayload = (values) => {
    const tagType = values["标签类型"];
    return {
      tag_name: values["标签名称"].trim(),
      tag_type: tagType,
      scope: values["标签范围"],
      project: values["标签范围"] === "项目" ? values["适用项目"] : "",
      confidence: values["可信度"],
      source: sourceFallbackByType[tagType],
      source_detail: "",
      third_party_name: "",
      original_label: "",
      rule_name: "",
      rule_description: "",
      remark: values["备注"]?.trim() || "",
      is_active: values["是否启用"] === "启用"
    };
  };
  const getBindingConfidenceValue = (tag, binding) => {
    if (binding.confidence) return binding.confidence;
    if (tag.tag_type === "系统规则标签") return "低";
    if (tag.tag_type === "第三方标签") return "中";
    return "待复核";
  };
  const getBindingSourceLabel = (tag) => (isMutableTag(tag) ? "人工添加" : tag.source);
  const openTagDrawer = (tag) => setDrawerState({ tagId: tag.tag_id });
  const openCreateTagForm = () => {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "新增标签",
      width: 760,
      normalizeValues: normalizeFormValues,
      fields: [
        field("标签名称", "", "text", [], { placeholder: "请输入标签名称", hint: (values) => buildNamingHint(values["标签名称"]) }),
        field("标签类型", "人工标签", "select", TAG_MUTABLE_TYPE_OPTIONS),
        field("标签范围", project?.name ? "项目" : "全局", "radio", TAG_SCOPE_OPTIONS),
        field("适用项目", project?.name || projectOptions[0] || "", "select", projectOptions, { when: (values) => values["标签范围"] === "项目" }),
        field("备注", "", "textarea", [], { placeholder: "可选，记录标签字典备注" }),
        field("是否启用", "启用", "radio", TAG_STATUS_OPTIONS)
      ],
      canConfirm: (values) => validateTagForm(values),
      confirmText: "保存标签",
      onConfirm: (values) => {
        setTagState((current) => createTag(current, buildTagPayload(values), { actor: currentUser, now: formatDemoDateTime() }));
        pushToast("标签已新增，并生成修改日志");
      }
    });
  };
  const openEditTagForm = (tag) => {
    if (!isMutableTag(tag)) return;
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "编辑标签",
      width: 760,
      summaryTitle: "基础信息",
      summary: [
        detail("标签 ID", tag.tag_id),
        detail("标签范围", tag.scope),
        detail("适用项目", tag.project_label),
        detail("绑定地址数", `${tag.binding_count} 个`)
      ],
      normalizeValues: normalizeFormValues,
      fields: [
        field("标签名称", tag.tag_name, "text", [], { placeholder: "请输入标签名称", hint: (values) => buildNamingHint(values["标签名称"]) }),
        field("标签类型", tag.tag_type, "select", TAG_MUTABLE_TYPE_OPTIONS),
        field("标签范围", tag.scope, "disabled"),
        field("适用项目", tag.project_label, "disabled", [], { when: () => tag.scope === "项目" }),
        field("备注", tag.remark || "", "textarea", [], { placeholder: "可选，记录标签字典备注" }),
        field("是否启用", getTagStatusLabel(tag.is_active), "radio", TAG_STATUS_OPTIONS),
        field("修改原因", "", "textarea", [], { placeholder: "必须填写本次修改原因" })
      ],
      canConfirm: (values) => validateTagForm(values, true),
      confirmText: "保存修改",
      onConfirm: (values) => {
        setTagState((current) => editTag(current, tag.tag_id, buildTagPayload(values), {
          actor: currentUser,
          now: formatDemoDateTime(),
          reason: values["修改原因"].trim()
        }));
        pushToast("标签已更新，并生成修改日志");
      }
    });
  };
  const openToggleTagStatus = (tag, nextActive) => {
    showAction({
      kind: "status",
      hideKindTag: true,
      title: nextActive ? "启用标签" : "停用标签",
      width: 720,
      description: nextActive
        ? "启用后，该标签会重新作为有效标签参与展示与筛选。"
        : "停用后，该标签不再作为有效标签展示，但历史绑定记录和修改日志会保留。",
      summaryTitle: "影响范围",
      summary: [
        detail("标签名称", tag.tag_name),
        detail("标签类型", tag.tag_type),
        detail("标签范围", tag.scope),
        detail("绑定地址数", `${tag.binding_count} 个`),
        detail("当前状态", getTagStatusLabel(tag.is_active)),
        detail("变更后状态", getTagStatusLabel(nextActive))
      ],
      fields: [
        field("操作原因", "", "textarea", [], { placeholder: nextActive ? "请输入启用原因" : "请输入停用原因" })
      ],
      canConfirm: (values) => values["操作原因"]?.trim() ? { enabled: true } : { enabled: false, reason: "必须填写操作原因" },
      confirmText: nextActive ? "确认启用" : "确认停用",
      confirmTone: nextActive ? undefined : "danger",
      onConfirm: (values) => {
        setTagState((current) => toggleTagActive(current, tag.tag_id, nextActive, {
          actor: currentUser,
          now: formatDemoDateTime(),
          reason: values["操作原因"].trim()
        }));
        pushToast(`标签已${nextActive ? "启用" : "停用"}，并生成操作日志`);
      }
    });
  };
  const buildTagDrawer = (tag) => ({
    subtitle: "标签详情",
    title: tag.tag_name,
    tags: [],
    hideActions: true,
    sections: [
      {
        title: "基础信息",
        items: [
          detail("标签 ID", tag.tag_id),
          detail("标签名称", tag.tag_name),
          detail("标签类型", tag.tag_type),
          detail("标签范围", tag.scope),
          detail("适用项目", tag.project_label),
          detail("备注", tag.remark || "--"),
          detail("状态", renderStatus(tag.is_active)),
          detail("创建人", tag.created_by),
          detail("创建时间", tag.created_at),
          detail("更新时间", tag.updated_at)
        ]
      },
      {
        title: "来源与证据",
        content: !isMutableTag(tag) ? <div className="drawer-notice">{tag.report_hint}</div> : null,
        items: [
          detail("来源", tag.source || "--"),
          ...(!isMutableTag(tag) && tag.source_detail ? [detail("来源说明", tag.source_detail)] : []),
          ...(tag.third_party_name ? [detail("第三方来源", tag.third_party_name)] : []),
          ...(tag.original_label ? [detail("原始标签名", tag.original_label)] : []),
          ...(tag.rule_name ? [detail("规则名称", tag.rule_name)] : []),
          ...(tag.rule_description ? [detail("规则说明", tag.rule_description)] : [])
        ]
      },
      {
        title: "绑定对象",
        table: {
          columns: ["链", "地址", "地址类型", "绑定范围", "项目", "绑定时间", "添加人", "来源", "可信度", "证据"],
          rows: (tag.bindings || []).slice(0, 5).map((item) => [
            <span className="chain">{item.chain}</span>,
            <button className="hash-link hash-link-compact" title={item.address}>{shortenMiddle(item.address, 12, 8)}</button>,
            item.address_type,
            item.binding_scope,
            item.project || "--",
            item.binding_time,
            item.added_by,
            getBindingSourceLabel(tag),
            renderConfidence(getBindingConfidenceValue(tag, item)),
            renderSummary(item.evidence, "--", 34)
          ])
        }
      },
      {
        title: "使用统计",
        items: [
          detail("绑定地址数", `${tag.statistics.binding_count} 个`),
          detail("命中项目数", `${tag.statistics.project_hit_count} 个`),
          detail("最近命中时间", tag.statistics.last_hit_at || "--"),
          detail("停用次数", `${tag.statistics.disabled_count || 0} 次`)
        ]
      },
      {
        title: "修改日志",
        table: {
          columns: ["操作时间", "操作人", "操作类型", "修改字段", "修改前", "修改后", "操作原因"],
          rows: (tag.logs || []).map((item) => [
            item.created_at,
            item.actor,
            item.action,
            joinValues(item.changes.map((change) => change.field)) || "--",
            joinValues(item.changes.map((change) => change.before)) || "--",
            joinValues(item.changes.map((change) => change.after)) || "--",
            item.reason || "--"
          ])
        }
      }
    ]
  });

  const tagRows = filteredTags.map((tag) => [
    renderTagName(tag),
    tag.tag_type,
    tag.scope,
    tag.project_label,
    renderSource(tag),
    renderStatus(tag.is_active),
    `${tag.binding_count} 个`,
    tag.created_by,
    tag.updated_at,
    <RowActions
      className="row-actions-compact"
      actions={["详情", ...(isMutableTag(tag) ? ["编辑"] : []), tag.is_active ? "停用" : "启用"]}
      onAction={(action) => {
        if (action === "详情") openTagDrawer(tag);
        else if (action === "编辑") openEditTagForm(tag);
        else openToggleTagStatus(tag, action === "启用");
      }}
    />
  ]);

  const bindingRows = filteredBindings.map((item) => [
    renderTagName(item),
    item.tag_type,
    <span className="chain">{item.chain}</span>,
    <button className="hash-link hash-link-compact" title={item.address}>{shortenMiddle(item.address, 12, 8)}</button>,
    item.address_type,
    item.binding_scope,
    item.project || "--",
    item.binding_time,
    item.added_by,
    renderSource(item),
    renderConfidence(item.confidence),
    renderSummary(item.evidence, "--", 34)
  ]);

  const currentRows = activeTagTab === "list" ? tagRows : bindingRows;
  const emptyTitle = activeTagTab === "list" ? "暂无匹配标签" : "暂无匹配绑定记录";
  const emptyDesc = activeTagTab === "list" ? "调整筛选条件后重试，或直接新增标签。" : "当前筛选条件下没有可展示的数据。";

  return (
    <>
      <div className="content-stack">
        {!compact && (
          <Toolbar>
            <div className="toolbar-section toolbar-grow">
              <div className="searchbox tag-searchbox">
                <Search size={16} />
                <input value={filters.search} onChange={(event) => setFilter("search", event.target.value)} placeholder="搜索标签名称" />
              </div>
              <select className="filter-select" value={filters.tagType} onChange={(event) => setFilter("tagType", event.target.value)}>
                <option>全部类型</option>
                {TAG_TYPE_OPTIONS.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="filter-select" value={filters.scope} onChange={(event) => setFilter("scope", event.target.value)}>
                <option>全部范围</option>
                {TAG_SCOPE_OPTIONS.map((item) => <option key={item}>{item}</option>)}
              </select>
              {activeTagTab === "bindings" ? (
                <select className="filter-select" value={filters.confidence} onChange={(event) => setFilter("confidence", event.target.value)}>
                  <option>全部可信度</option>
                  {TAG_CONFIDENCE_OPTIONS.map((item) => <option key={item}>{item}</option>)}
                </select>
              ) : null}
              <select className="filter-select" value={filters.status} onChange={(event) => setFilter("status", event.target.value)}>
                <option>全部状态</option>
                {TAG_STATUS_OPTIONS.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="filter-select" value={filters.source} onChange={(event) => setFilter("source", event.target.value)}>
                <option>全部来源</option>
                {TAG_SOURCE_OPTIONS.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="toolbar-section toolbar-right">
              <button onClick={resetFilters}><RefreshCcw size={16} /> 重置</button>
              <button className="primary" onClick={openCreateTagForm}><Plus size={16} /> 新增标签</button>
            </div>
          </Toolbar>
        )}

        <section className="panel">
          <PanelTitle icon={Tags} title="标签管理 Demo" />
          <div className="tabs tag-management-tabs">
            <button className={activeTagTab === "list" ? "active" : ""} onClick={() => setActiveTagTab("list")}>标签列表 ({filteredTags.length})</button>
            <button className={activeTagTab === "bindings" ? "active" : ""} onClick={() => setActiveTagTab("bindings")}>标签绑定记录 ({filteredBindings.length})</button>
          </div>

          {currentRows.length > 0 ? (
            <>
              {activeTagTab === "list" && (
                <Table
                  className="project-detail-table tag-management-table"
                  columns={["标签名称", "标签类型", "标签范围", "适用项目", "来源", "状态", "绑定地址数", "创建人", "更新时间", "操作"]}
                  rows={tagRows}
                />
              )}
              {activeTagTab === "bindings" && (
                <Table
                  className="project-detail-table tag-management-table tag-binding-table"
                  columns={["标签名称", "标签类型", "链", "地址", "地址类型", "绑定范围", "项目", "绑定时间", "添加人", "来源", "可信度", "证据摘要"]}
                  rows={bindingRows}
                />
              )}
            </>
          ) : (
            <div className="flow-empty-state">
              <strong>{emptyTitle}</strong>
              <span>{emptyDesc}</span>
            </div>
          )}
        </section>
      </div>
      {activeDetailTag ? <FlowDetailDrawer detail={buildTagDrawer(activeDetailTag)} onClose={() => setDrawerState(null)} onGenericAction={onGenericAction} /> : null}
    </>
  );
}

function ProjectTagsPage({ project, addresses, onGenericAction, showAction, pushToast }) {
  const [range, setRange] = useState({ start: "", end: "" });
  const [historyDrawer, setHistoryDrawer] = useState(null);
  const projectAddressOptions = addresses.map((item) => item.address);
  const projectTagDictionary = {
    "人工标签": ["重点监控", "历史归档观察", "待复核项目", "重点跟踪项目"],
    "案件标签": ["疑似出金复核", "疑似团伙项目", "历史归档观察", "大额稳定币出金"]
  };
  const addressTagDictionary = {
    "人工标签": ["重点监控地址", "平台收款地址", "用户充值地址", "观察地址", "待复核地址"],
    "案件标签": ["疑似归集地址", "疑似分发地址", "资金出口地址", "疑似跨链中转", "疑似老板钱包"]
  };
  const allProjectTagDictionaryOptions = Object.values(projectTagDictionary).flat();
  const allAddressTagDictionaryOptions = Object.values(addressTagDictionary).flat();
  const projectTagRows = [
    {
      name: "重点监控",
      type: "人工标签",
      confidence: "高",
      evidence: "项目资金规模较大，且与多个高风险地址存在持续交互，需要长期观察。",
      creator: "周分析",
      createdAt: "2026-06-12",
      updatedAt: "2026-06-26",
      history: [
        ["2026-06-26 16:08", "周分析", "编辑说明", "证据说明", "项目资金规模较大", "项目资金规模较大，且与多个高风险地址存在持续交互，需要长期观察。", "补充近期交互证据"],
        ["2026-06-12 10:22", "周分析", "新增标签", "可信度", "-", "高", "首次建立项目关注标签"]
      ]
    },
    {
      name: "疑似出金复核",
      type: "案件标签",
      confidence: "待复核",
      evidence: "多笔大额稳定币转出至交易所热钱包，需继续补齐出金侧证据。",
      creator: "林研判",
      createdAt: "2026-06-18",
      updatedAt: "2026-06-29",
      history: [
        ["2026-06-29 11:20", "林研判", "编辑说明", "可信度", "中", "待复核", "补充链上证据后调整可信度"],
        ["2026-06-18 09:46", "林研判", "新增标签", "证据说明", "-", "多笔大额稳定币转出至交易所热钱包，需继续补齐出金侧证据。", "初步建立案件标签"]
      ]
    },
    {
      name: "历史归档观察",
      type: "人工标签",
      confidence: "中",
      evidence: "用于保留历史关注范围，当前不参与日常监控，但仍保留研判上下文。",
      creator: "陈数据",
      createdAt: "2026-05-28",
      updatedAt: "2026-06-21",
      history: [
        ["2026-06-21 14:12", "陈数据", "编辑说明", "证据说明", "用于保留历史关注范围", "用于保留历史关注范围，当前不参与日常监控，但仍保留研判上下文。", "归档前补充备注"],
        ["2026-05-28 18:05", "陈数据", "新增标签", "可信度", "-", "中", "历史项目移交时建立标签"]
      ]
    }
  ];
  const addressTagRows = [
    {
      address: addresses[0]?.address || "-",
      chain: addresses[0]?.chain || "TRON",
      group: "核心地址组",
      projectAddressTags: ["疑似归集地址", "重点监控地址"],
      globalProfileTags: ["高频交易地址", "USDT大额"],
      ruleTags: ["多地址汇入"],
      thirdPartyTags: [],
      type: "案件标签",
      confidence: "待复核",
      evidence: "多个项目地址集中流入该地址，疑似共同归集点。",
      creator: "林研判",
      createdAt: "2026-06-18",
      updatedAt: "2026-06-29",
      history: [
        ["2026-06-29 09:38", "林研判", "编辑标签", "证据说明", "多个项目地址集中流入该地址", "多个项目地址集中流入该地址，疑似共同归集点。", "补充近期流入链路"],
        ["2026-06-18 15:20", "林研判", "新增标签", "项目内地址标签", "-", "疑似归集地址 / 重点监控地址", "初次建立地址标签"]
      ]
    },
    {
      address: addresses[1]?.address || "0x8a6f2C...",
      chain: addresses[1]?.chain || "BSC",
      group: "观察地址组",
      projectAddressTags: ["疑似跨链中转"],
      globalProfileTags: [],
      ruleTags: ["高频转出"],
      thirdPartyTags: ["Bridge", "Contract"],
      type: "人工标签",
      confidence: "中",
      evidence: "多次承接 TRON 侧资金后跨链转出至 BSC。",
      creator: "周分析",
      createdAt: "2026-06-20",
      updatedAt: "2026-06-27",
      history: [
        ["2026-06-27 18:04", "周分析", "编辑标签", "可信度", "低", "中", "复核跨链资金边后上调可信度"],
        ["2026-06-20 11:42", "周分析", "新增标签", "项目内地址标签", "-", "疑似跨链中转", "人工复核跨链路径后添加"]
      ]
    }
  ];
  const noteRows = [
    {
      type: "研判结论",
      summary: "TRON 侧收款地址归集后转至 BSC 中转地址，再流向交易所热钱包，出金链路基本成立。",
      object: "资金边",
      target: "TQ9m...sX -> 0x8a6f...5D71",
      pinned: true,
      creator: "林研判",
      createdAt: "2026-06-29 16:20",
      updatedAt: "2026-06-29 16:20",
      history: [
        ["2026-06-29 16:20", "林研判", "新增记录", "内容", "-", "TRON 侧收款地址归集后转至 BSC 中转地址，再流向交易所热钱包，出金链路基本成立。", "补充最新研判结论"]
      ]
    },
    {
      type: "风险说明",
      summary: "共同出金地址仍需补充交易所入账侧证据，暂不建议直接定性为最终出金地址。",
      object: "地址",
      target: "0xBina...Hot",
      pinned: false,
      creator: "周分析",
      createdAt: "2026-06-28 18:42",
      updatedAt: "2026-06-29 09:30",
      history: [
        ["2026-06-29 09:30", "周分析", "编辑记录", "内容", "共同出金地址需复核", "共同出金地址仍需补充交易所入账侧证据，暂不建议直接定性为最终出金地址。", "更新风险说明"],
        ["2026-06-28 18:42", "周分析", "新增记录", "关联内容", "-", "0xBina...Hot", "记录共同出金地址"]
      ]
    },
    {
      type: "处理建议",
      summary: "继续补齐 2026-06-24 至 2026-06-30 的监听缺口交易，并复核异常链路。",
      object: "项目",
      target: `${project.id}｜${project.name}`,
      pinned: false,
      creator: "陈数据",
      createdAt: "2026-06-27 11:08",
      updatedAt: "2026-06-27 11:08",
      history: [
        ["2026-06-27 11:08", "陈数据", "新增记录", "内容", "-", "继续补齐 2026-06-24 至 2026-06-30 的监听缺口交易，并复核异常链路。", "补扫前的处理建议"]
      ]
    }
  ];
  const renderTagList = (items, type = "project") => (
    <div className="tag-row tag-row-compact">{items.map((tag) => <Tag key={tag} type={type}>{tag}</Tag>)}</div>
  );
  const ellipsis = (value, maxWidth = 280) => (
    <span title={value} style={{ display: "inline-block", maxWidth, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", verticalAlign: "bottom" }}>
      {value}
    </span>
  );
  const getProjectTagOptions = (type) => projectTagDictionary[type] || [];
  const getAddressTagOptions = (type) => addressTagDictionary[type] || [];
  const openHistoryDrawer = (title, records) => {
    setHistoryDrawer({
      subtitle: "修改记录",
      title,
      sections: [
        {
          title: "操作记录",
          table: {
            columns: ["操作时间", "操作人", "操作类型", "修改字段", "修改前", "修改后", "操作原因"],
            rows: records
          }
        }
      ]
    });
  };

  const openProjectTagForm = (row) => {
    const editing = Boolean(row);
    showAction({
      kind: "form",
      hideKindTag: true,
      title: editing ? "编辑项目标签说明" : "给项目打标签",
      width: 760,
      summaryTitle: "当前项目",
      summary: [detail("项目", `${project.id}｜${project.name}`)],
      fields: editing ? [
        field("可信度", row.confidence, "select", ["高", "中", "低", "待复核"]),
        field("证据说明", row.evidence, "textarea", [], { placeholder: "请输入当前项目使用该标签的依据" }),
        field("操作原因", "", "textarea", [], { placeholder: "请输入本次修改原因" })
      ] : [
        field("标签类型", "人工标签", "radio", ["人工标签", "案件标签"]),
        field("标签名称", [], "creatable-multiselect", (values) => getProjectTagOptions(values["标签类型"]), { placeholder: "搜索或新增项目标签" }),
        field("可信度", "待复核", "select", ["高", "中", "低", "待复核"]),
        field("证据说明", "", "textarea", [], { placeholder: "请输入当前项目使用该标签的依据" }),
        field("操作原因", "", "textarea", [], { placeholder: "请输入打标签原因" })
      ],
      normalizeValues: editing ? undefined : (values) => {
        const options = getProjectTagOptions(values["标签类型"]);
        const selected = Array.isArray(values["标签名称"]) ? values["标签名称"] : [];
        return {
          ...values,
          "标签名称": selected.filter((item) => options.includes(item) || !allProjectTagDictionaryOptions.includes(item))
        };
      },
      canConfirm: (values) => {
        if (editing) return values["证据说明"]?.trim() && values["操作原因"]?.trim();
        return values["标签类型"] && values["标签名称"]?.length && values["证据说明"]?.trim() && values["操作原因"]?.trim();
      },
      confirmText: editing ? "保存说明" : "确认打标",
      onConfirm: () => pushToast(editing ? "项目标签说明已更新" : "项目标签已添加")
    });
  };

  const openProjectTagRemove = (row) => {
    showAction({
      kind: "status",
      hideKindTag: true,
      title: "移除项目标签",
      width: 680,
      description: `确认将「${row.name}」从当前项目中移除？移除后不会删除标签字典，仅取消该标签与当前项目的关联。`,
      summaryTitle: "当前项目",
      summary: [detail("项目", `${project.id}｜${project.name}`), detail("标签名称", row.name)],
      fields: [
        field("操作原因", "", "textarea", [], { placeholder: "请输入移除该项目标签的原因" })
      ],
      canConfirm: (values) => values["操作原因"]?.trim(),
      confirmText: "确认移除",
      confirmTone: "danger",
      onConfirm: () => pushToast("项目标签已移除")
    });
  };

  const openAddressTagForm = (row) => {
    const editing = Boolean(row);
    showAction({
      kind: "form",
      hideKindTag: true,
      title: row ? "编辑项目内地址标签" : "给地址打标签",
      width: 800,
      summaryTitle: "当前项目",
      summary: editing
        ? [detail("项目", `${project.id}｜${project.name}`), detail("地址", row.address), detail("当前项目内地址标签", row.projectAddressTags.join(" / "))]
        : [detail("项目", `${project.id}｜${project.name}`)],
      fields: editing ? [
        field("标签类型", row.type === "案件标签" ? "案件标签" : "人工标签", "radio", ["人工标签", "案件标签"]),
        field("标签名称", row.projectAddressTags, "creatable-multiselect", (values) => getAddressTagOptions(values["标签类型"]), { placeholder: "搜索或新增项目内地址标签" }),
        field("可信度", row.confidence, "select", ["高", "中", "低", "待复核"]),
        field("证据说明", row.evidence, "textarea", [], { placeholder: "请输入当前项目内地址标签的依据" }),
        field("操作原因", "", "textarea", [], { placeholder: "请输入本次修改原因" })
      ] : [
        field("地址", "", "textarea", [], { placeholder: "请输入一个或多个地址，一行一个，仅支持当前项目内地址", hint: "支持输入多条地址，一行一个。" }),
        field("标签类型", "人工标签", "radio", ["人工标签", "案件标签"]),
        field("标签名称", [], "creatable-multiselect", (values) => getAddressTagOptions(values["标签类型"]), { placeholder: "搜索或新增项目内地址标签" }),
        field("可信度", "待复核", "select", ["高", "中", "低", "待复核"]),
        field("标签处理方式", "追加标签", "radio", ["追加标签", "覆盖当前项目内地址标签"]),
        field("证据说明", "", "textarea", [], { placeholder: "请输入打标依据，例如：多个项目地址集中汇入该地址" }),
        field("操作原因", "", "textarea", [], { placeholder: "请输入本次打标原因" })
      ],
      normalizeValues: (values) => {
        const options = getAddressTagOptions(values["标签类型"]);
        const selected = Array.isArray(values["标签名称"]) ? values["标签名称"] : [];
        return {
          ...values,
          "标签名称": selected.filter((item) => options.includes(item) || !allAddressTagDictionaryOptions.includes(item))
        };
      },
      canConfirm: (values) => {
        const addressLines = String(values["地址"] || "").split(/\n|,|;|\s+/).map((item) => item.trim()).filter(Boolean);
        const hasAddress = editing ? Boolean(row.address) : addressLines.length > 0;
        return hasAddress && values["标签名称"]?.length && values["证据说明"]?.trim() && values["操作原因"]?.trim();
      },
      confirmText: row ? "保存标签" : "确认打标",
      onConfirm: () => pushToast(row ? "项目内地址标签已更新" : "项目内地址标签已添加")
    });
  };

  const openAddressTagRemove = (row) => {
    showAction({
      kind: "status",
      hideKindTag: true,
      title: "移除项目内地址标签",
      width: 700,
      description: `确认从当前地址移除「${row.projectAddressTags.join(" / ")}」标签？移除后不会删除标签字典，仅取消该标签与当前项目地址的关联。`,
      summaryTitle: "当前项目",
      summary: [detail("地址", row.address), detail("标签名称", row.projectAddressTags.join(" / "))],
      fields: [
        field("操作原因", "", "textarea", [], { placeholder: "请输入移除该地址标签的原因" })
      ],
      canConfirm: (values) => values["操作原因"]?.trim(),
      confirmText: "确认移除",
      confirmTone: "danger",
      onConfirm: () => pushToast("项目内地址标签已移除")
    });
  };

  const openNoteForm = (row) => {
    const editing = Boolean(row);
    showAction({
      kind: "form",
      hideKindTag: true,
      title: row ? "编辑记录" : "新增记录",
      width: 780,
      summaryTitle: "当前项目",
      summary: [detail("项目", `${project.id}｜${project.name}`)],
      fields: [
        field("记录类型", row?.type || "研判结论", "select", ["研判结论", "风险说明", "处理建议", "调查记录", "协作备注"]),
        field("内容", row?.summary || "", "textarea", [], { placeholder: "请输入记录内容" }),
        field("关联对象", row?.object || "项目", "select", ["项目", "地址", "交易", "资金边"]),
        field("关联内容", row?.target || `${project.id}｜${project.name}`, "text", [], {
          placeholder: (values) => {
            if (values["关联对象"] === "地址") return "请输入关联地址";
            if (values["关联对象"] === "交易") return "请输入关联交易哈希";
            if (values["关联对象"] === "资金边") return "请输入 from -> to 资金边";
            return `默认关联当前项目：${project.id}｜${project.name}`;
          }
        }),
        field("是否置顶", row?.pinned || false, "switch"),
        field("操作原因", "", "textarea", [], { placeholder: editing ? "请输入本次修改原因" : "请输入新增记录原因" })
      ],
      canConfirm: (values) => values["内容"]?.trim() && values["关联内容"]?.trim() && values["操作原因"]?.trim(),
      confirmText: "保存记录",
      onConfirm: () => pushToast(row ? "研判记录已更新" : "研判记录已新增")
    });
  };

  const openNoteDelete = (row) => {
    showAction({
      kind: "status",
      hideKindTag: true,
      title: "删除记录",
      width: 680,
      description: "确认删除这条项目备注 / 研判记录？删除后该记录不会再出现在当前项目详情中。",
      summaryTitle: "当前记录",
      summary: [detail("记录类型", row.type), detail("关联内容", row.target)],
      fields: [
        field("操作原因", "", "textarea", [], { placeholder: "请输入删除该记录的原因" })
      ],
      canConfirm: (values) => values["操作原因"]?.trim(),
      confirmText: "确认删除",
      confirmTone: "danger",
      onConfirm: () => pushToast("项目备注已删除")
    });
  };

  return (
    <>
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox"><Search size={16} /><input placeholder="搜索关键词 / 标签 / 地址" /></div>
          <select className="filter-select"><option>全部标签类型</option><option>人工标签</option><option>案件标签</option></select>
          <select className="filter-select"><option>全部绑定对象</option><option>项目</option><option>地址</option></select>
          <select className="filter-select"><option>全部可信度</option><option>高</option><option>中</option><option>低</option><option>待复核</option></select>
          <DateRangeField label="创建时间" value={range} onChange={setRange} />
        </div>
      </Toolbar>

      <section className="panel">
        <PanelTitle icon={Tags} title="项目标签" action={<button className="primary" onClick={() => openProjectTagForm()}><Plus size={16} /> 给项目打标签</button>} />
        <Table
          className="project-detail-table project-tag-table"
          columns={["标签名称", "标签类型", "可信度", "证据说明", "创建人", "创建时间", "更新时间", "操作"]}
          rows={projectTagRows.map((row) => [
            <Tag type={row.confidence === "待复核" ? "warning" : "project"}>{row.name}</Tag>,
            row.type,
            row.confidence,
            ellipsis(row.evidence, 360),
            row.creator,
            row.createdAt,
            row.updatedAt,
            <RowActions actions={["编辑说明", "移除", "修改记录"]} onAction={(action) => {
              if (action === "编辑说明") openProjectTagForm(row);
              else if (action === "移除") openProjectTagRemove(row);
              else if (action === "修改记录") openHistoryDrawer(`${row.name} · 项目标签`, row.history);
            }} />
          ])}
        />
      </section>

      <section className="panel">
        <PanelTitle
          icon={WalletCards}
          title="项目内地址标签"
          action={<div className="panel-action-group"><button className="primary" onClick={() => openAddressTagForm()}><Plus size={16} /> 给地址打标签</button><button onClick={() => onGenericAction("导出标签", "导出当前项目范围内标签清单。", [detail("项目", project.name)])}><Download size={16} /> 导出标签</button></div>}
        />
        <Table
          className="project-detail-table project-address-tag-table"
          columns={["地址", "链", "地址分组", "项目内地址标签", "地址全局画像标签", "系统规则标签", "第三方标签", "标签类型", "可信度", "证据说明", "创建人", "创建时间", "更新时间", "操作"]}
          rows={addressTagRows.map((row) => [
            <button className="hash-link hash-link-compact" title={row.address}>{row.address}</button>,
            <span className="chain">{row.chain}</span>,
            row.group,
            renderTagList(row.projectAddressTags, "project"),
            renderTagList(row.globalProfileTags, "global"),
            renderTagList(row.ruleTags, "rule"),
            renderTagList(row.thirdPartyTags, "global"),
            row.type,
            row.confidence,
            ellipsis(row.evidence, 340),
            row.creator,
            row.createdAt,
            row.updatedAt,
            <RowActions actions={["编辑标签", "移除标签", "修改记录"]} onAction={(action) => {
              if (action === "编辑标签") openAddressTagForm(row);
              else if (action === "移除标签") openAddressTagRemove(row);
              else if (action === "修改记录") openHistoryDrawer(`${row.address} · 项目内地址标签`, row.history);
            }} />
          ])}
        />
      </section>

      <section className="panel">
        <PanelTitle icon={BookOpen} title="项目备注 / 研判记录" action={<button className="primary" onClick={() => openNoteForm()}><Plus size={16} /> 新增记录</button>} />
        <Table
          className="project-detail-table project-note-table"
          columns={["记录类型", "内容摘要", "关联对象", "关联内容", "创建人", "创建时间", "更新时间", "操作"]}
          rows={noteRows.map((row) => [
            <Tag type={row.type === "风险说明" ? "warning" : "project"}>{row.type}</Tag>,
            ellipsis(row.summary, 420),
            row.object,
            row.target,
            row.creator,
            row.createdAt,
            row.updatedAt,
            <RowActions actions={["编辑", "删除", "修改记录"]} onAction={(action) => {
              if (action === "编辑") openNoteForm(row);
              else if (action === "删除") openNoteDelete(row);
              else if (action === "修改记录") openHistoryDrawer(`${row.type} · 项目备注`, row.history);
            }} />
          ])}
        />
      </section>
    </div>
    {historyDrawer ? <FlowDetailDrawer detail={historyDrawer} onClose={() => setHistoryDrawer(null)} onGenericAction={onGenericAction} /> : null}
    </>
  );
}

function LegacyProjectTagsPage({ project, addresses, onGenericAction, showAction, pushToast }) {
  const [range, setRange] = useState({ start: "", end: "" });
  const [showGlobalReference, setShowGlobalReference] = useState(false);
  const projectTagRows = [
    ["重点监控", "人工标签", "项目", "人工复核", "高", "启用", "项目资金规模较大，持续监控复核。", "周分析", "2026-06-12", "2026-06-26"],
    ["疑似出金复核", "案件标签", "项目", "交易明细复核", "待复核", "启用", "多笔大额稳定币转出至交易所热钱包，需继续复核。", "林研判", "2026-06-18", "2026-06-29"],
    ["历史归档观察", "人工标签", "项目", "人工添加", "中", "停用", "用于保留历史关注范围，当前不参与日常监控。", "陈数据", "2026-05-28", "2026-06-21"]
  ];
  const addressTagRows = [
    {
      address: addresses[0]?.address || "-",
      chain: addresses[0]?.chain || "TRON",
      globalRefs: ["高频交易地址", "USDT大额"],
      projectTags: ["疑似归集地址", "重点监控地址"],
      group: "核心地址组",
      source: "资金流分析",
      confidence: "待复核",
      status: "启用",
      evidence: "多个项目地址集中流入该地址，疑似共同归集点。",
      creator: "林研判",
      createdAt: "2026-06-18",
      updatedAt: "2026-06-29"
    },
    {
      address: addresses[1]?.address || "0x8a6f2C...",
      chain: addresses[1]?.chain || "BSC",
      globalRefs: ["Bridge", "Contract"],
      projectTags: ["疑似跨链中转"],
      group: "观察地址组",
      source: "交易明细复核",
      confidence: "中",
      status: "启用",
      evidence: "多次承接 TRON 侧资金后跨链转出至 BSC。",
      creator: "周分析",
      createdAt: "2026-06-20",
      updatedAt: "2026-06-27"
    }
  ];
  const globalReferenceRows = [
    ["Exchange", "第三方标签", "地址", "Tronscan", "中", "来源链上浏览器标签库", "0xBina...Hot", "2026-06-21"],
    ["多地址汇入", "系统规则标签", "地址", "规则命中", "低", "10 分钟内 8 个以上地址转入", addresses[0]?.address || "-", "2026-06-20"]
  ];
  const projectTagFields = [
    field("标签名称", "", "select", projectTagOptions),
    field("标签类型", "人工标签", "select", ["人工标签", "案件标签"]),
    field("标签来源", "人工添加", "select", ["人工添加", "人工复核"]),
    field("可信度", "待复核", "select", ["高", "中", "低", "待复核"]),
    field("证据说明", "", "textarea", [], { placeholder: "请输入证据说明" }),
    field("状态", "启用", "radio", ["启用", "停用"])
  ];
  const addressTagFields = [
    field("选择地址", addresses[0]?.address || "", "select", addresses.map((item) => item.address)),
    ...projectTagFields
  ];

  const openTagHistory = (tagName, changeAfter, reason) => {
    showAction({
      kind: "detail",
      hideKindTag: true,
      title: `${tagName} · 修改记录`,
      description: "",
      table: {
        columns: ["修改时间", "修改人", "变更项", "变更前内容", "变更后内容", "说明"],
        rows: [
          ["2026-06-29 11:20", "林研判", "可信度", "中", changeAfter, reason],
          ["2026-06-26 16:08", "周分析", "标签来源", "人工添加", "人工复核", "补充链上证据后更新来源口径"]
        ]
      },
      confirmText: "关闭",
      onConfirm: () => {}
    });
  };

  return (
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox"><Search size={16} /><input placeholder="搜索标签名称 / 地址" /></div>
          <select className="filter-select"><option>全部标签类型</option><option>人工标签</option><option>案件标签</option><option>系统规则标签</option><option>第三方标签</option></select>
          <select className="filter-select"><option>全部绑定对象</option><option>项目</option><option>地址</option></select>
          <select className="filter-select"><option>全部来源</option><option>人工添加</option><option>人工复核</option><option>规则命中</option><option>Tronscan</option><option>第三方标签库</option></select>
          <select className="filter-select"><option>全部可信度</option><option>高</option><option>中</option><option>低</option><option>待复核</option></select>
          <DateRangeField label="创建时间" value={range} onChange={setRange} />
        </div>
        <div className="toolbar-section toolbar-right">
          <button className="primary" onClick={() => onGenericAction("新增项目标签", "", projectTagFields)}><Plus size={16} /> 新增项目标签</button>
          <button onClick={() => onGenericAction("给地址添加标签", "", addressTagFields)}><Tags size={16} /> 给地址添加标签</button>
          <button onClick={() => setShowGlobalReference((current) => !current)}>{showGlobalReference ? "隐藏全局标签参考" : "显示全局标签参考"}</button>
          <button onClick={() => onGenericAction("导出标签", "导出当前项目范围内标签清单。", [detail("项目", project.name)])}><Download size={16} /> 导出标签</button>
        </div>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={Tags} title="项目标签" action={<span>仅在当前项目内生效</span>} />
        <Table
          className="project-detail-table"
          columns={["标签名称", "标签类型", "绑定对象", "标签来源", "可信度", "状态", "证据说明", "创建人", "创建时间", "更新时间", "操作"]}
          rows={projectTagRows.map((row) => [
            <Tag type={row[4] === "待复核" ? "warning" : "project"}>{row[0]}</Tag>,
            row[1],
            row[2],
            row[3],
            row[4],
            row[5] === "启用" ? <StatusBadge value="active" /> : <span className="badge muted">停用</span>,
            row[6],
            row[7],
            row[8],
            row[9],
            <RowActions actions={["查看", "编辑", "修改记录"]} onAction={(action) => action === "修改记录"
              ? openTagHistory(row[0], row[4], row[6])
              : onGenericAction(`${action}项目标签`, "", [detail("标签名称", row[0]), detail("标签类型", row[1]), detail("可信度", row[4]), detail("证据说明", row[6])])} />
          ])}
        />
      </section>
      <section className="panel">
        <PanelTitle icon={WalletCards} title="项目内地址标签" action={<span>全局标签与项目标签分开展示</span>} />
        <Table
          className="project-detail-table"
          columns={[
            "地址",
            "链",
            ...(showGlobalReference ? ["全局标签参考"] : []),
            "项目内标签",
            "地址分组",
            "标签来源",
            "可信度",
            "状态",
            "证据说明",
            "创建人",
            "创建时间",
            "更新时间",
            "操作"
          ]}
          rows={addressTagRows.map((row) => [
            <button className="hash-link hash-link-compact" title={row.address}>{row.address}</button>,
            <span className="chain">{row.chain}</span>,
            ...(showGlobalReference ? [<div className="tag-row tag-row-compact">{row.globalRefs.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>] : []),
            <div className="tag-row tag-row-compact">{row.projectTags.map((tag) => <Tag key={tag} type="project">{tag}</Tag>)}</div>,
            row.group,
            row.source,
            row.confidence,
            row.status === "启用" ? <StatusBadge value="active" /> : <span className="badge muted">停用</span>,
            row.evidence,
            row.creator,
            row.createdAt,
            row.updatedAt,
            <RowActions actions={["查看", "编辑", "修改记录"]} onAction={(action) => action === "修改记录"
              ? openTagHistory(row.projectTags[0], row.confidence, row.evidence)
              : onGenericAction(`${action}地址标签`, "", [detail("地址", row.address), detail("项目内标签", row.projectTags.join(" / ")), detail("可信度", row.confidence), detail("证据说明", row.evidence)])} />
          ])}
        />
      </section>
      {showGlobalReference && (
        <section className="panel">
          <PanelTitle icon={Globe2} title="全局标签参考" action={<span>只作研判参考，不写入当前项目</span>} />
          <Table
            className="project-detail-table"
            columns={["标签名称", "标签类型", "绑定对象", "来源", "可信度", "证据说明", "关联地址", "创建时间"]}
            rows={globalReferenceRows.map((row) => [
              <Tag type={row[1].includes("第三方") ? "global" : "rule"}>{row[0]}</Tag>,
              row[1],
              row[2],
              row[3],
              row[4],
              row[5],
              row[6],
              row[7]
            ])}
          />
        </section>
      )}
      <section className="panel">
        <PanelTitle icon={BookOpen} title="项目备注" />
        <div className="note-box project-note-stack">
          <div>
            <strong>案件摘要</strong>
            <p>当前项目重点关注东南亚跑分团伙的 TRON / BSC 双链资金归集路径，已确认核心归集地址 1 个、跨链中转地址 2 个。</p>
          </div>
          <div>
            <strong>当前研判结论</strong>
            <p>资金主要经 TRON 侧收款地址归集后转至 BSC 合约地址，再流向疑似交易所热钱包；共同对手方与归集地址已进入持续复核。</p>
          </div>
          <div>
            <strong>后续动作</strong>
            <p>继续补齐 2026-06-24 至 2026-06-30 的监听缺口交易，并对共同出金地址执行人工复核。</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function TaskDetailGrid({ items }) {
  return (
    <div className="task-detail-grid">
      {items.map((item) => (
        <div key={item.label} className="task-detail-card">
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

function TaskPipelineTable({ rows }) {
  return (
    <div className="modal-table-wrap">
      <table>
        <thead>
          <tr>
            <th>环节</th>
            <th>结果</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.step}>
              <td>{row.step}</td>
              <td><StatusBadge value={row.status} label={getTaskStatusLabel(row.status)} /></td>
              <td>{row.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TaskFailureDuplicateSection({ item }) {
  return (
    <div className="task-section-stack">
      <div>
        <strong>失败明细</strong>
        {item.failureDetails?.length ? (
          <div className="modal-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>序号</th>
                  <th>tx_hash</th>
                  <th>event_index</th>
                  <th>失败环节</th>
                  <th>失败原因</th>
                  <th>是否可重试</th>
                </tr>
              </thead>
              <tbody>
                {item.failureDetails.map((row) => (
                  <tr key={`${row.txHash}-${row.eventIndex}`}>
                    <td>{row.index}</td>
                    <td>{row.txHash}</td>
                    <td>{row.eventIndex}</td>
                    <td>{row.failedStep}</td>
                    <td>{row.reason}</td>
                    <td>{row.retryable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="muted-text">当前批次没有失败事件。</p>}
      </div>
      <div>
        <strong>重复摘要</strong>
        {item.duplicateDetails?.length ? (
          <div className="modal-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>tx_hash</th>
                  <th>event_index</th>
                  <th>去重键</th>
                  <th>处理结果</th>
                </tr>
              </thead>
              <tbody>
                {item.duplicateDetails.map((row) => (
                  <tr key={`${row.txHash}-${row.eventIndex}`}>
                    <td>{row.txHash}</td>
                    <td>{row.eventIndex}</td>
                    <td>{row.dedupeKey}</td>
                    <td>{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="muted-text">当前批次没有重复事件。</p>}
      </div>
    </div>
  );
}

function TaskPayloadSamples({ samples, pushToast }) {
  return (
    <div className="task-section-stack">
      {samples.map((sample) => {
        const payloadText = JSON.stringify(sample.payload, null, 2);
        return (
          <div key={sample.label} className="task-payload-card">
            <div className="task-payload-header">
              <strong>{sample.label}</strong>
              <button type="button" onClick={() => copyToClipboard(payloadText, pushToast, "JSON 已复制")}>
                <Copy size={14} /> 复制 JSON
              </button>
            </div>
            <pre>{payloadText}</pre>
          </div>
        );
      })}
    </div>
  );
}

function TaskCellText({ value, mode = "ellipsis" }) {
  const text = String(value ?? "-");
  return <span className={mode === "wrap" ? "task-cell-wrap" : "task-cell-ellipsis"} title={text}>{text}</span>;
}

function TaskActionCell({ actions, onAction }) {
  return (
    <div className="task-cell-actions">
      <RowActions actions={actions} onAction={onAction} className="task-row-actions" />
    </div>
  );
}

const taskLogColgroups = {
  ingestion: ["9%", "7%", "5%", "5%", "5%", "5%", "5%", "5%", "7%", "8%", "8%", "16%", "10%"],
  scan: ["8%", "8%", "14%", "5%", "11%", "7%", "9%", "7%", "5%", "11%", "7%", "8%", "10%"],
  export: ["8%", "9%", "11%", "20%", "7%", "7%", "9%", "9%", "6%", "7%", "7%"]
};

function TaskFilterBar({ placeholder, filters, onChange, statusOptions, typeOptions, typeKey }) {
  const reset = {
    keyword: "",
    chain: TASK_LOG_CHAIN_OPTIONS[0],
    status: statusOptions[0],
    [typeKey]: typeOptions[0]
  };

  return (
    <Toolbar>
      <div className="toolbar-section toolbar-grow task-filter-grid">
        <div className="searchbox">
          <Search size={16} />
          <input value={filters.keyword} placeholder={placeholder} onChange={(event) => onChange((current) => ({ ...current, keyword: event.target.value }))} />
        </div>
        <select className="filter-select" value={filters.chain} onChange={(event) => onChange((current) => ({ ...current, chain: event.target.value }))}>
          {TASK_LOG_CHAIN_OPTIONS.map((option) => <option key={option}>{option}</option>)}
        </select>
        <select className="filter-select" value={filters.status} onChange={(event) => onChange((current) => ({ ...current, status: event.target.value }))}>
          {statusOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
        <select className="filter-select" value={filters[typeKey]} onChange={(event) => onChange((current) => ({ ...current, [typeKey]: event.target.value }))}>
          {typeOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
        <button onClick={() => onChange(reset)}><RefreshCcw size={16} /> 重置</button>
      </div>
    </Toolbar>
  );
}

function TaskLogPage({ taskLogState, setTaskLogState, showAction, pushToast, tab, setTab }) {
  const [ingestionFilters, setIngestionFilters] = useState({
    keyword: "",
    chain: TASK_LOG_CHAIN_OPTIONS[0],
    status: INGESTION_STATUS_OPTIONS[0],
    sourceType: INGESTION_SOURCE_OPTIONS[0]
  });
  const [scanFilters, setScanFilters] = useState({
    keyword: "",
    chain: TASK_LOG_CHAIN_OPTIONS[0],
    status: SCAN_STATUS_OPTIONS[0],
    taskType: SCAN_TYPE_OPTIONS[0]
  });
  const [exportFilters, setExportFilters] = useState({
    keyword: "",
    chain: TASK_LOG_CHAIN_OPTIONS[0],
    status: EXPORT_STATUS_OPTIONS[0],
    exportType: EXPORT_TYPE_OPTIONS[0]
  });
  const tabs = [["ingestion", "接入日志"], ["scan", "补扫任务"], ["export", "导出任务"]];
  const filteredIngestionLogs = useMemo(() => applyIngestionFilters(taskLogState.ingestionLogs, ingestionFilters), [taskLogState.ingestionLogs, ingestionFilters]);
  const filteredScanTasks = useMemo(() => applyScanFilters(taskLogState.scanTasks, scanFilters), [taskLogState.scanTasks, scanFilters]);
  const filteredExportTasks = useMemo(() => applyExportFilters(taskLogState.exportTasks, exportFilters), [taskLogState.exportTasks, exportFilters]);

  const openIngestionDetail = (item) => {
    showAction({
      kind: "detail",
      hideKindTag: true,
      width: 1080,
      title: "接入批次详情",
      description: `${item.batchId} · ${item.sourceType} · ${item.chain}`,
      summaryTitle: "批次基础信息",
      summary: [
        detail("批次ID", item.batchId),
        detail("来源", item.sourceType),
        detail("链", item.chain),
        detail("状态", <StatusBadge value={item.status} label={getTaskStatusLabel(item.status)} />),
        detail("开始时间", item.startedAt),
        detail("结束时间", item.finishedAt),
        detail("耗时", item.duration),
        detail("错误摘要", item.errorSummary)
      ],
      sections: [
        {
          title: "处理结果统计",
          content: (
            <TaskDetailGrid
              items={[
                { label: "接收数量", value: item.receivedCount },
                { label: "处理数量", value: item.processedCount },
                { label: "成功数量", value: item.successCount },
                { label: "失败数量", value: item.failedCount },
                { label: "重复数量", value: item.duplicateCount },
                { label: "命中项目地址", value: item.hitAddressCount }
              ]}
            />
          )
        },
        {
          title: "接入流程结果",
          content: <TaskPipelineTable rows={item.pipelineResults} />
        },
        {
          title: "失败与重复明细",
          content: <TaskFailureDuplicateSection item={item} />
        },
        {
          title: "原始数据样例 raw payload",
          content: <TaskPayloadSamples samples={item.rawPayloadSamples.slice(0, 3)} pushToast={pushToast} />
        }
      ],
      confirmText: "关闭"
    });
  };

  const openReprocessModal = (item) => {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "重处理接入批次",
      description: "",
      notice: {
        tone: "warn",
        text: "已成功入库事件会通过幂等去重避免重复写入。"
      },
      summaryTitle: "批次信息",
      summary: [
        detail("批次ID", item.batchId),
        detail("来源", item.sourceType),
        detail("链", item.chain),
        detail("失败数量", item.failedCount),
        detail("重复数量", item.duplicateCount),
        detail("错误摘要", item.errorMessage)
      ],
      fields: [
        field("重处理范围", "仅失败数据", "radio", ["仅失败数据", "全批次重新处理"])
      ],
      confirmText: "确认重处理",
      onConfirm: (values) => pushToast(`${item.batchId} 已提交${values["重处理范围"]}任务`)
    });
  };

  const openScanDetail = (item) => {
    showAction({
      kind: "detail",
      hideKindTag: true,
      width: 980,
      title: "补扫任务详情",
      description: `${item.id} · ${item.taskType}`,
      summaryTitle: "任务概览",
      summary: [
        detail("任务ID", item.id),
        detail("任务类型", item.taskType),
        detail("目标对象", item.targetObject),
        detail("链", item.chain),
        detail("补扫范围", item.scope),
        detail("当前进度", `${item.progress}%`),
        detail("当前游标", item.cursor),
        detail("状态", <StatusBadge value={item.status} label={getTaskStatusLabel(item.status)} />)
      ],
      sections: [
        {
          title: "处理统计",
          content: (
            <TaskDetailGrid
              items={[
                { label: "已扫描数量", value: item.scannedCount },
                { label: "新增交易明细", value: item.newDetailCount },
                { label: "重复数量", value: item.duplicateCount },
                { label: "失败数量", value: item.failedCount },
                { label: "重试次数", value: item.retryCount },
                { label: "失败原因", value: item.failureReason }
              ]}
            />
          )
        },
        {
          title: "时间信息",
          content: (
            <TaskDetailGrid
              items={[
                { label: "创建时间", value: item.createdAt },
                { label: "开始时间", value: item.startedAt },
                { label: "更新时间", value: item.updatedAt },
                { label: "完成时间", value: item.finishedAt }
              ]}
            />
          )
        }
      ],
      confirmText: "关闭"
    });
  };

  const openPauseScan = (item) => {
    showAction({
      kind: "confirm",
      hideKindTag: true,
      title: "暂停补扫任务",
      description: "暂停后保留当前游标，可继续补扫。",
      details: [
        detail("任务ID", item.id),
        detail("任务类型", item.taskType),
        detail("当前游标", item.cursor),
        detail("当前状态", getTaskStatusLabel(item.status))
      ],
      confirmText: "确认暂停",
      onConfirm: () => {
        setTaskLogState((current) => pauseScanTask(current, item.id, { now: formatDemoDateTime(new Date("2026-07-06T10:42:00+08:00")) }));
        pushToast(`${item.id} 已暂停`);
      }
    });
  };

  const openResumeScan = (item) => {
    showAction({
      kind: "confirm",
      hideKindTag: true,
      title: "恢复补扫任务",
      description: "从当前游标继续执行。",
      details: [
        detail("任务ID", item.id),
        detail("任务类型", item.taskType),
        detail("当前游标", item.cursor),
        detail("当前状态", getTaskStatusLabel(item.status))
      ],
      confirmText: "确认恢复",
      onConfirm: () => {
        setTaskLogState((current) => resumeScanTask(current, item.id, { now: formatDemoDateTime(new Date("2026-07-06T10:46:00+08:00")) }));
        pushToast(`${item.id} 已恢复执行`);
      }
    });
  };

  const openRetryScan = (item) => {
    showAction({
      kind: "confirm",
      hideKindTag: true,
      title: "重试补扫任务",
      description: "保留失败范围和当前游标，重试次数 +1，状态变为重试中。",
      details: [
        detail("任务ID", item.id),
        detail("当前游标", item.cursor),
        detail("失败原因", item.failureReason),
        detail("当前重试次数", item.retryCount)
      ],
      confirmText: "确认重试",
      onConfirm: () => {
        setTaskLogState((current) => retryScanTask(current, item.id, { now: formatDemoDateTime(new Date("2026-07-06T10:48:00+08:00")) }));
        pushToast(`${item.id} 已进入重试中`);
      }
    });
  };

  const openExportFailure = (item) => {
    showAction({
      kind: "detail",
      hideKindTag: true,
      title: "导出失败原因",
      description: "",
      summaryTitle: "任务信息",
      summary: [
        detail("任务ID", item.id),
        detail("导出类型", item.exportType),
        detail("所属项目", item.projectName),
        detail("原筛选条件", item.filtersSummary)
      ],
      details: [
        detail("失败原因", item.failureReason),
        detail("原任务状态", getTaskStatusLabel(item.status))
      ],
      confirmText: "关闭"
    });
  };

  const openRecreateExport = (item) => {
    showAction({
      kind: "confirm",
      hideKindTag: true,
      title: "重新导出任务",
      description: "系统将按原筛选条件重新创建导出任务。",
      details: [
        detail("原任务ID", item.id),
        detail("导出类型", item.exportType),
        detail("原筛选条件", item.filtersSummary),
        detail("原任务状态", getTaskStatusLabel(item.status))
      ],
      confirmText: "确认重新导出",
      onConfirm: () => {
        setTaskLogState((current) => recreateExportTask(current, item.id, {
          now: formatDemoDateTime(new Date("2026-07-06T10:50:00+08:00")),
          createdBy: "林研判"
        }));
        pushToast("已创建新的导出任务");
      }
    });
  };

  return (
    <div className="content-stack">
      <div className="tabs">
        {tabs.map(([id, label]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {tab === "ingestion" && (
        <IngestionTable
          items={filteredIngestionLogs}
          filters={ingestionFilters}
          setFilters={setIngestionFilters}
          onDetail={openIngestionDetail}
          onReprocess={openReprocessModal}
        />
      )}
      {tab === "scan" && (
        <ScanTable
          items={filteredScanTasks}
          filters={scanFilters}
          setFilters={setScanFilters}
          onDetail={openScanDetail}
          onPause={openPauseScan}
          onResume={openResumeScan}
          onRetry={openRetryScan}
        />
      )}
      {tab === "export" && (
        <ExportsTable
          items={filteredExportTasks}
          filters={exportFilters}
          setFilters={setExportFilters}
          onViewFailure={openExportFailure}
          onRecreate={openRecreateExport}
          onDownload={(item) => pushToast(`已开始下载 ${item.id}（${item.exportType}）`)}
        />
      )}
    </div>
  );
}

function SystemPage({ showAction, pushToast, onOpenReleaseNotes }) {
  const [tab, setTab] = useState("accounts");
  const [accountItems, setAccountItems] = useState(accounts);
  const [roleItems, setRoleItems] = useState(roles);
  const [selectedRoleCode, setSelectedRoleCode] = useState("ROLE_ANALYST");
  const tabs = [["accounts", "账号管理"], ["roles", "角色管理"], ["menu", "菜单权限"], ["audit", "操作日志"]];

  const openSimpleAction = (title, description, details = [], confirmText = "确认") => {
    showAction({
      kind: details.length ? "detail" : "confirm",
      title,
      description,
      details,
      confirmText,
      onConfirm: () => pushToast(`${title} 已完成`)
    });
  };

  const updateAccount = (username, nextValues) => {
    setAccountItems((items) => items.map((item) => item.username === username ? { ...item, ...nextValues } : item));
  };

  const updateRole = (code, nextValues) => {
    setRoleItems((items) => items.map((item) => item.code === code ? { ...item, ...nextValues } : item));
  };

  return (
    <div className="content-stack">
      <section className="panel system-release-panel">
        <div>
          <strong>当前系统版本 v{APP_VERSION}</strong>
          <p>本次发布聚焦数据任务与日志优化，接入批次、补扫任务和导出任务已补齐状态字段、详情模块和动作规则。</p>
        </div>
        <button className="primary" onClick={onOpenReleaseNotes}>查看本次更新</button>
      </section>
      <div className="tabs">
        {tabs.map(([id, label]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {tab === "accounts" && (
        <AccountTable
          accounts={accountItems}
          roles={roleItems}
          showAction={showAction}
          pushToast={pushToast}
          updateAccount={updateAccount}
          openSimpleAction={openSimpleAction}
        />
      )}
      {tab === "roles" && (
        <RoleTable
          roles={roleItems}
          showAction={showAction}
          pushToast={pushToast}
          updateRole={updateRole}
          onOpenPermission={(roleCode) => {
            setSelectedRoleCode(roleCode);
            setTab("menu");
          }}
          openSimpleAction={openSimpleAction}
        />
      )}
      {tab === "menu" && (
        <MenuPermissionPage
          roles={roleItems}
          selectedRoleCode={selectedRoleCode}
          setSelectedRoleCode={setSelectedRoleCode}
          showAction={showAction}
          pushToast={pushToast}
        />
      )}
      {tab === "audit" && <AuditTable onGenericAction={openSimpleAction} />}
    </div>
  );
}

function IngestionTable({ items, filters, setFilters, onDetail, onReprocess }) {
  return (
    <div className="content-stack">
      <TaskFilterBar
        placeholder="搜索批次ID或错误信息"
        filters={filters}
        onChange={setFilters}
        statusOptions={INGESTION_STATUS_OPTIONS}
        typeOptions={INGESTION_SOURCE_OPTIONS}
        typeKey="sourceType"
      />
      <section className="panel">
        <PanelTitle icon={DatabaseZap} title="数据接入日志" action={<span>{items.length} 个批次</span>} />
        <Table
          className="task-log-table task-log-ingestion-table"
          colgroup={taskLogColgroups.ingestion}
          columns={INGESTION_COLUMNS}
          rows={items.map((item) => [
            <TaskCellText value={item.batchId} />,
            <TaskCellText value={item.sourceType} />,
            item.chain,
            item.receivedCount,
            item.processedCount,
            item.successCount,
            item.failedCount,
            item.duplicateCount,
            <StatusBadge value={item.status} label={getTaskStatusLabel(item.status)} />,
            <TaskCellText value={item.startedAt} />,
            <TaskCellText value={item.finishedAt} />,
            <TaskCellText value={item.errorMessage} mode="wrap" />,
            <TaskActionCell
              actions={getIngestionActions(item)}
              onAction={(action) => {
                if (action === "详情") onDetail(item);
                if (action === "重处理") onReprocess(item);
              }}
            />
          ])}
        />
      </section>
    </div>
  );
}

function ScanTable({ items, filters, setFilters, onDetail, onPause, onResume, onRetry }) {
  return (
    <div className="content-stack">
      <TaskFilterBar
        placeholder="搜索任务ID、目标对象或失败原因"
        filters={filters}
        onChange={setFilters}
        statusOptions={SCAN_STATUS_OPTIONS}
        typeOptions={SCAN_TYPE_OPTIONS}
        typeKey="taskType"
      />
      <section className="panel">
        <PanelTitle icon={RefreshCcw} title="历史补扫任务" action={<span>{items.length} 个任务</span>} />
        <Table
          className="task-log-table task-log-scan-table"
          colgroup={taskLogColgroups.scan}
          columns={SCAN_COLUMNS}
          rows={items.map((item) => [
            <TaskCellText value={item.id} />,
            <TaskCellText value={item.taskType} mode="wrap" />,
            <TaskCellText value={item.targetObject} mode="wrap" />,
            item.chain,
            <TaskCellText value={item.scope} mode="wrap" />,
            <Progress value={item.progress} />,
            <TaskCellText value={item.cursor} mode="wrap" />,
            <StatusBadge value={item.status} label={getTaskStatusLabel(item.status)} />,
            item.retryCount,
            <TaskCellText value={item.failureReason} mode="wrap" />,
            <TaskCellText value={item.createdAt} />,
            <TaskCellText value={item.updatedAt} />,
            <TaskActionCell
              actions={getScanActions(item)}
              onAction={(action) => {
                if (action === "详情") onDetail(item);
                if (action === "暂停") onPause(item);
                if (action === "恢复") onResume(item);
                if (action === "重试") onRetry(item);
              }}
            />
          ])}
        />
      </section>
    </div>
  );
}

function ExportsTable({ items, filters, setFilters, onViewFailure, onRecreate, onDownload }) {
  return (
    <div className="content-stack">
      <TaskFilterBar
        placeholder="搜索任务ID、项目或筛选条件"
        filters={filters}
        onChange={setFilters}
        statusOptions={EXPORT_STATUS_OPTIONS}
        typeOptions={EXPORT_TYPE_OPTIONS}
        typeKey="exportType"
      />
      <section className="panel">
        <PanelTitle icon={FileDown} title="导出任务" action={<span>{items.length} 个任务</span>} />
        <Table
          className="task-log-table task-log-export-table"
          colgroup={taskLogColgroups.export}
          columns={EXPORT_COLUMNS}
          rows={items.map((item) => [
            <TaskCellText value={item.id} />,
            <TaskCellText value={item.exportType} mode="wrap" />,
            <TaskCellText value={item.projectName} mode="wrap" />,
            <TaskCellText value={item.filtersSummary} mode="wrap" />,
            <StatusBadge value={item.status} label={getTaskStatusLabel(item.status)} />,
            <TaskCellText value={item.createdBy} />,
            <TaskCellText value={item.createdAt} />,
            <TaskCellText value={item.finishedAt} />,
            item.fileSize,
            <TaskCellText value={item.failureReason} mode="wrap" />,
            getExportActions(item).length
              ? (
                <TaskActionCell
                  actions={getExportActions(item)}
                  onAction={(action) => {
                    if (action === "下载") onDownload(item);
                    if (action === "查看原因") onViewFailure(item);
                    if (action === "重新导出") onRecreate(item);
                  }}
                />
              )
              : <span className="muted-inline">-</span>
          ])}
        />
      </section>
    </div>
  );
}

function AccountTable({ accounts, roles, showAction, pushToast, updateAccount, openSimpleAction }) {
  const [timeType, setTimeType] = useState("创建时间");
  const [dateRange, setDateRange] = useState({ start: "2026-06-01", end: "2026-06-30" });
  const accountFields = [
    field("登录用户名", "new_user"),
    field("展示名称", "新增研判员"),
    field("邮箱", "new_user@internal.local"),
    field("初始密码", "Auto@2026", "password"),
    field("确认密码", "Auto@2026", "password"),
    field("绑定角色", ["分析师"], "multiselect", roles.map((item) => item.name)),
    field("账号状态", "启用", "radio", ["启用", "禁用"]),
    field("强制首次登录修改密码", true, "switch"),
    field("备注", "", "textarea", [], { placeholder: "" })
  ];

  return (
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox account-search"><Search size={16} /><input placeholder="搜索登录用户名或展示名称" /></div>
          <select className="filter-select"><option>全部角色</option>{roles.map((item) => <option key={item.code}>{item.name}</option>)}</select>
          <select className="filter-select narrow"><option>全部状态</option><option>启用</option><option>禁用</option><option>锁定</option></select>
          <select className="filter-select" value={timeType} onChange={(event) => setTimeType(event.target.value)}><option>创建时间</option><option>最近登录时间</option></select>
          <DateRangeField value={dateRange} onChange={setDateRange} label={timeType} />
          <button onClick={() => { setTimeType("创建时间"); setDateRange({ start: "", end: "" }); }}><RefreshCcw size={16} /> 重置</button>
        </div>
        <div className="toolbar-section toolbar-right">
          <button className="primary" onClick={() => showAction({ kind: "form", title: "新增账号", description: "填写账号信息后创建登录账号。", fields: accountFields, confirmText: "创建账号", onConfirm: () => pushToast("账号已创建") })}><Plus size={16} /> 新增账号</button>
        </div>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={KeyRound} title="账号管理" />
      <Table
        columns={["登录用户名", "展示名称", "绑定角色", "邮箱", "账号状态", "最近登录时间", "创建人", "创建时间", "操作"]}
        rows={accounts.map((item) => [
          item.username,
          item.displayName,
          <div className="tag-row">{item.roles.map((role) => <Tag key={role} type="project">{role}</Tag>)}</div>,
          item.email,
          <StatusBadge value={item.status} label={accountStatusText[item.status]} />,
          item.lastLogin,
          item.createdBy,
          item.created,
          <AccountRowActions item={item} onAction={(action) => handleAccountAction(action, item, { roles, showAction, pushToast, updateAccount, openSimpleAction })} />
        ])}
      />
      </section>
    </div>
  );
}

function handleAccountAction(action, item, { roles, showAction, pushToast, updateAccount, openSimpleAction }) {
  const summary = [
    detail("登录用户名", item.username),
    detail("展示名称", item.displayName),
    detail("当前状态", <StatusBadge value={item.status} label={accountStatusText[item.status]} />)
  ];
  if (action === "编辑") {
    showAction({
      kind: "form",
      title: "编辑账号",
      description: "维护账号基础信息、绑定角色和账号状态。",
      summary,
      fields: [
      field("展示名称", item.displayName),
      field("邮箱", item.email),
      field("绑定角色", item.roles, "multiselect", roles.map((role) => role.name)),
      field("账号状态", accountStatusText[item.status] || "启用", "radio", ["启用", "禁用"]),
      field("强制下次登录修改密码", item.forceChangePassword, "switch"),
      field("备注", "", "textarea", [], { placeholder: "" })
    ],
      confirmText: "保存修改",
      onConfirm: (values) => {
        updateAccount(item.username, {
          displayName: values["展示名称"] || item.displayName,
          email: values["邮箱"] || item.email,
          roles: values["绑定角色"] || item.roles,
          status: values["账号状态"] === "禁用" ? "disabled" : "active",
          forceChangePassword: Boolean(values["强制下次登录修改密码"]),
          updatedAt: "2026-06-30 10:12"
        });
        pushToast("账号信息已更新");
      }
    });
    return;
  }
  if (action === "分配角色") {
    showAction({
      kind: "form",
      title: "分配角色",
      description: "为账号绑定一个或多个系统角色。",
      summary: [...summary, detail("当前角色", item.roles.join(" / "))],
      fields: [
      field("绑定角色", item.roles, "multiselect", roles.map((role) => role.name)),
      field("备注", "", "textarea", [], { placeholder: "" })
    ],
      confirmText: "保存角色",
      onConfirm: (values) => {
        updateAccount(item.username, {
          roles: values["绑定角色"] || item.roles,
          updatedAt: "2026-06-30 10:15"
        });
        pushToast("角色分配已更新");
      }
    });
    return;
  }
  if (action === "重置密码") {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "重置密码",
      description: "请设置新的登录密码。",
      summary,
      fields: [
        field("重置方式", "自动生成密码", "radio", ["自动生成密码", "手动设置密码"]),
        field("自动生成密码", "Auto@2026#9X", "copytext", [], { when: (values) => values["重置方式"] !== "手动设置密码" }),
        field("新密码", "", "password", [], { when: (values) => values["重置方式"] === "手动设置密码", placeholder: "请输入不少于 8 位的新密码" }),
        field("确认密码", "", "password", [], { when: (values) => values["重置方式"] === "手动设置密码", placeholder: "请再次输入新密码" }),
        field("强制下次登录修改密码", true, "switch"),
        field("操作原因", "", "textarea", [], { placeholder: "请输入重置原因" }),
        field("管理员登录密码", "", "password", [], { placeholder: "可选，用于高风险确认" })
      ],
      confirmText: "确认重置",
      canConfirm: (values) => {
        const reason = String(values["操作原因"] || "").trim();
        if (!reason) return { enabled: false, reason: "请填写操作原因" };
        if (values["重置方式"] === "手动设置密码") {
          const password = String(values["新密码"] || "");
          const confirmPassword = String(values["确认密码"] || "");
          if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return { enabled: false, reason: "密码需至少 8 位且包含字母和数字" };
          if (password !== confirmPassword) return { enabled: false, reason: "两次输入的密码不一致" };
        }
        return { enabled: true };
      },
      onConfirm: (values) => {
        updateAccount(item.username, {
          forceChangePassword: Boolean(values["强制下次登录修改密码"]),
          updatedAt: "2026-06-30 10:18"
        });
        pushToast("密码已重置");
      }
    });
    return;
  }
  if (action === "禁用") {
    showAction({
      kind: "form",
      hideKindTag: true,
      confirmTone: "danger",
      title: "禁用账号",
      description: "禁用后，该账号将无法登录系统。若账号当前在线，可选择立即下线。",
      notice: { tone: "danger", text: "禁用后，该账号将无法登录系统。若账号当前在线，可选择立即下线。" },
      summary: [
        detail("登录用户名", item.username),
        detail("展示名称", item.displayName),
        detail("当前状态", <StatusBadge value={item.status} label={accountStatusText[item.status]} />),
        detail("绑定角色", item.roles.join(" / ")),
        detail("最近登录", item.lastLogin)
      ],
      fields: [
        field("禁用原因", "", "textarea", [], { placeholder: "请输入禁用原因，例如：人员离职、账号停用、权限调整等" }),
        field("立即下线当前会话", true, "switch"),
        field("确认操作", false, "checkbox", [], { checkboxLabel: "我确认禁用该账号" })
      ],
      confirmText: "确认禁用",
      canConfirm: (values) => {
        const reason = String(values["禁用原因"] || "").trim();
        if (!reason) return { enabled: false, reason: "请填写禁用原因" };
        if (!values["确认操作"]) return { enabled: false, reason: "请先确认禁用该账号" };
        return { enabled: true };
      },
      onConfirm: () => {
        updateAccount(item.username, { status: "disabled", updatedAt: "2026-06-30 10:20" });
        pushToast("账号已禁用");
      }
    });
    return;
  }
  if (action === "启用") {
    showAction({
      kind: "confirm",
      hideKindTag: true,
      title: "启用账号",
      description: "启用后，该账号可重新登录系统。",
      summary,
      confirmText: "确认启用",
      onConfirm: () => {
        updateAccount(item.username, { status: "active", updatedAt: "2026-06-30 10:21" });
        pushToast("账号已启用");
      }
    });
    return;
  }
  if (action === "解锁") {
    showAction({
      kind: "form",
      hideKindTag: true,
      title: "解锁账号",
      description: "请确认解锁设置。",
      summary: [...summary, detail("锁定原因", item.lockReason)],
      fields: [
        field("是否重置失败次数", true, "switch"),
        field("操作原因", "", "textarea", [], { placeholder: "请输入解锁原因" })
      ],
      confirmText: "确认解锁",
      canConfirm: (values) => ({ enabled: String(values["操作原因"] || "").trim().length > 0, reason: "请填写解锁原因" }),
      onConfirm: () => {
        updateAccount(item.username, { status: "active", lockReason: "-", updatedAt: "2026-06-30 10:24" });
        pushToast("账号已解锁");
      }
    });
    return;
  }
  openSimpleAction("查看账号操作日志", "查看账号最近的登录、密码、角色和状态变更记录。", [
    detail("登录用户名", item.username),
    detail("展示名称", item.displayName),
    detail("当前状态", accountStatusText[item.status]),
    detail("最近登录时间", item.lastLogin)
  ]);
}

function RoleTable({ roles, showAction, pushToast, updateRole, onOpenPermission, openSimpleAction }) {
  return (
    <div className="content-stack">
      <Toolbar>
        <div className="toolbar-section toolbar-grow">
          <div className="searchbox account-search"><Search size={16} /><input placeholder="搜索角色名称或角色编码" /></div>
          <select className="filter-select"><option>全部状态</option><option>启用</option><option>禁用</option></select>
          <button><RefreshCcw size={16} /> 重置</button>
        </div>
        <div className="toolbar-section toolbar-right">
          <button onClick={() => openSimpleAction("批量修改角色状态", "按当前勾选角色批量更新启用状态。", [detail("已选择", "2 个角色"), detail("变更后状态", "禁用")], "确认批量修改")}><Pause size={16} /> 批量修改状态</button>
          <button onClick={() => openSimpleAction("批量删除角色", "仅允许删除无关联用户的自定义角色。", [detail("已选择", "1 个角色"), detail("校验结果", "通过")], "确认删除")}><X size={16} /> 批量删除</button>
          <button className="primary" onClick={() => showAction({ kind: "form", title: "新增角色", description: "填写角色基础信息后创建角色。", fields: [field("角色名称", "数据复核员"), field("角色编码", "ROLE_DATA_REVIEWER"), field("排序号", "50"), field("数据权限类型", "本部门", "select", ["全部数据权限", "本部门及以下", "本部门", "仅本人数据", "自定义部门"]), field("状态", "启用", "radio", ["启用", "禁用"]), field("职责描述", "负责标签复核和数据质量检查", "textarea")], confirmText: "创建角色", onConfirm: () => pushToast("角色已创建") })}><Plus size={16} /> 新增角色</button>
        </div>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={UsersRound} title="角色管理" />
        <Table
          columns={["角色名称", "角色编码", "排序号", "数据权限类型", "状态", "关联用户数", "创建人", "创建时间", "更新时间", "职责描述", "操作"]}
          rows={roles.map((item) => [
            item.name,
            item.code,
            item.sort,
            item.dataScope,
          <StatusBadge value={item.status === "active" ? "active" : "disabled"} label={item.status === "active" ? "启用" : "禁用"} />,
            <button className="link-btn" onClick={() => openSimpleAction("查看关联用户", "查看当前角色已绑定的账号名单。", [detail("角色", item.name), detail("关联用户数", `${item.accountCount} 人`)])}>{item.accountCount} 人</button>,
            item.creator,
            item.created,
            item.updatedAt,
            item.description,
            <RoleRowActions item={item} onAction={(action) => handleRoleAction(action, item, { showAction, pushToast, updateRole, onOpenPermission, openSimpleAction })} />
          ])}
        />
      </section>
    </div>
  );
}

function handleRoleAction(action, item, { showAction, pushToast, updateRole, onOpenPermission, openSimpleAction }) {
  if (item.protected && ["编辑", "停用", "删除"].includes(action)) {
    openSimpleAction("内置保护机制已生效", "系统默认顶级角色禁止修改、禁用或删除。", [detail("角色", item.name), detail("角色编码", item.code)]);
    return;
  }
  if (action === "编辑") {
    showAction({
      kind: "form",
      title: "修改角色",
      description: "修改角色名称、排序、数据权限类型和职责描述。",
      summary: [detail("角色ID", item.id), detail("角色编码", item.code)],
      fields: [
        field("角色名称", item.name),
        field("排序号", String(item.sort)),
        field("数据权限类型", item.dataScope, "select", ["全部数据权限", "本部门及以下", "本部门", "仅本人数据", "自定义部门"]),
        field("状态", item.status === "active" ? "启用" : "禁用", "radio", ["启用", "禁用"]),
        field("职责描述", item.description, "textarea")
      ],
      confirmText: "保存修改",
      onConfirm: (values) => {
        updateRole(item.code, {
          name: values["角色名称"] || item.name,
          sort: Number(values["排序号"] || item.sort),
          dataScope: values["数据权限类型"] || item.dataScope,
          status: values["状态"] === "禁用" ? "disabled" : "active",
          description: values["职责描述"] || item.description,
          updatedAt: "2026-06-30 10:28"
        });
        pushToast("角色信息已更新");
      }
    });
    return;
  }
  if (action === "配置权限" || action === "查看权限") {
    onOpenPermission(item.code);
    pushToast(`已切换到「${item.name}」的菜单权限配置`);
    return;
  }
  if (action === "复制角色") {
    showAction({
      kind: "form",
      title: "复制角色",
      description: "复制当前角色的基础信息和权限模板。",
      summary: [detail("来源角色", item.name), detail("角色编码", item.code)],
      fields: [
        field("新角色名称", `${item.name} - 副本`),
        field("新角色编码", `${item.code}_COPY`),
        field("排序号", String(item.sort + 1))
      ],
      confirmText: "确认复制",
      onConfirm: () => pushToast("角色复制成功")
    });
    return;
  }
  if (action === "删除" && item.accountCount > 0) {
    openSimpleAction("角色删除受限", "该角色已有绑定用户，需先解绑关联用户后才能删除。", [detail("角色", item.name), detail("关联用户数", `${item.accountCount} 人`)]);
    return;
  }
  if (action === "删除") {
    showAction({
      kind: "confirm",
      hideKindTag: true,
      confirmTone: "danger",
      title: "删除角色",
      description: "删除后该角色将无法继续分配给员工。",
      summary: [detail("角色名称", item.name), detail("角色编码", item.code)],
      confirmText: "确认删除",
      onConfirm: () => pushToast("角色已删除")
    });
    return;
  }
  showAction({
    kind: "confirm",
    hideKindTag: true,
    title: `${action}角色`,
    description: `确认${action === "停用" ? "禁用" : "启用"}该角色吗？`,
    summary: [detail("角色名称", item.name), detail("角色编码", item.code), detail("数据权限类型", item.dataScope)],
    confirmText: action === "停用" ? "确认禁用" : "确认启用",
    onConfirm: () => {
      updateRole(item.code, { status: action === "停用" ? "disabled" : "active", updatedAt: "2026-06-30 10:31" });
      pushToast(`角色已${action === "停用" ? "禁用" : "启用"}`);
    }
  });
}

function MenuPermissionPage({ roles, selectedRoleCode, setSelectedRoleCode, showAction, pushToast }) {
  const [permissionState, setPermissionState] = useState(permissionRows);
  const [keyword, setKeyword] = useState("");
  const [collapsedParents, setCollapsedParents] = useState([]);
  const [dataScope, setDataScope] = useState("仅本人数据");
  const [selectedDepartments, setSelectedDepartments] = useState(["dept-analyst"]);
  const [fieldPermissionState, setFieldPermissionState] = useState(fieldPermissions);
  const selectedRole = roles.find((item) => item.code === selectedRoleCode) || roles[0];
  const parentIds = permissionState.filter((item) => item.level === 0).map((item) => item.id);

  const togglePermission = (row, key) => {
    setPermissionState((items) => {
      const next = items.map((item) => ({ ...item }));
      const target = next.find((item) => item.id === row.id);
      target[key] = !target[key];
      if (row.level === 0) {
        next.forEach((item) => {
          if (item.parentId === row.id) item[key] = target[key];
        });
      } else {
        const siblings = next.filter((item) => item.parentId === row.parentId);
        const parent = next.find((item) => item.id === row.parentId);
        if (parent) parent[key] = siblings.some((item) => item[key]);
      }
      return next;
    });
  };

  const matchedParentIds = permissionState.reduce((ids, item) => {
    const keywordHit = `${item.module} ${item.route} ${item.icon}`.toLowerCase().includes(keyword.toLowerCase());
    if (keywordHit) ids.add(item.level === 0 ? item.id : item.parentId);
    return ids;
  }, new Set());

  const visibleRows = permissionState.filter((item) => {
    const keywordHit = !keyword || `${item.module} ${item.route} ${item.icon}`.toLowerCase().includes(keyword.toLowerCase()) || matchedParentIds.has(item.id);
    if (!keywordHit) return false;
    if (item.level === 1 && collapsedParents.includes(item.parentId)) return false;
    return true;
  });

  return (
    <div className="content-stack">
      <div className="permission-layout">
        <section className="panel permission-role-panel">
          <PanelTitle icon={UsersRound} title="角色列表" />
          <div className="permission-role-list">
            {roles.map((item) => (
              <button key={item.code} className={`permission-role-item ${item.code === selectedRoleCode ? "active" : ""}`} onClick={() => setSelectedRoleCode(item.code)}>
                <strong>{item.name}</strong>
                <span>{item.code}</span>
                <em>{item.accountCount} 个关联用户 · {item.dataScope}</em>
              </button>
            ))}
          </div>
        </section>
        <div className="content-stack">
          <Toolbar>
            <div className="toolbar-section toolbar-grow">
              <div className="searchbox account-search"><Search size={16} /><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="搜索菜单名称、Icon 或路由" /></div>
              <span className="permission-summary">当前角色：{selectedRole.name}</span>
            </div>
            <div className="toolbar-section toolbar-right">
              <button onClick={() => setPermissionState((items) => items.map((item) => ({ ...item, menu: true, read: true, create: true, update: true, delete: true, transfer: true })))}>一键全选</button>
              <button onClick={() => setPermissionState((items) => items.map((item) => ({ ...item, menu: false, read: false, create: false, update: false, delete: false, transfer: false })))}>取消全选</button>
              <button onClick={() => setCollapsedParents([])}>全部展开</button>
              <button onClick={() => setCollapsedParents(parentIds)}>全部折叠</button>
              <button onClick={() => showAction({ kind: "detail", title: "复制角色权限", description: "复制其他角色的权限矩阵作为当前角色的初始模板。", details: [detail("来源角色", "系统管理员"), detail("目标角色", selectedRole.name)], confirmText: "确认复制", onConfirm: () => pushToast("权限模板已复制") })}><Copy size={16} /> 复制权限</button>
            </div>
          </Toolbar>

          <section className="panel">
            <PanelTitle icon={ListChecks} title="菜单与按钮权限" action={<span className="permission-hint">保存后，该角色下的在线用户将在下次刷新或重新登录时生效。</span>} />
            <Table
              columns={["菜单名称", "菜单 Icon", "菜单路由 URL", "页面可见", "查", "增", "改", "删", "导入/导出", "展开"]}
              rows={visibleRows.map((item) => [
                <span className={item.level === 0 ? "permission-module" : "permission-child"}>{item.module}</span>,
                item.icon,
                item.route,
                <PermissionSwitch checked={item.menu} onToggle={() => togglePermission(item, "menu")} />,
                <PermissionSwitch checked={item.read} onToggle={() => togglePermission(item, "read")} />,
                <PermissionSwitch checked={item.create} onToggle={() => togglePermission(item, "create")} />,
                <PermissionSwitch checked={item.update} onToggle={() => togglePermission(item, "update")} />,
                <PermissionSwitch checked={item.delete} onToggle={() => togglePermission(item, "delete")} />,
                <PermissionSwitch checked={item.transfer} onToggle={() => togglePermission(item, "transfer")} />,
                item.level === 0 ? <button className="link-btn" onClick={() => setCollapsedParents((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])}>{collapsedParents.includes(item.id) ? "展开子项" : "折叠子项"}</button> : "-"
              ])}
            />
          </section>

          <div className="split">
            <section className="panel">
              <PanelTitle icon={Settings} title="数据权限" />
              <div className="modal-radio-group">
                {["全部数据权限", "本部门及以下", "本部门", "仅本人数据", "自定义部门"].map((option) => (
                  <label key={option} className={dataScope === option ? "selected" : ""}>
                    <input type="radio" checked={dataScope === option} onChange={() => setDataScope(option)} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              {dataScope === "自定义部门" && (
                <div className="permission-tree">
                  {departmentOptions.map((item) => {
                    const checked = selectedDepartments.includes(item.id);
                    return (
                      <label key={item.id} className={checked ? "selected" : ""}>
                        <input type="checkbox" checked={checked} onChange={() => setSelectedDepartments((current) => checked ? current.filter((id) => id !== item.id) : [...current, item.id])} />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>
            <section className="panel">
              <PanelTitle icon={Eye} title="字段权限" />
              <div className="field-permission-list">
                {fieldPermissionState.map((item, index) => (
                  <div key={`${item.page}-${item.field}`} className="field-permission-row">
                    <strong>{item.page} / {item.field}</strong>
                    <div className="modal-radio-group">
                      {["visible", "readonly", "hidden"].map((mode) => (
                        <label key={mode} className={item.mode === mode ? "selected" : ""}>
                          <input type="radio" checked={item.mode === mode} onChange={() => setFieldPermissionState((rows) => rows.map((row, rowIndex) => rowIndex === index ? { ...row, mode } : row))} />
                          <span>{mode === "visible" ? "可见" : mode === "readonly" ? "只读" : "隐藏"}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="page-actions">
            <button onClick={() => pushToast("已恢复到上次保存状态")}>取消</button>
            <button className="primary" onClick={() => showAction({ kind: "confirm", hideKindTag: true, title: "保存权限配置", description: "保存后会同步更新角色菜单、按钮、数据权限与字段权限。", summary: [detail("角色", selectedRole.name), detail("角色编码", selectedRole.code), detail("数据权限", dataScope)], confirmText: "保存权限", onConfirm: () => pushToast("修改成功，该角色下的在线用户将在下次刷新或重新登录时生效。") })}><BadgeCheck size={16} /> 保存权限</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PermissionSwitch({ checked, onToggle = () => {} }) {
  return <button className={`permission-switch ${checked ? "checked" : ""}`} aria-pressed={checked} onClick={onToggle}><span /></button>;
}

function AuditTable({ onGenericAction }) {
  return (
    <div className="content-stack">
      <Toolbar>
        <div className="searchbox"><Search size={16} /><input placeholder="搜索操作人 / 对象 / IP" /></div>
        <select><option>全部模块</option><option>项目/案件管理</option><option>地址监控中心</option><option>数据任务与日志</option><option>系统管理</option></select>
        <select><option>全部操作类型</option><option>项目状态变更</option><option>标签修改</option><option>菜单权限保存</option><option>补扫重试</option></select>
        <select><option>全部结果</option><option>成功</option><option>失败</option></select>
        <button><Clock3 size={16} /> 操作时间</button>
        <button onClick={() => onGenericAction("导出操作日志", "导出当前筛选条件下的审计记录。", [detail("格式", "Excel"), detail("范围", "当前筛选结果")])}><Download size={16} /> 导出</button>
      </Toolbar>
      <section className="panel">
        <PanelTitle icon={History} title="操作日志" />
        <Table
          columns={["操作时间", "操作人", "操作模块", "操作对象", "操作类型", "变更前", "变更后", "操作结果", "IP", "操作"]}
          rows={auditLogs.map((item) => [
            item.time,
            item.user,
            item.module,
            item.object,
            item.type,
            item.before,
            item.after,
            <span className={item.result === "成功" ? "success-text" : "danger-text"}>{item.result}</span>,
            item.ip,
            <RowActions actions={["查看详情"]} onAction={() => onGenericAction("操作日志详情", "查看本次操作的完整审计记录和变更快照。", [
              detail("操作时间", item.time),
              detail("操作人", item.user),
              detail("操作模块", item.module),
              detail("操作对象", item.object),
              detail("操作类型", item.type),
              detail("变更前", item.before),
              detail("变更后", item.after),
              detail("操作结果", item.result),
              detail("IP", item.ip)
            ])} />
          ])}
        />
      </section>
    </div>
  );
}

function DateRangeField({ label, value, onChange }) {
  return (
    <label className="date-range-field">
      <div className="date-range-label"><Clock3 size={16} /> {label}</div>
      <div className="date-range-inputs">
        <input type="date" value={value.start} onChange={(event) => onChange({ ...value, start: event.target.value })} />
        <span>至</span>
        <input type="date" value={value.end} onChange={(event) => onChange({ ...value, end: event.target.value })} />
      </div>
    </label>
  );
}

function FilterMultiSelect({ label, options, values, onChange }) {
  const [open, setOpen] = useState(false);
  const summary = values.length === 0 ? `全部${label}` : values.length === 1 ? values[0] : `${values[0]} +${values.length - 1}`;

  return (
    <div className="filter-multi-select">
      <button onClick={() => setOpen((current) => !current)}>{summary}</button>
      {open && (
        <div className="filter-multi-panel">
          {options.map((option) => {
            const checked = values.includes(option);
            return (
              <label key={option} className={checked ? "selected" : ""}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(checked ? values.filter((item) => item !== option) : [...values, option])}
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AccountRowActions({ item, onAction }) {
  const moreActions = item.status === "active"
    ? ["重置密码", "禁用", "查看日志"]
    : item.status === "disabled"
      ? ["启用", "查看日志"]
      : ["重置密码", "解锁", "查看日志"];

  return (
    <div className="row-actions">
      <button onClick={() => onAction("编辑")}>编辑</button>
      <button onClick={() => onAction("分配角色")}>分配角色</button>
      <ActionMenu label="更多" actions={moreActions} onAction={onAction} />
    </div>
  );
}

function RoleRowActions({ item, onAction }) {
  const actions = item.protected
    ? ["查看权限"]
    : ["编辑", "配置权限", "复制角色", item.status === "active" ? "停用" : "启用", "删除"];

  return <ActionMenu label="更多" actions={actions} onAction={onAction} />;
}

function ActionMenu({ label, actions, onAction }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="action-menu">
      <button onClick={() => setOpen((current) => !current)}>{label}</button>
      {open && (
        <div className="action-menu-list">
          {actions.map((action) => (
            <button key={action} onClick={() => { setOpen(false); onAction(action); }}>{action}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function TransactionDrawer({ tx, onClose, pushToast }) {
  const hitRoleSummary = tx.hit_addresses.length > 1
    ? tx.hit_addresses.map((item) => `${shortenMiddle(item.address, 8, 6)} 作为 ${item.role === "from" ? "from" : item.role === "to" ? "to" : "关联命中"}`).join("；")
    : tx.hit_addresses[0]?.role === "from"
      ? "作为 from 命中"
      : tx.hit_addresses[0]?.role === "to"
        ? "作为 to 命中"
        : "关联命中";

  return (
    <div className="drawer-backdrop">
      <aside className="drawer transaction-drawer">
        <div className="drawer-header">
          <div>
            <p>交易明细详情</p>
            <h2>{shortenMiddle(tx.tx_hash, 14, 10)} · event #{tx.event_index}</h2>
            <span className="drawer-subtitle-full">{tx.tx_hash}</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="drawer-body">
          <div className="transaction-drawer-actions">
            <button onClick={() => copyToClipboard(tx.tx_hash, pushToast, "交易哈希已复制")}><Copy size={16} /> 复制交易哈希</button>
            <button onClick={() => openBrowserLink(tx.browser_url, pushToast)}><Globe2 size={16} /> 打开浏览器</button>
            <button onClick={() => copyToClipboard(JSON.stringify(tx.raw_payload, null, 2), pushToast, "原始数据已复制")}><Copy size={16} /> 复制原始数据</button>
          </div>

          <section className="transaction-drawer-section">
            <h3>基础信息</h3>
            <div className="drawer-label-grid">
              <KeyValue label="链" value={tx.chain} />
              <KeyValue label="交易哈希" value={shortenMiddle(tx.tx_hash, 12, 10)} />
              <KeyValue label="事件索引" value={tx.event_index_label} />
              <KeyValue label="区块高度" value={tx.block_number} />
              <KeyValue label="区块时间" value={tx.block_time} />
              <KeyValue label="交易状态" value={<StatusBadge value={tx.tx_status} />} />
              <KeyValue label="确认状态" value={<StatusBadge value={tx.confirmation_status} />} />
              <KeyValue label="交易类型" value={transactionTypeText[tx.tx_type] || tx.tx_type} />
            </div>
          </section>

          <section className="transaction-drawer-section">
            <h3>资产转移信息</h3>
            <div className="drawer-label-grid">
              <KeyValue label="from" value={shortenMiddle(tx.from_address, 12, 8)} />
              <KeyValue label="to" value={shortenMiddle(tx.to_address, 12, 8)} />
              <KeyValue label="方向" value={<span className={`direction-badge direction-${directionToneMap[tx.direction] || "multi"}`}>{tx.direction}</span>} />
              <KeyValue label="币种" value={tx.token_symbol} />
              <KeyValue label="合约地址" value={tx.token_contract || "--"} />
              <KeyValue label="Token 精度" value={tx.token_decimals} />
              <KeyValue label="原始金额" value={tx.raw_amount} />
              <KeyValue label="归一化金额" value={money(tx.amount)} />
              <KeyValue label="折算金额" value={money(tx.amount_usd)} />
              <KeyValue label="手续费" value={money(tx.native_fee)} />
            </div>
          </section>

          <section className="transaction-drawer-section">
            <h3>命中信息</h3>
            <div className="drawer-label-grid">
              <KeyValue label="命中项目" value={joinValues(tx.hit_project_names)} />
              <KeyValue label="命中地址" value={joinValues(tx.hit_address_list.map((item) => shortenMiddle(item, 10, 8)))} />
              <KeyValue label="命中地址方向" value={hitRoleSummary} />
              <KeyValue label="关联标签（地址/项目）" value={joinValues(tx.association_label_groups) || "--"} />
              <KeyValue label="标签口径" value="仅含命中地址、项目内标签与系统/第三方标签" />
              <KeyValue label="是否项目内流转" value={tx.direction === "项目内流转" ? "是" : "否"} />
              <KeyValue label="相关地址数量" value={`${tx.hit_address_list.length} 个`} />
            </div>
          </section>

          <section className="transaction-drawer-section">
            <h3>系统信息</h3>
            <div className="drawer-label-grid">
              <KeyValue label="tx_detail_id" value={tx.tx_detail_id} />
              <KeyValue label="raw_data_id" value={tx.raw_data_id} />
              <KeyValue label="入库时间" value={tx.created_at} />
              <KeyValue label="更新时间" value={tx.updated_at} />
              <KeyValue label="数据来源" value={tx.data_source} />
              <KeyValue label="去重键" value={tx.dedupe_key} />
            </div>
          </section>

          <section className="transaction-drawer-section">
            <details className="transaction-raw-panel">
              <summary>原始数据 raw payload</summary>
              <pre>{JSON.stringify(tx.raw_payload, null, 2)}</pre>
            </details>
          </section>
        </div>
      </aside>
    </div>
  );
}

function FlowDetailDrawer({ detail: drawerItem, onClose, onGenericAction }) {
  const renderSection = (section) => (
    <section key={section.title} className="drawer-section">
      <h3>{section.title}{drawerItem.focus === section.title ? <span>已定位</span> : null}</h3>
      {section.content ? <div className="drawer-section-content">{section.content}</div> : null}
      {section.items?.length ? section.items.map((item) => <KeyValue key={item.label} label={item.label} value={item.value} />) : null}
      {section.table ? (
        <div className="drawer-table-wrap">
          <table>
            <thead>
              <tr>{section.table.columns.map((column) => <th key={column}>{column}</th>)}</tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );

  return (
    <div className="drawer-backdrop">
      <aside className="drawer flow-detail-drawer">
        <div className="drawer-header">
          <div>
            <p>{drawerItem.subtitle}</p>
            <h2>{drawerItem.title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="drawer-body">
          {drawerItem.tags?.length ? (
            <div className="drawer-tag-strip">
              {drawerItem.tags.map((tag) => <Tag key={tag} type={tag.includes("疑似") || tag.includes("待复核") ? "warning" : "project"}>{tag}</Tag>)}
            </div>
          ) : null}
          {drawerItem.sections?.map(renderSection)}
          {drawerItem.hideActions ? null : (
            <div className="drawer-actions">
              {drawerItem.actions?.length ? drawerItem.actions.map((action) => (
                <button key={action.label} onClick={action.onClick}>{action.label === "导出边关系" ? <Download size={16} /> : null}{action.label}</button>
              )) : (
                <button onClick={() => onGenericAction("导出当前详情", `导出 ${drawerItem.title} 的详情内容。`, [detail("对象", drawerItem.title), detail("内容", drawerItem.subtitle)])}><Download size={16} /> 创建导出任务</button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function ModalControl({ item, value, onChange }) {
  const [searchKeyword, setSearchKeyword] = useState("");
  const current = item.type === "disabled"
    ? (item.value ?? value ?? "")
    : value ?? item.value ?? (item.type === "multiselect" ? [] : "");
  const options = item.options || [];

  if (item.type === "textarea") {
    return <textarea value={current} onChange={(event) => onChange(event.target.value)} rows={3} placeholder={item.placeholder || ""} />;
  }

  if (item.type === "select") {
    return (
      <select value={current} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    );
  }

  if (item.type === "radio") {
    return (
      <div className="modal-radio-group">
        {options.map((option) => (
          <label key={option} className={current === option ? "selected" : ""}>
            <input type="radio" checked={current === option} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    );
  }

  if (item.type === "multiselect") {
    const selected = Array.isArray(current) ? current : String(current || "").split(",").map((entry) => entry.trim()).filter(Boolean);
    return (
      <div className="modal-check-list">
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <label key={option} className={checked ? "selected" : ""}>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onChange(checked ? selected.filter((entry) => entry !== option) : [...selected, option])}
              />
              <span>{option}</span>
            </label>
          );
        })}
      </div>
    );
  }

  if (item.type === "creatable-multiselect") {
    const selected = Array.isArray(current) ? current : String(current || "").split(",").map((entry) => entry.trim()).filter(Boolean);
    const visibleOptions = options.filter((option) => option.toLowerCase().includes(searchKeyword.toLowerCase()) || selected.includes(option));
    const appendValue = () => {
      const nextLabel = searchKeyword.trim();
      if (!nextLabel) return;
      onChange(selected.includes(nextLabel) ? selected : [...selected, nextLabel]);
      setSearchKeyword("");
    };

    return (
      <div className="modal-creatable-group">
        <div className="modal-creatable-head">
          <input value={searchKeyword} onChange={(event) => setSearchKeyword(event.target.value)} placeholder={item.placeholder || "搜索标签"} />
          <button type="button" onClick={appendValue}>{item.createActionLabel || "新增标签"}</button>
        </div>
        <div className="modal-check-list">
          {visibleOptions.map((option) => {
            const checked = selected.includes(option);
            return (
              <label key={option} className={checked ? "selected" : ""}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(checked ? selected.filter((entry) => entry !== option) : [...selected, option])}
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (item.type === "file-upload") {
    const currentFile = current && typeof current === "object" ? current : { name: "", parsed: "" };
    const mockFile = {
      name: "demo-address-import.xlsx",
      parsed: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX\n0x8a6f2C91B0d4e701aC4810A6b9720F2C24E95D71\n0x40E29a935F13cAb0b7A2F3dB2B873fC8314429ad"
    };
    return (
      <div className="modal-upload-box">
        <div className="modal-upload-drop">
          <strong>{currentFile.name || "上传 Excel / CSV 文件"}</strong>
          <span>支持点击上传或拖拽上传，上传后自动解析地址并填入地址内容。</span>
          <div className="modal-upload-actions">
            <label className="upload-btn">
              选择文件
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  onChange({ name: file.name, parsed: mockFile.parsed });
                }}
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (item.type === "switch") {
    return (
      <button type="button" className={`modal-switch-row ${current ? "checked" : ""}`} onClick={() => onChange(!current)} aria-pressed={Boolean(current)}>
        <span className="switch"><i /></span>
        {current ? "开启" : "关闭"}
      </button>
    );
  }

  if (item.type === "checkbox") {
    return (
      <label className={`modal-check-toggle ${current ? "selected" : ""}`}>
        <input type="checkbox" checked={Boolean(current)} onChange={(event) => onChange(event.target.checked)} />
        <span>{item.checkboxLabel || item.label}</span>
      </label>
    );
  }

  if (item.type === "copytext") {
    return (
      <div className="copy-field">
        <input value={current} readOnly />
        <button type="button">复制</button>
      </div>
    );
  }

  if (item.type === "daterange") {
    const nextValue = current && typeof current === "object" ? current : { start: "", end: "" };
    return (
      <div className="modal-date-range">
        <input type="date" value={nextValue.start} onChange={(event) => onChange({ ...nextValue, start: event.target.value })} />
        <span>至</span>
        <input type="date" value={nextValue.end} onChange={(event) => onChange({ ...nextValue, end: event.target.value })} />
      </div>
    );
  }

  if (item.type === "generate") {
    return (
      <div className="copy-field">
        <input value={current} onChange={(event) => onChange(event.target.value)} placeholder={item.placeholder || ""} />
        <button type="button" onClick={() => onChange(item.generatedValue || "")}>{item.actionLabel || "生成"}</button>
      </div>
    );
  }

  if (item.type === "disabled") {
    return <input value={current} disabled readOnly />;
  }

  return <input type={item.type || "text"} value={current} min={item.min} max={item.max} onChange={(event) => onChange(event.target.value)} placeholder={item.placeholder || ""} />;
}

function ActionModal({ modal, onClose }) {
  const editableItems = [...(modal.fields || []), ...(modal.details || []).filter((item) => item.type)];
  const [values, setValues] = useState(() => Object.fromEntries(editableItems.map((item) => [item.label, item.value])));
  useEffect(() => {
    if (typeof modal.normalizeValues !== "function") return;
    const nextValues = modal.normalizeValues(values);
    if (JSON.stringify(nextValues) !== JSON.stringify(values)) {
      setValues(nextValues);
    }
  }, [modal, values]);
  const setValue = (label, value) => setValues((current) => ({ ...current, [label]: value }));
  const confirmState = typeof modal.canConfirm === "function" ? modal.canConfirm(values) : { enabled: true };
  const isConfirmEnabled = typeof confirmState === "boolean" ? confirmState : confirmState?.enabled !== false;
  const confirmReason = typeof confirmState === "object" ? confirmState.reason : "";
  const resolveField = (item) => ({
    ...item,
    value: typeof item.value === "function" ? item.value(values) : item.value,
    options: typeof item.options === "function" ? item.options(values) : item.options,
    placeholder: typeof item.placeholder === "function" ? item.placeholder(values) : item.placeholder,
    checkboxLabel: typeof item.checkboxLabel === "function" ? item.checkboxLabel(values) : item.checkboxLabel,
    hint: typeof item.hint === "function" ? item.hint(values) : item.hint
  });
  const visibleFields = (modal.fields || []).filter((item) => !item.when || item.when(values)).map(resolveField);

  const confirm = () => {
    if (!isConfirmEnabled) return;
    modal.onConfirm?.(values);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <section className={`action-modal modal-kind-${modal.kind}`} style={modal.width ? { width: `min(${modal.width}px, 100%)` } : undefined}>
        <header>
          <div>
            {!modal.hideKindTag && <span>{modal.kind === "form" ? "表单操作" : modal.kind === "detail" ? "详情" : "状态确认"}</span>}
            <h2>{modal.title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </header>
        {modal.description ? <p className="modal-desc">{modal.description}</p> : null}
        {modal.notice && <div className={`modal-notice notice-${modal.notice.tone || "warn"}`}><AlertTriangle size={16} /> <span>{modal.notice.text}</span></div>}
        {modal.summary?.length > 0 && (
          <div className="modal-summary-card">
            <strong>{modal.summaryTitle || "基础信息"}</strong>
            <div className="modal-summary-grid">
              {modal.summary.map((item) => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>
          </div>
        )}
        {visibleFields.length > 0 && (
          <div className="modal-form">
            {visibleFields.map((item) => (
              <label key={item.label}>
                <span>{item.label}</span>
                <ModalControl item={item} value={values[item.label]} onChange={(value) => setValue(item.label, value)} />
                {item.hint ? <small className="modal-field-hint">{item.hint}</small> : null}
              </label>
            ))}
          </div>
        )}
        {modal.details?.length > 0 && (
          <div className="modal-detail-list">
            {modal.details.map((item) => {
              const resolvedItem = item.type ? resolveField(item) : item;
              return (
              <div key={item.label}>
                <span>{item.label}</span>
                {item.type ? (
                  <ModalControl item={resolvedItem} value={values[item.label]} onChange={(value) => setValue(item.label, value)} />
                ) : (
                  <strong>{item.value}</strong>
                )}
              </div>
            );})}
          </div>
        )}
        {modal.table && (
          <div className="modal-table-wrap">
            <table>
              <thead>
                <tr>{modal.table.columns.map((column) => <th key={column}>{column}</th>)}</tr>
              </thead>
              <tbody>
                {modal.table.rows.map((row, index) => (
                  <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {modal.sections?.length > 0 && (
          <div className="modal-sections">
            {modal.sections.map((section, index) => (
              <section key={section.title || index} className="modal-section">
                {section.title ? <div className="modal-section-title">{section.title}</div> : null}
                {section.description ? <p className="modal-section-desc">{section.description}</p> : null}
                {section.content || null}
                {section.table ? (
                  <div className="modal-table-wrap">
                    <table>
                      <thead>
                        <tr>{section.table.columns.map((column) => <th key={column}>{column}</th>)}</tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rowIndex) => (
                          <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        )}
        <footer>
          {confirmReason && <small className="modal-hint">{confirmReason}</small>}
          <button onClick={onClose}>取消</button>
          <button className={modal.confirmTone === "danger" ? "danger" : "primary"} onClick={confirm} disabled={!isConfirmEnabled}>{modal.confirmText || "确认"}</button>
        </footer>
      </section>
    </div>
  );
}

function ToastStack({ toasts }) {
  return (
    <div className="toast-stack">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          <BadgeCheck size={16} />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

function PanelTitle({ icon: Icon, title, action }) {
  return (
    <div className="panel-title">
      <h3><Icon size={18} /> {title}</h3>
      {action && <span>{action}</span>}
    </div>
  );
}

function Toolbar({ children }) {
  return <section className="toolbar">{children}</section>;
}

function Table({ columns, rows, className = "", colgroup = null }) {
  return (
    <div className={`table-wrap ${className}`}>
      <table>
        {Array.isArray(colgroup) && colgroup.length > 0 ? (
          <colgroup>
            {colgroup.map((width, index) => <col key={index} style={width ? { width } : undefined} />)}
          </colgroup>
        ) : null}
        <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RowActions({ actions, onAction = () => {}, className = "" }) {
  return (
    <div className={`row-actions ${className}`.trim()}>
      {actions.map((action) => {
        const option = typeof action === "string" ? { label: action } : action;
        return (
          <button
            key={option.label}
            onClick={() => !option.disabled && onAction(option.label)}
            disabled={option.disabled}
            title={option.title || ""}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function ProjectAddressRowActions({ item, openAddress, onAction }) {
  const moreActions = [item.status === "monitoring" ? "停用监控" : "启用监控", "移除"];

  return (
    <div className="row-actions row-actions-compact row-actions-split">
      <button onClick={() => openAddress(item)}>查看地址</button>
      <ActionMenu
        label="更多"
        actions={moreActions}
        onAction={(action) => onAction(action.includes("停用") ? "暂停" : action.includes("启用") ? "启用" : "详情", item)}
      />
    </div>
  );
}

function MiniList({ items }) {
  return (
    <div className="mini-list">
      {items.map(([name, value, note]) => (
        <div key={`${name}-${value}`}>
          <strong>{name}</strong>
          <span>{value}</span>
          <em>{note}</em>
        </div>
      ))}
    </div>
  );
}

function Progress({ value }) {
  return <div className="progress"><span style={{ width: `${value}%` }} /><em>{value}%</em></div>;
}

function KeyValue({ label, value }) {
  return <div className="key-value"><span>{label}</span><strong>{value}</strong></div>;
}

createRoot(document.getElementById("root")).render(<App />);
