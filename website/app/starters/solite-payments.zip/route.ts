import { readFile } from "node:fs/promises";
import { strToU8, zipSync } from "fflate";
import item from "@/public/r/solite-payments.json";

export const dynamic = "force-static";

// Ship only the authored files. Never include build output, local settings or dependencies.
const sourceFiles = [
  "README.md",
  "LICENSE-shadcn.md",
  "components.json",
  "index.html",
  "package.json",
  "tsconfig.json",
  "vite.config.ts",
  "src/index.css",
  "src/main.tsx",
  "src/lib/utils.ts",
  "src/components/ui/badge.tsx",
  "src/components/ui/field.tsx",
  "src/components/ui/label.tsx",
  "src/components/ui/radio-group.tsx",
  "src/components/ui/separator.tsx",
];

export async function GET() {
  const files: Record<string, Uint8Array> = {
    LICENSE: await readFile("node_modules/solite-icons/LICENSE"),
    "src/components/solite-payments.tsx": strToU8(item.files[0].content),
  };
  for (const name of sourceFiles) {
    files[name] = await readFile("examples/payment-starter/" + name);
  }
  const bytes = zipSync(files, { mtime: new Date(2000, 0, 1) });
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "application/zip" } });
}
