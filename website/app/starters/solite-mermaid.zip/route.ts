import { readFile } from "node:fs/promises";
import { zipSync } from "fflate";
import flows from "@/lib/diagram-flows.json";

export const dynamic = "force-static";

export async function GET() {
  const files: Record<string, Uint8Array> = {
    LICENSE: await readFile("public/iconify/license.txt"),
    "solite.json": await readFile("public/iconify/solite.json"),
  };
  for (const name of ["README.md", "render.mjs", "package.json"]) {
    files[name] = await readFile("examples/mermaid/" + name);
  }
  for (const { id } of flows) {
    files["flows/" + id + ".mmd"] = await readFile("public/diagrams/" + id + ".mmd");
  }
  const bytes = zipSync(files, { mtime: new Date(2000, 0, 1) });
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "application/zip" } });
}
