import { basePath, iconNames } from "@/lib/icon-pages";
import { packs } from "@/lib/packs";
import { Glyph } from "./icon-specimen";
import { IconifySetup, type IconifyChoice } from "./iconify-setup";

export function IconifyDownloads() {
  const choices: IconifyChoice[] = [
    {
      title: "All icons",
      file: "solite.json",
      count: iconNames.length,
      name: "cash-register",
      label: "Checkout",
      preview: (
        <>
          <Glyph name="cash-register" />
          <Glyph name="coffee" />
          <Glyph name="receipt" />
          <Glyph name="riel" />
          <Glyph name="truck" />
          <Glyph name="qr-code" />
        </>
      ),
    },
    ...packs.map((pack) => ({
      title: pack.title,
      file: "solite-" + pack.slug + ".json",
      count: pack.icons.length,
      name: pack.example[0][0],
      label: pack.example[0][1],
      preview: pack.icons.slice(0, 6).map((name) => <Glyph key={name} name={name} />),
    })),
  ];
  return <IconifySetup choices={choices} path={basePath + "/iconify/"} />;
}
