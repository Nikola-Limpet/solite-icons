import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, copyFile, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

test("docs asset sync removes icons absent from the installed release and preserves brand files", async () => {
  const directory = await mkdtemp(join(tmpdir(), "solite-docs-assets-"));
  try {
    const scripts = join(directory, "scripts");
    const packageRoot = join(directory, "node_modules/solite-icons");
    const publicDir = join(directory, "public");
    await Promise.all([
      mkdir(scripts, { recursive: true }),
      mkdir(join(directory, "lib")),
      mkdir(join(packageRoot, "svg"), { recursive: true }),
      mkdir(join(publicDir, "brand"), { recursive: true }),
    ]);
    for (const file of ["sync-assets.mjs", "iconify.mjs", "diagrams.mjs"]) {
      await copyFile(new URL("../website/scripts/" + file, import.meta.url), join(scripts, file));
    }
    for (const file of ["icon-labels.mjs", "icon-format.mjs"]) {
      await copyFile(
        new URL("../website/lib/" + file, import.meta.url),
        join(directory, "lib", file),
      );
    }
    await writeFile(join(directory, "lib/pack-catalog.json"), "[]");
    await writeFile(join(directory, "lib/diagram-flows.json"), "[]");
    await writeFile(join(packageRoot, "LICENSE"), "sample license");
    const manifest = (names) =>
      JSON.stringify({
        count: names.length,
        version: "0.1.0",
        icons: names.map((name) => ({ name })),
        categories: { General: names },
      });
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M0 0h24"/></svg>';
    await writeFile(
      join(packageRoot, "package.json"),
      JSON.stringify({ name: "solite-icons", exports: { "./package.json": "./package.json" } }),
    );
    await writeFile(join(packageRoot, "svg/home.svg"), svg);
    await writeFile(join(packageRoot, "svg/ear.svg"), svg);
    await writeFile(join(packageRoot, "sprite.svg"), "candidate sprite");
    await writeFile(join(packageRoot, "manifest.json"), manifest(["home", "ear"]));
    await writeFile(join(publicDir, "brand/logo.svg"), "keep brand");
    const sync = () =>
      execFileSync(process.execPath, [join(scripts, "sync-assets.mjs")], { cwd: directory });
    const iconSet = async () =>
      JSON.parse(await readFile(join(publicDir, "iconify/solite.json"), "utf8"));
    const library = () => readFile(join(publicDir, "diagrams/solite-icons.xml"), "utf8");
    sync();
    assert.match(await library(), /"title":"Ear"/);
    assert.deepEqual(Object.keys((await iconSet()).icons), ["home", "ear"]);
    assert.deepEqual((await readdir(join(publicDir, "svg"))).sort(), ["ear.svg", "home.svg"]);
    await rm(join(packageRoot, "svg/ear.svg"));
    await writeFile(join(packageRoot, "sprite.svg"), "published sprite");
    await writeFile(join(packageRoot, "manifest.json"), manifest(["home"]));
    sync();
    assert.deepEqual(Object.keys((await iconSet()).icons), ["home"]);
    assert.doesNotMatch(await library(), /"title":"Ear"/);
    assert.match(await library(), /"title":"Home"/);
    assert.deepEqual(await readdir(join(publicDir, "svg")), ["home.svg"]);
    assert.equal(await readFile(join(publicDir, "brand/logo.svg"), "utf8"), "keep brand");
    assert.equal(await readFile(join(publicDir, "sprite.svg"), "utf8"), "published sprite");
    assert.equal(JSON.parse(await readFile(join(publicDir, "manifest.json"), "utf8")).count, 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
