import type { SoliteIconName } from "solite-icons/data";
import manifest from "solite-icons/manifest.json";
import catalog from "./pack-catalog.json";

const names = new Set(manifest.icons.map((icon) => icon.name));
function requireIcon(name: string): SoliteIconName {
  if (!names.has(name)) throw new Error("Pack uses an unavailable icon: " + name);
  return name as SoliteIconName;
}

export const packs = catalog.map((pack) => {
  const icons = pack.icons.map(requireIcon);
  if (new Set(icons).size !== icons.length) throw new Error("Duplicate icon in " + pack.slug);
  const example = pack.example.map<[SoliteIconName, string]>(([name, label]) => {
    const icon = requireIcon(name);
    if (!label || !icons.includes(icon)) throw new Error("Invalid example in " + pack.slug);
    return [icon, label];
  });
  return { ...pack, icons, example };
});

export type Pack = (typeof packs)[number];
