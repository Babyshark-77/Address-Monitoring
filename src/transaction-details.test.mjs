import test from "node:test";
import assert from "node:assert/strict";

import {
  transactionDetailRecords,
  applyTransactionFilters
} from "./transaction-details.mjs";

test("preserves multiple transfer events under the same tx hash", () => {
  const rows = transactionDetailRecords.filter((item) => item.tx_hash === "0x4ad3f0ef51c7d7b8d7c1aa6d7d7c90dbe91e8a42f630ab2d5f26c2a771ef91e8");

  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map((item) => item.event_index), [0, 1, 2]);
});

test("derives direction from hit-address semantics instead of only from/to strings", () => {
  const incoming = transactionDetailRecords.find((item) => item.tx_detail_id === "TXD-240629-001");
  const outgoing = transactionDetailRecords.find((item) => item.tx_detail_id === "TXD-240629-004");
  const internal = transactionDetailRecords.find((item) => item.tx_detail_id === "TXD-240629-005");
  const multiHit = transactionDetailRecords.find((item) => item.tx_detail_id === "TXD-240629-007");

  assert.equal(incoming.direction, "转入");
  assert.equal(outgoing.direction, "转出");
  assert.equal(internal.direction, "项目内流转");
  assert.equal(multiHit.direction, "多地址命中");
});

test("keeps every hit address aligned to from/to addresses for operator-facing transaction rows", () => {
  for (const row of transactionDetailRecords) {
    assert.ok(
      row.hit_addresses.length >= 1,
      `${row.tx_detail_id} should keep at least one hit address`
    );

    for (const hitAddress of row.hit_addresses) {
      assert.ok(
        [row.from_address, row.to_address].includes(hitAddress.address),
        `${row.tx_detail_id} hit address ${hitAddress.address} must match from/to`
      );
    }
  }
});

test("preserves multi-hit direction while marking both from and to as hit addresses", () => {
  const multiHit = transactionDetailRecords.find((item) => item.tx_detail_id === "TXD-240629-007");

  assert.equal(multiHit.direction, "多地址命中");
  assert.deepEqual(
    multiHit.hit_address_list,
    [multiHit.from_address, multiHit.to_address]
  );
  assert.deepEqual(
    multiHit.hit_addresses.map((item) => item.role),
    ["from", "to"]
  );
});

test("filters by tx hash without collapsing sibling events", () => {
  const rows = applyTransactionFilters(transactionDetailRecords, {
    txHash: "0x4ad3f0ef51c7d7b8d7c1aa6d7d7c90dbe91e8a42f630ab2d5f26c2a771ef91e8"
  });

  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map((item) => item.event_index), [0, 1, 2]);
});

test("supports basic project/chain/token/search filtering", () => {
  const rows = applyTransactionFilters(transactionDetailRecords, {
    project: "东南亚跑分团伙监控",
    chain: "TRON",
    token: "USDT",
    search: "TQ9m7pK6x7VqJ3c4uQ8fH2nR5kL1pA9sX"
  });

  assert.ok(rows.length >= 1);
  assert.ok(rows.every((item) => item.chain === "TRON"));
  assert.ok(rows.every((item) => item.token_symbol === "USDT"));
  assert.ok(rows.every((item) => item.hit_project_names.includes("东南亚跑分团伙监控")));
});
