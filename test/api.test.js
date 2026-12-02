const test = require("node:test");
const assert = require("node:assert");
const os = require("os");
const path = require("path");
const fs = require("fs");
const { createApp } = require("../src/app");

let server, base, file;

test.before(async () => {
  file = path.join(os.tmpdir(), `tasks-${Date.now()}.json`);
  server = createApp(file).listen(0);
  base = `http://localhost:${server.address().port}`;
});
test.after(() => { server.close(); fs.rmSync(file, { force: true }); });

const call = (p, opts = {}) =>
  fetch(base + p, { headers: { "Content-Type": "application/json" }, ...opts });

test("creates and lists tasks", async () => {
  const res = await call("/tasks", { method: "POST", body: JSON.stringify({ title: "Write tests", priority: "high" }) });
  assert.strictEqual(res.status, 201);
  const list = await (await call("/tasks")).json();
  assert.strictEqual(list.length, 1);
  assert.strictEqual(list[0].priority, "high");
});

test("rejects invalid input", async () => {
  const res = await call("/tasks", { method: "POST", body: JSON.stringify({ title: "", priority: "urgent" }) });
  assert.strictEqual(res.status, 400);
  assert.strictEqual((await res.json()).errors.length, 2);
});

test("updates, filters and deletes", async () => {
  const res = await call("/tasks/1", { method: "PATCH", body: JSON.stringify({ done: true }) });
  assert.strictEqual((await res.json()).done, true);
  assert.strictEqual((await (await call("/tasks?done=true")).json()).length, 1);
  assert.strictEqual((await call("/tasks/1", { method: "DELETE" })).status, 204);
  assert.strictEqual((await call("/tasks/1")).status, 404);
});

test("handles malformed JSON", async () => {
  const res = await call("/tasks", { method: "POST", body: "{bad" });
  assert.strictEqual(res.status, 400);
});
