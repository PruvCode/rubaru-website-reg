// @vitest-environment node
import fs from 'node:fs';
import vm from 'node:vm';
import { expect, it } from 'vitest';

it('private confirmation inventory includes spaced ledger values at capacity without rewriting records', () => {
  const rows = Array.from({ length: 25 }, () => {
    const r = Array(22).fill('');
    r[2] = 'FIRST ';
    r[12] = 'EARLY ';
    r[16] = 'PAID_CONFIRMED ';
    return r;
  });
  const before = JSON.stringify(rows);
  const context = vm.createContext({ records: () => rows });
  vm.runInContext(fs.readFileSync('integrations/apps-script-intake/Inventory.gs', 'utf8'), context);
  const inventory = context.getInventory();
  expect(inventory.FIRST.EARLY).toEqual({ sold: 25, capacity: 25 });
  expect(inventory.FIRST.EARLY.sold >= inventory.FIRST.EARLY.capacity).toBe(true);
  expect(inventory.FIRST.REGULAR).toEqual({ sold: 0, capacity: 75 });
  expect(JSON.stringify(rows)).toBe(before);
});
