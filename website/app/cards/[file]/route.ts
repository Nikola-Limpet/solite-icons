import { ImageResponse } from "next/og";
import { iconNames, humanName } from "@/lib/icon-pages";
import { packs } from "@/lib/packs";
import { shareCard } from "@/components/share-card";

export const dynamic = "force-static";
export const dynamicParams = false;
const cards = [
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
  return new ImageResponse(shareCard(card.title, card.names), { width: 1200, height: 630 });
}
