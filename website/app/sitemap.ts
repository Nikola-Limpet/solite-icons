import type { MetadataRoute } from "next";
import { source } from "@/lib/source";
import { iconNames, siteUrl } from "@/lib/icon-pages";
import { packs } from "@/lib/packs";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...source.getPages().map((page) => page.url.replace(/\/?$/, "/")),
    ...iconNames.map((name) => "/icons/" + name + "/"),
    ...packs.map((pack) => "/packs/" + pack.slug + "/"),
  ].map((path) => ({ url: siteUrl(path) }));
}
