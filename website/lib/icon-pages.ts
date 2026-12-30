import type { Metadata } from "next";
import manifest from "solite-icons/manifest.json";
import type { SoliteIconName } from "solite-icons/data";
import { packs, type Pack } from "./packs";

export const basePath = process.env.NEXT_PUBLIC_DOCS_BASE_PATH || "";
export const siteUrl = (path: string) =>
  new URL(basePath + path, process.env.DOCS_SITE_URL || "https://solite-icons.nikola33.dev").href;
export const iconNames = manifest.icons.map(({ name }) => name as SoliteIconName);
const byName = new Map(manifest.icons.map((icon) => [icon.name, icon]));
export function component(name: SoliteIconName) {
  return byName.get(name)!.component;
}

const words: Record<string, string> = {
  qr: "QR",
  id: "ID",
  usb: "USB",
  wifi: "Wi-Fi",
  api: "API",
  css: "CSS",
  html: "HTML",
  pdf: "PDF",
  svg: "SVG",
  cpu: "CPU",
  gps: "GPS",
  ai: "AI",
  tv: "TV",
};
export function humanName(name: string) {
  if (name === "riel") return "Cambodian riel";
  const label = name
    .split("-")
    .map((word) => words[word] ?? word)
    .join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function iconDetails(name: string) {
  if (!byName.has(name)) return;
  const id = name as SoliteIconName;
  const [category, group] = Object.entries(manifest.categories).find(([, names]) =>
    names.includes(name),
  )!;
  const relatedPacks = packs.filter((pack) => pack.icons.includes(id));
  const index = group.indexOf(name);
  const neighbors = [...group.slice(index + 1), ...group.slice(0, index)];
  const related = [...new Set([...relatedPacks.flatMap((pack) => pack.icons), ...neighbors])]
    .filter((other) => other !== id)
    .slice(0, 6) as SoliteIconName[];
  return { id, category, relatedPacks, related, label: humanName(name), component: component(id) };
}

export function exampleCode(pack: Pack) {
  const imports = pack.example.map(([name]) => component(name)).join(", ");
  const items = pack.example
    .map(([name, label]) => "      <li><" + component(name) + " size={20} /> " + label + "</li>")
    .join("\n");
  return (
    "import { " +
    imports +
    ' } from "solite-icons";\n\n' +
    "export function " +
    (pack.slug === "payments" ? "PaymentMethods" : "WorkflowSteps") +
    "() {\n  return (\n    <ul>\n" +
    items +
    "\n    </ul>\n  );\n}"
  );
}

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  card?: string,
): Metadata {
  const url = siteUrl(path);
  const image = siteUrl(card ? "/cards/" + card + ".png" : "/brand/social.png");
  const pageTitle = title.includes("Solite Icons") ? title : title + " · Solite Icons";
  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Solite Icons",
      title: pageTitle,
      description,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: pageTitle }],
    },
    twitter: { card: "summary_large_image", title: pageTitle, description, images: [image] },
  };
}
