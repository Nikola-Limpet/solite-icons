import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import { humanName } from "../lib/icon-labels.mjs";
import { packArchive } from "../lib/pack-files.mjs";

const file = (path) => readFile("out/" + path);
const text = async (path) => strFromU8(await file(path));

export async function checkBuilder(collection, license, builderUrl) {
  const { icons, info } = collection;
  const names = Object.keys(icons);
  const archive = (list) => unzipSync(packArchive(list, icons, license, info.version, builderUrl));
  const full = archive(names);
  assert.deepEqual(JSON.parse(strFromU8(full["solite.json"])).icons, icons);
  assert.equal(strFromU8(full.LICENSE), license);
  const css = strFromU8(full["solite.css"]);
  assert.ok(css.includes(license.trim()));
  for (const name of names) {
    const path = "svg/" + name + ".svg";
    const drawing = await text(path);
    assert.equal(strFromU8(full[path]), drawing, path);
    assert.ok(css.includes("data:image/svg+xml," + encodeURIComponent(drawing.trim())), name);
  }
  const small = archive(["cash-register", "constructor", "../other", "riel", "riel", ""]);
  assert.deepEqual(Object.keys(JSON.parse(strFromU8(small["solite.json"])).icons), [
    "cash-register",
    "riel",
  ]);
  assert.equal(Object.keys(small).length, 7);
  const preview = strFromU8(small["index.html"]);
  assert.ok(preview.includes(builderUrl + "#icons=cash-register,riel"));
  assert.doesNotMatch(preview, /<script|<iframe|<img|<link[^>]+https?:/i);
  assert.throws(() => archive(["__proto__", "foo/../../bar"]), /Choose at least one/);
}

async function checkLibrary(filename, names, license) {
  const xml = await text("diagrams/" + filename);
  assert.ok(xml.startsWith("<mxlibrary ") && xml.includes(license));
  const data = xml.slice(xml.indexOf("-->") + 3, xml.lastIndexOf("</mxlibrary>"));
  const shapes = JSON.parse(
    data.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&"),
  );
  const titles = new Map(names.map((name) => [humanName(name), name]));
  assert.equal(shapes.length, names.length);
  for (const entry of shapes) {
    const name = titles.get(entry.title);
    assert.ok(name, "Unexpected or duplicate shape " + entry.title);
    titles.delete(entry.title);
    assert.ok(entry.xml.includes("editableCssRules=.*;"));
    const image = entry.xml.match(/image=data:image\/svg\+xml,([a-zA-Z0-9+/=]+);/)?.[1];
    assert.ok(image, name);
    const svg = Buffer.from(image, "base64").toString("utf8");
    const source = await text("svg/" + name + ".svg");
    const inner = source.slice(source.indexOf(">") + 1, source.lastIndexOf("</svg>"));
    assert.ok(svg.includes('<g class="outline">' + inner + "</g>"), name);
  }
  assert.equal(titles.size, 0);
}

export async function checkDiagrams(collection, license, guide, absolute) {
  const packs = JSON.parse(await readFile("lib/pack-catalog.json", "utf8"));
  const flows = JSON.parse(await readFile("lib/diagram-flows.json", "utf8"));
  await checkLibrary("solite-icons.xml", Object.keys(collection.icons), license);
  for (const pack of packs) await checkLibrary("solite-" + pack.slug + ".xml", pack.icons, license);
  assert.ok(guide.includes("clibs=U" + encodeURIComponent(absolute("/diagrams/solite-icons.xml"))));
  assert.ok(
    guide.includes("#U" + encodeURIComponent(absolute("/diagrams/" + flows[0].id + ".drawio"))),
  );
  const starter = unzipSync(await file("starters/solite-mermaid.zip"));
  assert.equal(strFromU8(starter.LICENSE), license);
  assert.deepEqual(JSON.parse(strFromU8(starter["solite.json"])), collection);
  assert.ok(starter["package.json"] && starter["README.md"] && starter["render.mjs"]);
  for (const flow of flows) {
    const mermaid = await text("diagrams/" + flow.id + ".mmd");
    assert.equal(mermaid, strFromU8(starter["flows/" + flow.id + ".mmd"]));
    const graph = await text("diagrams/" + flow.id + ".drawio");
    assert.equal(graph.match(/<mxCell edge=/g)?.length, 3);
    assert.equal(graph.match(/<mxCell vertex=/g)?.length, 4);
    for (const { icon, label, branch } of flow.steps) {
      assert.ok(collection.icons[icon] && mermaid.includes('icon: "solite:' + icon + '"'));
      assert.ok(graph.includes(label) && mermaid.includes(label));
      if (branch) assert.ok(graph.includes(branch) && mermaid.includes("|" + branch + "|"));
    }
  }
}
