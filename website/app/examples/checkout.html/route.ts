import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { iconVersion } from "@/lib/collection";

export const dynamic = "force-static";

export async function GET() {
  const root = join(process.cwd(), "node_modules", "solite-icons");
  const source = await readFile("examples/checkout.html", "utf8");
  const license = await readFile(join(root, "LICENSE"), "utf8");
  const names = new Set([...source.matchAll(/{{([a-z-]+)}}/g)].map((match) => match[1]));
  let html = source.replace(
    "<!-- license -->",
    "<!-- Solite Icons v" + iconVersion + "\n" + license + "-->",
  );
  for (const name of names) {
    const svg = await readFile(join(root, "svg", name + ".svg"), "utf8");
    html = html.replaceAll(
      "{{" + name + "}}",
      svg.trim().replace("<svg ", '<svg aria-hidden="true" focusable="false" '),
    );
  }
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
