import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { iconVersion } from "@/lib/collection";

export async function checkoutHtml() {
  const root = join(process.cwd(), "node_modules", "solite-icons");
  const source = (await readFile("examples/checkout.html", "utf8")).replaceAll("\r\n", "\n");
  const style = source.split("<style>")[1]?.split("</style>")[0];
  if (!style) throw new Error("Checkout example is missing its stylesheet");
  const hash = createHash("sha256").update(style).digest("base64");
  const license = await readFile(join(root, "LICENSE"), "utf8");
  const names = new Set([...source.matchAll(/{{([a-z-]+)}}/g)].map((match) => match[1]));
  let html = source
    .replace("__STYLE_HASH__", hash)
    .replace("<!-- license -->", "<!-- Solite Icons v" + iconVersion + "\n" + license + "-->");
  for (const name of names) {
    const svg = await readFile(join(root, "svg", name + ".svg"), "utf8");
    html = html.replaceAll(
      "{{" + name + "}}",
      svg.trim().replace("<svg ", '<svg aria-hidden="true" focusable="false" '),
    );
  }
  return html;
}
