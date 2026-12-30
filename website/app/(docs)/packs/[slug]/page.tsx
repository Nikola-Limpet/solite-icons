import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsPage } from "fumadocs-ui/page";
import { Glyph, IconLinks, PackLinks, SpecimenNav } from "@/components/icon-specimen";
import { openDiagram } from "@/lib/diagram-links";
import { CopyButton } from "@/components/copy-button";
import { packs } from "@/lib/packs";
import { basePath, exampleCode, pageMetadata, siteUrl } from "@/lib/icon-pages";

type Props = { readonly params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return packs.map(({ slug }) => ({ slug }));
}

async function getPack({ params }: Props) {
  const { slug } = await params;
  return packs.find((pack) => pack.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const pack = await getPack(props);
  return pageMetadata(
    "/packs/" + pack.slug + "/",
    pack.title + " icons · Free SVG pack for React and design",
    pack.description,
    "pack-" + pack.slug,
  );
}

export default async function Page(props: Props) {
  const pack = await getPack(props);
  const code = exampleCode(pack);
  return (
    <DocsPage full footer={{ enabled: false }} breadcrumb={{ enabled: false }}>
      <div className="specimen">
        <SpecimenNav section="packs" />
        <h1>{pack.title} icons</h1>
        <p>{pack.description}</p>
        <div className="specimen-actions">
          <a
            href={basePath + "/downloads/solite-" + pack.slug + ".zip"}
            download
            className="solite-button solite-button-primary"
          >
            <Glyph name="download" size={16} />
            Download ZIP
          </a>
          <a
            href={basePath + "/iconify/solite-" + pack.slug + ".json"}
            download
            className="solite-button"
          >
            Iconify JSON
          </a>
          <a
            href={openDiagram("solite-" + pack.slug)}
            target="_blank"
            rel="noreferrer"
            className="solite-button"
          >
            Open in draw.io <Glyph name="external-link" size={14} />
          </a>
          <CopyButton text={siteUrl("/packs/" + pack.slug + "/")} label="Copy link" />
          <span>
            {pack.icons.length} SVGs · React example · <Link href="/license/">MIT license</Link>
          </span>
        </div>
        {(pack.slug === "payments" || pack.slug === "point-of-sale") && (
          <p className="mb-5">
            <Link href="/payment-methods/">Get the React payment picker and status badge</Link> with
            a Vite starter or a single shadcn command.
          </p>
        )}
        <IconLinks names={pack.icons} />
        <section>
          <h2>In an interface</h2>
          <p>{pack.tip}</p>
          <ul className="pack-example">
            {pack.example.map(([name, label]) => (
              <li key={name}>
                <Glyph name={name} size={20} />
                {label}
              </li>
            ))}
          </ul>
          <div className="specimen-code">
            <header>
              <h3>React example</h3>
              <CopyButton text={code} label="Copy React" />
            </header>
            <pre>
              <code>{code}</code>
            </pre>
          </div>
          <p className="specimen-note">
            <a href={basePath + "/builder/#icons=" + pack.icons.join(",")}>Customize this pack</a>{" "}
            for CSS and plain HTML. <Link href="/installation/">Install solite-icons</Link> to use
            the React example. The SVG files work on their own. For Vue, Svelte or React,{" "}
            <Link href="/iconify/">load this pack in Iconify</Link>.
          </p>
        </section>
        <section>
          <h2>More packs</h2>
          <PackLinks items={packs.filter((other) => other.slug !== pack.slug)} />
        </section>
        <p className="specimen-note">
          <a href="https://github.com/Nikola-Limpet/solite-icons">Explore the source on GitHub</a> ·{" "}
          <Link href="/contributing/">Contribute an icon</Link>
        </p>
      </div>
    </DocsPage>
  );
}
