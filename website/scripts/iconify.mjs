import { mkdir, readFile, copyFile, writeFile } from "node:fs/promises";

// Carry the presentation attributes from the published SVG root onto the Iconify group.
// Never infer paths or rebuild drawings from a different version of the library.
const header =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ';
function iconBody(svg, name) {
  if (!svg.startsWith(header) || !svg.endsWith("</svg>")) {
    throw new Error("Unsupported SVG header for " + name);
  }
  return "<g " + svg.slice(header.length, -6) + "</g>";
}

export async function writeIconifySets(root, output) {
  const manifest = JSON.parse(await readFile(new URL("manifest.json", root), "utf8"));
  const packs = JSON.parse(
    await readFile(new URL("../lib/pack-catalog.json", import.meta.url), "utf8"),
  );
  await mkdir(output, { recursive: true });
  await copyFile(new URL("LICENSE", root), new URL("license.txt", output));
  const icons = new Map();
  for (const { name } of manifest.icons) {
    const svg = await readFile(new URL("svg/" + name + ".svg", root), "utf8");
    icons.set(name, { body: iconBody(svg.trim(), name) });
  }
  async function writeSet(filename, title, names, samples) {
    const selected = new Set(names);
    const categories = {};
    for (const [category, group] of Object.entries(manifest.categories)) {
      const items = group.filter((name) => selected.has(name));
      if (items.length) categories[category] = items;
    }
    const data = {
      prefix: "solite",
      info: {
        name: title,
        version: manifest.version,
        total: names.length,
        author: { name: "Nikola-Limpet", url: "https://github.com/Nikola-Limpet/solite-icons" },
        license: {
          title: "MIT",
          spdx: "MIT",
          url: "https://github.com/Nikola-Limpet/solite-icons/blob/main/LICENSE",
        },
        samples: samples.filter((name) => selected.has(name)),
        height: 24,
        palette: false,
      },
      width: 24,
      height: 24,
      icons: Object.fromEntries(
        names.map((name) => {
          const icon = icons.get(name);
          if (!icon) throw new Error("Missing Solite SVG for " + name);
          return [name, icon];
        }),
      ),
      categories,
    };
    await writeFile(new URL(filename, output), JSON.stringify(data) + "\n");
  }
  await writeSet(
    "solite.json",
    "Solite Icons",
    [...icons.keys()],
    ["cash-register", "riel", "coffee"],
  );
  for (const pack of packs) {
    await writeSet(
      "solite-" + pack.slug + ".json",
      "Solite Icons · " + pack.title,
      pack.icons,
      pack.example.map(([name]) => name),
    );
  }
}
