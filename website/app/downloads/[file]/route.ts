import { readFile } from "node:fs/promises";
import { zipSync, strToU8 } from "fflate";
import { packs } from "@/lib/packs";
import { exampleCode, siteUrl } from "@/lib/icon-pages";
import { iconVersion } from "@/lib/collection";

export const dynamic = "force-static";
export const dynamicParams = false;
const filename = (slug: string) => "solite-" + slug + ".zip";
export function generateStaticParams() {
  return packs.map((pack) => ({ file: filename(pack.slug) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const pack = packs.find((item) => filename(item.slug) === file);
  if (!pack) return new Response(null, { status: 404 });
  const files: Record<string, Uint8Array> = {
    LICENSE: await readFile("node_modules/solite-icons/LICENSE"),
    "Example.tsx": strToU8(exampleCode(pack) + "\n"),
    "README.txt": strToU8(
      [
        "Solite Icons v" + iconVersion + " — " + pack.title,
        siteUrl("/packs/" + pack.slug + "/"),
        "",
        "Use the SVG files directly or drag them into a design file.",
        "Example.tsx uses React and solite-icons v" + iconVersion + ".",
        "Include the MIT notice in LICENSE when redistributing the icons.",
        "",
        "https://github.com/Nikola-Limpet/solite-icons",
        "",
      ].join("\n"),
    ),
  };
  for (const name of pack.icons)
    files["svg/" + name + ".svg"] = await readFile("public/svg/" + name + ".svg");
  return new Response(new Uint8Array(zipSync(files, { mtime: new Date(2000, 0, 1) })), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="' + file + '"',
    },
  });
}
