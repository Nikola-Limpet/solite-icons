import manifest from "solite-icons/manifest.json";
import { createElement } from "react";
import Link from "next/link";
import { icons, type SoliteIconName } from "solite-icons/data";
import { basePath, humanName } from "@/lib/icon-pages";
import type { Pack } from "@/lib/packs";

// Render only the requested drawings into static HTML, without the full dynamic renderer on the client.
export function Glyph({
  name,
  size = 28,
  color = "currentColor",
}: {
  readonly name: SoliteIconName;
  readonly size?: number;
  readonly color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icons[name].map(([tag, props]) =>
        createElement(tag, { ...props, key: tag + JSON.stringify(props) }),
      )}
    </svg>
  );
}

export function IconLinks({ names }: { readonly names: readonly SoliteIconName[] }) {
  return (
    <ul className="specimen-links">
      {names.map((name) => (
        <li key={name}>
          <Link prefetch={false} href={"/icons/" + name + "/"}>
            <Glyph name={name} size={30} />
            <span>{humanName(name)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PackLinks({ items }: { readonly items: readonly Pack[] }) {
  return (
    <div className="pack-list not-prose">
      {items.map((pack) => (
        <Link
          key={pack.slug}
          href={"/packs/" + pack.slug + "/"}
          className="pack-link"
          prefetch={false}
        >
          <div className="pack-sample">
            {pack.icons.slice(0, 6).map((name) => (
              <Glyph name={name} key={name} size={26} />
            ))}
          </div>
          <div className="pack-description">
            <strong>{pack.title}</strong>
            <span>{pack.description}</span>
            <b>
              {pack.icons.length} icons <span aria-hidden="true">·</span> SVG + React
            </b>
          </div>
          <Glyph name="arrow-right" size={20} />
        </Link>
      ))}
    </div>
  );
}

export function IconDirectory() {
  return (
    <details className="icon-directory not-prose">
      <summary>Browse links by category</summary>
      {Object.entries(manifest.categories).map(([category, names]) => (
        <section key={category}>
          <h2>{category}</h2>
          <ul>
            {names.map((name) => (
              <li key={name}>
                <a href={basePath + "/icons/" + name + "/"}>{humanName(name)}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </details>
  );
}

export function SpecimenNav({ section }: { readonly section: "packs" | "icons" }) {
  return (
    <nav className="specimen-nav" aria-label="Collection links">
      <Link href={section === "packs" ? "/packs/" : "/icons/"}>
        <Glyph name="arrow-left" size={16} />
        {section === "packs" ? "All icon packs" : "Browse icons"}
      </Link>
      <a href="https://github.com/Nikola-Limpet/solite-icons">
        View on GitHub <Glyph name="external-link" size={15} />
      </a>
    </nav>
  );
}
