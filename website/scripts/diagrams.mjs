import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { humanName } from "../lib/icon-labels.mjs";

const text = (dir, name) => readFile(new URL(name, dir), "utf8");
const escapeXml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const attribute = (value) => escapeXml(value).replaceAll('"', "&quot;");

// draw.io edits embedded SVG colors through named CSS rules. Keep the original
// viewBox and every drawing intact. Its image style uses base64 without ";base64".
function imageStyle(svg, stroke) {
  const start = svg.indexOf(">") + 1;
  if (!start || !svg.endsWith("</svg>") || !svg.startsWith("<svg ")) {
    throw new Error("Unsupported Solite SVG");
  }
  const drawing =
    svg.slice(0, start) +
    '<style type="text/css">.outline{stroke:' +
    stroke +
    ";}</style>" +
    '<g class="outline">' +
    svg.slice(start, -6) +
    "</g></svg>";
  return (
    "shape=image;editableCssRules=.*;verticalLabelPosition=bottom;verticalAlign=top;" +
    "aspect=fixed;imageAspect=0;imageBackground=none;image=data:image/svg+xml," +
    Buffer.from(drawing).toString("base64") +
    ";"
  );
}

function graph(cells) {
  return (
    '<mxGraphModel page="1" pageWidth="760" pageHeight="420">' +
    '<root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
    cells.join("") +
    "</root></mxGraphModel>"
  );
}

function vertex(svg, id, x, y, label = "") {
  const style = imageStyle(svg, label ? "#2563eb" : "#000000");
  return (
    '<mxCell vertex="1" parent="1" id="' +
    id +
    '" value="' +
    attribute(label) +
    '" style="' +
    style +
    'fontSize=16;spacingTop=10;">' +
    '<mxGeometry x="' +
    x +
    '" y="' +
    y +
    '" width="48" height="48" as="geometry"/>' +
    "</mxCell>"
  );
}

function edge(target, source, label = "") {
  const style =
    "edgeStyle=orthogonalEdgeStyle;rounded=1;endArrow=block;endFill=1;" +
    "exitX=1;exitY=0.5;entryX=0;entryY=0.5;sourcePerimeterSpacing=14;" +
    "targetPerimeterSpacing=14;strokeWidth=2;fontSize=14;labelBackgroundColor=default;";
  return (
    '<mxCell edge="1" id="edge-' +
    target +
    '" parent="1" source="' +
    source +
    '" target="' +
    target +
    '" value="' +
    attribute(label) +
    '" style="' +
    style +
    '">' +
    '<mxGeometry relative="1" as="geometry"/></mxCell>'
  );
}

function diagram(flow, drawings, notice) {
  const positions = [
    [72, 170],
    [314, 170],
    [610, 66],
    [610, 274],
  ];
  const cells = flow.steps.map(({ icon, label }, i) =>
    vertex(drawings.get(icon), i + 2, ...positions[i], label),
  );
  cells.push(edge(3, 2), edge(4, 3, flow.steps[2].branch), edge(5, 3, flow.steps[3].branch));
  return (
    "<mxfile>" +
    notice +
    '<diagram name="' +
    attribute(flow.title) +
    '" id="' +
    flow.id +
    '">' +
    graph(cells) +
    "</diagram></mxfile>\n"
  );
}

function mermaidSource({ steps, title }) {
  const nodes = steps.map(
    ({ icon, label }, i) => "  N" + i + '@{ icon: "solite:' + icon + '", label: "' + label + '" }',
  );
  return (
    [
      "flowchart LR",
      "  accTitle: " + title,
      ...nodes,
      "  N0 --> N1",
      "  N1 -->|" + steps[2].branch + "| N2",
      "  N1 -->|" + steps[3].branch + "| N3",
    ].join("\n") + "\n"
  );
}

export async function writeDiagrams(root, publicDir) {
  const out = new URL("diagrams/", publicDir);
  const config = new URL("../lib/", import.meta.url);
  const packs = JSON.parse(await text(config, "pack-catalog.json"));
  const flows = JSON.parse(await text(config, "diagram-flows.json"));
  const manifest = JSON.parse(await text(root, "manifest.json"));
  const license = await text(root, "LICENSE");
  const notice = "<!-- Solite Icons v" + manifest.version + "\n" + license + "\n-->";
  const drawings = new Map();
  const shapes = new Map();
  const tags = new Map();
  for (const [category, names] of Object.entries(manifest.categories)) {
    for (const name of names) tags.set(name, [category]);
  }
  for (const pack of packs) {
    for (const name of pack.icons) tags.get(name).push(pack.title, ...pack.keywords);
  }
  for (const { name, aliases = [] } of manifest.icons) {
    const svg = (await text(root, "svg/" + name + ".svg")).trim();
    drawings.set(name, svg);
    shapes.set(name, {
      xml: graph([vertex(svg, 2, 0, 0)]),
      title: humanName(name),
      tags: [name, ...tags.get(name), ...aliases, name === "riel" ? "KHR" : ""]
        .join(" ")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim(),
      w: 48,
      h: 48,
      aspect: "fixed",
    });
  }
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const save = (file, content) => writeFile(new URL(file, out), content);
  async function library(file, title, names) {
    const entries = names.map((name) => {
      if (!shapes.has(name)) throw new Error("Unknown draw.io shape " + name);
      return JSON.stringify(shapes.get(name));
    });
    await save(
      file,
      '<mxlibrary title="' +
        attribute(title) +
        '" tags="solite">' +
        notice +
        "\n[" +
        escapeXml(entries.join(",\n")) +
        "]\n</mxlibrary>\n",
    );
  }
  const featured = new Set(packs.flatMap((pack) => pack.icons));
  await library("solite-icons.xml", "Solite Icons", [...new Set([...featured, ...shapes.keys()])]);
  for (const pack of packs) {
    await library("solite-" + pack.slug + ".xml", "Solite · " + pack.title, pack.icons);
  }

  for (const flow of flows) {
    await save(flow.id + ".mmd", mermaidSource(flow));
    await save(flow.id + ".drawio", diagram(flow, drawings, notice));
  }
}
