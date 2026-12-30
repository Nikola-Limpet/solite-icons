import { checkBuilder, checkDiagrams } from "./check-downloads.mjs";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";

const base = process.env.DOCS_BASE_PATH || "";
const origin = process.env.DOCS_SITE_URL || "https://solite-icons.nikola33.dev";
const absolute = (path) => new URL(base + path, origin).href;
const text = (name) => readFile("out/" + name, "utf8");
const manifest = JSON.parse(await text("manifest.json"));
const sitemap = await text("sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.equal(new Set(urls).size, urls.length, "Duplicate sitemap URLs");
assert.ok((await text("robots.txt")).includes("Sitemap: " + absolute("/sitemap.xml")));

async function checkPage(path, card) {
  assert.ok(urls.includes(absolute(path)), "Missing sitemap entry for " + path);
  const html = await text(path.slice(1) + "index.html");
  assert.ok(
    html.includes('rel="canonical" href="' + absolute(path) + '"'),
    "Wrong canonical for " + path,
  );
  const image = "/cards/" + card + ".png";
  assert.ok(
    html.includes('property="og:image" content="' + absolute(image) + '"'),
    "Wrong preview for " + path,
  );
  const png = await readFile("out" + image);
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  return html;
}

const setup = await text("iconify/index.html");
assert.ok(urls.includes(absolute("/iconify/")));
assert.ok(setup.includes('href="' + base + '/iconify/solite.json"'));
const collection = JSON.parse(await text("iconify/solite.json"));
assert.equal(collection.prefix, "solite");
assert.equal(collection.info.version, manifest.version);
assert.equal(collection.info.license.spdx, "MIT");
assert.equal(collection.width, 24);
assert.equal(collection.height, 24);
assert.deepEqual(collection.categories, manifest.categories);
assert.deepEqual(
  Object.keys(collection.icons),
  manifest.icons.map(({ name }) => name),
);

const directory = await text("icons/index.html");
for (const { name, component } of manifest.icons) {
  const path = "/icons/" + name + "/";
  assert.ok(directory.includes('href="' + base + path + '"'), "Missing link for " + name);
  const html = await checkPage(path, "icon-" + name);
  assert.ok(html.includes('href="' + base + '/iconify/"'));
  assert.ok(html.includes('href="' + base + "/builder/#icons=" + name + '"'));
  const svg = (await text("svg/" + name + ".svg")).trim();
  const group = collection.icons[name].body;
  const start =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ';
  assert.equal(group.replace(/^<g /, start).replace(/<\/g>$/, "</svg>"), svg, name);
  assert.ok(html.includes("import { " + component + " }"), "Wrong React example for " + name);
  assert.ok(
    html.includes('href="' + base + "/svg/" + name + '.svg"'),
    "Wrong download for " + name,
  );
}

const license = await readFile("node_modules/solite-icons/LICENSE", "utf8");
assert.equal(await text("iconify/license.txt"), license);
const builder = await checkPage("/builder/", "builder");
assert.ok(builder.includes("Download ZIP"));
await checkBuilder(collection, license, absolute("/builder/"));
const diagrams = await checkPage("/diagrams/", "diagrams");
assert.ok(diagrams.includes('href="' + base + '/starters/solite-mermaid.zip"'));
await checkDiagrams(collection, license, diagrams, absolute);
const checkout = await text("checkout/index.html");
assert.ok(urls.includes(absolute("/checkout/")));
const encoded = checkout.match(/href="data:text\/html;base64,([A-Za-z0-9+/=]+)"/)?.[1];
assert.ok(encoded, "Missing offline checkout download");
assert.match(checkout, /<iframe[^>]*srcDoc=/i);
const receipt = Buffer.from(encoded, "base64").toString("utf8");
const style = receipt.split("<style>")[1]?.split("</style>")[0];
assert.ok(style);
const hash = createHash("sha256").update(style).digest("base64");
assert.ok(receipt.includes("style-src 'sha256-" + hash + "'"));
assert.ok(receipt.includes(license));
assert.doesNotMatch(receipt, /unsafe-inline/);
assert.ok(receipt.includes("Solite Icons v" + manifest.version));
assert.doesNotMatch(
  receipt,
  /{{|<script|<link |<img |\ssrc=/i,
  "The receipt must work as one offline file",
);
for (const icon of [
  "receipt",
  "coffee",
  "bread",
  "riel",
  "payment-pending",
  "payment-check",
  "payment-failed",
]) {
  const original = await text("svg/" + icon + ".svg");
  const drawing = original.slice(original.indexOf(">") + 1).trim();
  assert.ok(receipt.includes(drawing), "Incorrect drawing for " + icon);
}

const paymentGuide = await text("payment-methods/index.html");
assert.ok(urls.includes(absolute("/payment-methods/")));
assert.ok(paymentGuide.includes("npx shadcn@latest add " + absolute("/r/solite-payments.json")));
assert.ok(paymentGuide.includes('href="' + base + '/starters/solite-payments.zip"'));
const item = JSON.parse(await text("r/solite-payments.json"));
const starter = unzipSync(await readFile("out/starters/solite-payments.zip"));
const starterPkg = JSON.parse(strFromU8(starter["package.json"]));
assert.equal(strFromU8(starter.LICENSE), license);
assert.match(strFromU8(starter["LICENSE-shadcn.md"]), /Copyright .* shadcn/);
assert.equal(strFromU8(starter["src/components/solite-payments.tsx"]), item.files[0].content);
assert.deepEqual(item.dependencies, ["solite-icons@" + starterPkg.dependencies["solite-icons"]]);
for (const primitive of item.registryDependencies) {
  assert.ok(starter["src/components/ui/" + primitive + ".tsx"]);
}
for (const name of [
  "src/main.tsx",
  "src/index.css",
  "index.html",
  "vite.config.ts",
  "tsconfig.json",
]) {
  assert.ok(starter[name], "Missing file in payment starter: " + name);
}

const archives = await readdir("out/downloads");
const index = await text("packs/index.html");
const packLinks = new Set(
  [...index.matchAll(/href="[^"]*\/packs\/([a-z-]+)\/"/g)].map((m) => m[1]),
);
assert.ok(archives.length > 0);
assert.equal(archives.length, packLinks.size, "An archive or pack is missing");
for (const archive of archives) {
  const slug = archive.match(/^solite-([a-z-]+)\.zip$/)?.[1];
  assert.ok(packLinks.has(slug), archive);
  const path = "/packs/" + slug + "/";
  const html = await checkPage(path, "pack-" + slug);
  assert.ok(html.includes('href="' + base + "/downloads/" + archive + '"'));
  const files = unzipSync(await readFile("out/downloads/" + archive));
  assert.equal(strFromU8(files.LICENSE), license);
  assert.ok(strFromU8(files["README.txt"]).includes(absolute(path)));
  const svgs = Object.keys(files).filter((key) => key.endsWith(".svg"));
  const linkedNames = [...html.matchAll(/href="[^"]*\/icons\/([a-z0-9-]+)\/"/g)].map((m) => m[1]);
  const jsonFile = "iconify/solite-" + slug + ".json";
  const subset = JSON.parse(await text(jsonFile));
  assert.ok(html.includes('href="' + base + "/" + jsonFile + '"'));
  assert.deepEqual(Object.keys(subset.icons), linkedNames);
  for (const name of linkedNames) assert.deepEqual(subset.icons[name], collection.icons[name]);
  assert.ok(svgs.length > 0);
  assert.equal(svgs.length, linkedNames.length, archive);
  assert.deepEqual(
    new Set(svgs),
    new Set(linkedNames.map((name) => "svg/" + name + ".svg")),
    archive,
  );
  for (const svg of svgs)
    assert.deepEqual(Buffer.from(files[svg]), await readFile("node_modules/solite-icons/" + svg));
  const example = strFromU8(files["Example.tsx"]);
  const imports = example.match(/import \{ (.+) \} from "solite-icons"/)?.[1].split(", ");
  assert.ok(imports?.length);
  for (const entry of imports) {
    const icon = manifest.icons.find((icon) => icon.component === entry);
    assert.ok(icon && svgs.includes(icon.file), entry + " missing from " + archive);
  }
}
console.log(
  "Verified",
  manifest.count,
  "icon pages,",
  archives.length,
  "packs and their sharing images in",
  urls.length,
  "sitemap entries.",
);
