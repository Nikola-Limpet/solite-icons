import { ImageResponse } from "next/og";
import { iconNames, humanName } from "@/lib/icon-pages";
import { packs } from "@/lib/packs";
import { shareCard } from "@/components/share-card";

export const dynamic = "force-static";
export const dynamicParams = false;
const cards: { file: string; title: string; names: typeof iconNames; caption?: string }[] = [
  {
    file: "builder.png",
    title: "Custom icon packs",
    names: [
      "shop",
      "coffee",
      "cash-register",
      "receipt",
      "credit-card",
      "truck",
      "barcode",
      "chef-hat",
      "package",
    ],
    caption: "CSS · SVG · Iconify",
  },
  {
    file: "diagrams.png",
    title: "Retail flowcharts",
    names: [
      "barcode",
      "arrow-right",
      "credit-card",
      "order",
      "payment-check",
      "receipt",
      "warehouse",
      "package",
      "truck",
    ],
    caption: "draw.io · Mermaid",
  },
  ...iconNames.map((name) => ({
    file: "icon-" + name + ".png",
    title: humanName(name) + " icon",
    names: [name],
  })),
  ...packs.map((pack) => ({
    file: "pack-" + pack.slug + ".png",
    title: pack.title + " icons",
    names: pack.icons,
  })),
];

export function generateStaticParams() {
  return cards.map(({ file }) => ({ file }));
}
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const card = cards.find((entry) => entry.file === file);
  if (!card) return new Response(null, { status: 404 });
  return new ImageResponse(shareCard(card.title, card.names, card.caption), {
    width: 1200,
    height: 630,
  });
}
