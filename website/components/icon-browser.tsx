"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { SearchIcon, DownloadIcon, XIcon } from "solite-icons";
import { icons, iconCategories, type SoliteIconName } from "solite-icons/data";
import { SoliteIcon } from "solite-icons/dynamic";
import { CopyButton } from "./copy-button";
import { findIconNames } from "../lib/collection";
const entries = Object.keys(icons) as SoliteIconName[];
const componentName = (name: string) =>
  name
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("") + "Icon";
export function IconBrowser() {
  const detail = useRef<HTMLAnchorElement>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [choice, setChoice] = useState<SoliteIconName>("shop");
  const [size, setSize] = useState(24);
  const filtered = useMemo(() => {
    const matches = findIconNames(search);
    return entries.filter((name) => {
      const match =
        !category ||
        (iconCategories[category as keyof typeof iconCategories] as readonly string[]).includes(
          name,
        );
      return match && matches.has(name);
    });
  }, [search, category]);
  const selected = filtered.includes(choice) ? choice : (filtered[0] ?? choice);
  const name = componentName(selected);
  const code = `import { ${name} } from "solite-icons";\n\n<${name} size={${size}} />`;
  const assetBase = process.env.NEXT_PUBLIC_DOCS_BASE_PATH || "";
  return (
    <div className="icon-browser not-prose">
      <div className="browser-toolbar">
        <label className="browser-search">
          <SearchIcon size={18} />
          <input
            aria-label="Search icons"
            placeholder="Search icons or packs, like coffee or POS…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search ? (
            <button type="button" aria-label="Clear icon search" onClick={() => setSearch("")}>
              <XIcon size={15} />
            </button>
          ) : null}
        </label>
        <select
          aria-label="Icon category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {Object.keys(iconCategories).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="browser-summary">
        <output aria-live="polite" aria-atomic="true">
          {filtered.length} {filtered.length === 1 ? "icon" : "icons"}
        </output>
        <span>Pick an icon for code, downloads and a shareable link.</span>
      </div>
      <div className="browser-layout">
        <div className="browser-grid">
          {filtered.map((icon) => (
            <button
              type="button"
              key={icon}
              aria-label={`Select ${icon}`}
              aria-pressed={selected === icon}
              className="icon-tile"
              onClick={() => {
                setChoice(icon);
                if (window.matchMedia("(max-width: 700px)").matches) {
                  requestAnimationFrame(() => {
                    detail.current?.focus({ preventScroll: true });
                    detail.current?.scrollIntoView({ block: "center" });
                  });
                }
              }}
            >
              <SoliteIcon name={icon} size={24} />
              <span>{icon}</span>
            </button>
          ))}
          {!filtered.length ? (
            <div className="browser-empty">
              <SearchIcon size={28} />
              <h2>No icons found</h2>
              <p>
                Try another category or{" "}
                <a
                  className="underline"
                  href="https://github.com/Nikola-Limpet/solite-icons/issues/new?title=Icon%20request%3A%20"
                >
                  request a missing icon on GitHub
                </a>
                .
              </p>
              <button
                type="button"
                className="solite-button"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : null}
        </div>
        {filtered.length > 0 && (
          <aside className="icon-detail" aria-label="Selected icon">
            <div className="detail-stage">
              <SoliteIcon name={selected} size={size} />
            </div>
            <h2>{name}</h2>
            <Link
              ref={detail}
              href={"/icons/" + selected + "/"}
              className="detail-name underline underline-offset-4"
              prefetch={false}
            >
              View {selected} page
            </Link>
            <div className="size-buttons" aria-label="Preview size">
              {[16, 20, 24, 32, 48].map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={size === value}
                  onClick={() => setSize(value)}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="snippet">
              <pre>
                <code>{code}</code>
              </pre>
            </div>
            <CopyButton text={code} label="Copy React" />
            <a className="solite-button" href={`${assetBase}/svg/${selected}.svg`} download>
              <DownloadIcon size={16} />
              Download SVG
            </a>
            <p>
              24px grid · Rounded outlines
              <br />
              Inherits your text color
            </p>
            <span className="sr-only" role="status">
              Selected {selected}, preview size {size} pixels
            </span>
          </aside>
        )}
      </div>
    </div>
  );
}
