import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
test("the shadcn installer contains the reviewed source and published Solite dependency", async () => {
  const index = JSON.parse(await read("registry.json"));
  assert.deepEqual(JSON.parse(await read("website/public/r/registry.json")), index);
  assert.deepEqual(
    index.items.map((item) => item.name),
    ["solite-payments"],
  );
  const source = index.items[0];
  const item = JSON.parse(await read("website/public/r/solite-payments.json"));
  const pkg = JSON.parse(await read("website/examples/payment-starter/package.json"));
  assert.deepEqual(item.dependencies, ["solite-icons@" + pkg.dependencies["solite-icons"]]);
  assert.deepEqual(item.registryDependencies, source.registryDependencies);
  assert.equal(item.files.length, 1);
  assert.equal(item.files[0].path, source.files[0].path);
  assert.equal(
    item.files[0].content.replaceAll("\r\n", "\n"),
    (await read(source.files[0].path)).replaceAll("\r\n", "\n"),
  );
});
