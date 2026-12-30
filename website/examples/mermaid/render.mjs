import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import mermaid from "mermaid";
import { icons } from "@mermaid-js/plugin-icons";

const solite = JSON.parse(await readFile("solite.json", "utf8"));
await mermaid.registerPlugins([icons]);
mermaid.registerIconPacks([{ name: solite.prefix, icons: solite }]);
await mkdir("svg", { recursive: true });

for (const file of await readdir("flows")) {
  if (!file.endsWith(".mmd")) continue;
  const source = await readFile("flows/" + file, "utf8");
  const name = file.slice(0, -4);
  const result = await mermaid.render("solite-" + name, source);
  if (result.warnings.length) {
    console.warn(file, result.warnings);
    process.exitCode = 1;
    continue;
  }
  const output = "svg/" + name + ".svg";
  await writeFile(output, result.svg);
  console.log(output);
}
