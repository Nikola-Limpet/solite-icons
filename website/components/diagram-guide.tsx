import { readFile } from "node:fs/promises";
import type { SoliteIconName } from "solite-icons/data";
import flows from "@/lib/diagram-flows.json";
import { openDiagram } from "@/lib/diagram-links";
import { basePath, siteUrl } from "@/lib/icon-pages";
import { iconCount } from "@/lib/collection";
import { Glyph } from "./icon-specimen";
import { DiagramPicker } from "./diagram-picker";
import { CopyButton } from "./copy-button";

export async function DiagramGuide() {
  const choices = await Promise.all(
    flows.map(async ({ id, title, steps }) => ({
      id,
      title,
      url: openDiagram("solite-icons", id),
      source: (await readFile("public/diagrams/" + id + ".mmd", "utf8")).trim(),
      steps: steps.map(({ label, branch, icon }) => ({
        label,
        branch,
        glyph: <Glyph name={icon as SoliteIconName} size={38} />,
      })),
    })),
  );
  return <DiagramPicker choices={choices} path={basePath + "/diagrams/"} />;
}

export function DiagramLibrary() {
  const path = "/diagrams/solite-icons.xml";
  return (
    <div className="not-prose solite-setup">
      <div className="setup-download">
        <a
          className="solite-button solite-button-primary"
          href={openDiagram("solite-icons")}
          target="_blank"
          rel="noreferrer"
        >
          Open library in draw.io <Glyph name="external-link" size={15} />
        </a>
        <a className="solite-button" href={basePath + path} download>
          <Glyph name="download" size={15} /> {iconCount} icons · XML
        </a>
      </div>
      <div className="setup-install">
        <code>{siteUrl(path)}</code>
        <CopyButton label="Copy library URL" text={siteUrl(path)} />
      </div>
    </div>
  );
}

export function MermaidStarter() {
  return (
    <div className="not-prose">
      <a
        href={basePath + "/starters/solite-mermaid.zip"}
        className="solite-button solite-button-primary"
        download
      >
        <Glyph name="download" size={16} /> Download Mermaid starter
      </a>
    </div>
  );
}
