import { readFile } from "node:fs/promises";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsPage } from "fumadocs-ui/page";
import { CopyButton } from "@/components/copy-button";
import { Glyph, IconLinks, PackLinks, SpecimenNav } from "@/components/icon-specimen";
import { iconVersion } from "@/lib/collection";
import { basePath, iconNames, iconDetails, siteUrl, pageMetadata } from "@/lib/icon-pages";

type Props = { readonly params: Promise<{ name: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return iconNames.map((name) => ({ name }));
}

export async function generateMetadata({ params }: Props) {
  const icon = iconDetails((await params).name);
  if (!icon) notFound();
  const { id, label, component, category } = icon;
  return pageMetadata(
    "/icons/" + id + "/",
    label + " icon · Free SVG and React component",
    label +
      " outline icon from the " +
      category +
      " collection. Download the MIT-licensed SVG or copy " +
      component +
      " for React. 24px grid, rounded strokes.",
    "icon-" + id,
  );
}

export default async function Page({ params }: Props) {
  const icon = iconDetails((await params).name);
  if (!icon) notFound();
  const { id, label, component, category, related, relatedPacks } = icon;
  const svg = (await readFile("public/svg/" + id + ".svg", "utf8")).trim();
  const code =
    "import { " + component + ' } from "solite-icons";\n\n<' + component + " size={24} />";
  return (
    <DocsPage full footer={{ enabled: false }} breadcrumb={{ enabled: false }}>
      <div className="specimen">
        <SpecimenNav section="icons" />
        <div className="specimen-split">
          <div className="specimen-drawing">
            <div className="specimen-grid">
              <Glyph name={id} size={144} />
            </div>
            <div className="specimen-scale">
              {[16, 20, 24, 32, 48].map((size) => (
                <div key={size}>
                  <Glyph name={id} size={size} />
                  <span>{size}px</span>
                </div>
              ))}
            </div>
          </div>
          <div className="specimen-info">
            <p className="specimen-caption">
              {category} · v{iconVersion}
            </p>
            <h1>{label} icon</h1>
            <p>
              24 × 24 grid with a 1.75px stroke. Inherits your text color. Free for personal and
              commercial use under the <Link href="/license/">MIT license</Link>.
            </p>
            <div className="specimen-actions">
              <a
                className="solite-button solite-button-primary"
                href={basePath + "/svg/" + id + ".svg"}
                download
              >
                <Glyph name="download" size={16} />
                Download SVG
              </a>
              <CopyButton text={svg} label="Copy SVG" />
              <CopyButton text={siteUrl("/icons/" + id + "/")} label="Copy link" />
            </div>
            <div className="specimen-code">
              <header>
                <h2>React</h2>
                <CopyButton text={code} label="Copy React" />
              </header>
              <pre>
                <code>{code}</code>
              </pre>
            </div>
            <p className="specimen-note">
              <a href={basePath + "/builder/#icons=" + id}>Start a CSS pack with this icon</a> ·{" "}
              <Link href="/installation/">Install the package</Link> ·{" "}
              <Link href="/accessibility/">Label an icon button</Link>
            </p>
            <p className="specimen-note">
              <Link href="/iconify/">Load the local Iconify collection</Link> to use{" "}
              <code>solite:{id}</code> in Vue, Svelte or React.
            </p>
          </div>
        </div>
        <section>
          <h2>Related icons</h2>
          <IconLinks names={related} />
        </section>
        {relatedPacks.length > 0 && (
          <section>
            <h2>Get this icon in a pack</h2>
            <PackLinks items={relatedPacks} />
          </section>
        )}
        <p className="specimen-note">
          <a href="https://github.com/Nikola-Limpet/solite-icons">Solite Icons on GitHub</a> ·{" "}
          <Link href="/contributing/">Suggest an improvement</Link>
        </p>
      </div>
    </DocsPage>
  );
}
