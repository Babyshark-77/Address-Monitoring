import { readFileSync } from "node:fs";

const source = [
  readFileSync(new URL("../src/main.jsx", import.meta.url), "utf8"),
  readFileSync(new URL("../src/styles.css", import.meta.url), "utf8")
].join("\n");

const requiredMarkers = [
  "function ActionModal(",
  "function ToastStack(",
  "function SystemPage(",
  "function AccountTable(",
  "function RoleTable(",
  "function MenuPermissionPage(",
  "function ProjectMembersTable(",
  "function ModalControl(",
  "showAction(",
  "onAction={",
  "handleProjectAction",
  "handleAddressAction",
  "modal-kind-confirm",
  "modal-kind-form",
  "modal-kind-detail",
  "账号管理",
  "角色管理",
  "菜单权限",
  "数据任务与日志",
  "项目成员"
];

const missing = requiredMarkers.filter((marker) => !source.includes(marker));

if (missing.length) {
  console.error(`Missing interactive demo markers: ${missing.join(", ")}`);
  process.exit(1);
}

console.log("Interactive demo action markers are present.");
