import assert from "node:assert/strict";
import { agents, groups, edges, validateRoutes, pathFor } from "../src/data.js";
assert.equal(agents.length, 14);
assert.equal(groups.length, 5);
assert.equal(new Set(agents.map((a) => a.id)).size, 14);
assert(validateRoutes());
assert.deepEqual(pathFor(3), [3, 2, 12, 0]);
assert.deepEqual(pathFor(1), [1, 4, 12, 0]);
assert.deepEqual(pathFor(14), [14, 13, 12, 0]);
assert.deepEqual(pathFor(11), [11, 12, 0]);
assert.equal(edges.filter((e) => e.to === 0).length, 1);
assert(agents.every((a) => a.status === "NOT CREATED"));
for (const a of agents) {
  const p = pathFor(a.id);
  assert(p.length <= 4);
  assert.equal(p.at(-2), 12);
  assert.equal(p.at(-1), 0);
}
console.log(
  "PASS: 14 agents; 5 heads; all 14 routes acyclic; only Janus reaches Eray; Momus dedicated review; NOT CREATED throughout.",
);
