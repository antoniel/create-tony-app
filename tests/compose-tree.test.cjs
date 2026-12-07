const assert = require("node:assert/strict");
const { test } = require("node:test");
const { missingRequirements, renderComposeTree, toggleFeature } = require("../dist/command/compose-tree");

test("selecting auth selects the folders it requires", () => {
  assert.deepEqual([...toggleFeature(["web"], "auth")].sort(), ["api", "auth", "database", "web"]);
});

test("removing a required folder removes auth", () => {
  const all = ["web", "api", "database", "auth"];
  assert.deepEqual([...toggleFeature(all, "database")], ["web", "api"]);
  assert.deepEqual([...toggleFeature(all, "api")], ["web", "database"]);
  assert.deepEqual([...toggleFeature(all, "auth")], ["web", "api", "database"]);
});

test("missing requirements name the folder and what it requires", () => {
  assert.deepEqual(missingRequirements(["api", "auth"]), [{ feature: "auth", required: "database" }]);
  assert.deepEqual(missingRequirements(["api", "database", "auth"]), []);
});

test("the tree lists auth under packages", () => {
  const output = renderComposeTree({ projectName: "my-app", selected: ["api"], focusedFeature: "auth" });
  assert.match(output, /auth\//);
  assert.match(output, /packages\/auth/);
  assert.match(output, /1 of 5 folders selected/);
});

test("storage is a folder under packages that requires no other folder", () => {
  assert.deepEqual([...toggleFeature(["web"], "storage")].sort(), ["storage", "web"]);
  assert.deepEqual(missingRequirements(["storage"]), []);
  assert.deepEqual([...toggleFeature(["api", "storage"], "api")], ["storage"]);
  const output = renderComposeTree({ projectName: "my-app", selected: ["storage"], focusedFeature: "storage" });
  assert.match(output, /storage\//);
  assert.match(output, /packages\/storage/);
});
