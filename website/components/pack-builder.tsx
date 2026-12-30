import { readFile } from "node:fs/promises";
import { siteUrl } from "@/lib/icon-pages";
import { PackPicker } from "./pack-picker";

export async function PackBuilder() {
  const collection = JSON.parse(await readFile("public/iconify/solite.json", "utf8"));
  const license = await readFile("public/iconify/license.txt", "utf8");
  return <PackPicker drawings={collection.icons} license={license} url={siteUrl("/builder/")} />;
}
