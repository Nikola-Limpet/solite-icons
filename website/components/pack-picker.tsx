"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, DownloadIcon, SearchIcon, XIcon } from "solite-icons";
import { SoliteIcon } from "solite-icons/dynamic";
import type { SoliteIconName } from "solite-icons/data";
import { findIconNames, iconVersion } from "@/lib/collection";
import { availableIcons, iconMarkup, packArchive } from "@/lib/pack-files.mjs";
import { packs } from "@/lib/packs";
import { CopyButton } from "./copy-button";

type Props = {
  readonly drawings: Record<SoliteIconName, { body: string }>;
  readonly license: string;
  readonly url: string;
};

function countLabel(n: number) {
  return n + (n === 1 ? " icon" : " icons");
}

export function PackPicker({ drawings, license, url }: Props) {
  const [chosen, setChosen] = useState<SoliteIconName[]>([]);
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const results = useRef<HTMLDivElement>(null);
  const ordered = useMemo(
    () => [
      ...new Set([
        ...packs.flatMap((p) => p.icons),
        ...(Object.keys(drawings) as SoliteIconName[]),
      ]),
    ],
    [drawings],
  );

  useEffect(() => {
    function loadSelection() {
      const raw = new URLSearchParams(window.location.hash.slice(1)).get("icons");
      // Section links in the guide also use fragments and leave the pack intact.
      if (raw === null && window.location.hash) return;
      const items = [...new Set(raw?.split(",").filter(Boolean) ?? [])];
      const valid = availableIcons(items, drawings) as SoliteIconName[];
      setChosen(valid);
      setNotice(
        valid.length === items.length
          ? ""
          : "Some icons in the link are unavailable in this release.",
      );
    }
    loadSelection();
    window.addEventListener("hashchange", loadSelection);
    return () => window.removeEventListener("hashchange", loadSelection);
  }, [drawings]);

  const selected = new Set(chosen);
  const filtered = useMemo(() => {
    const matches = findIconNames(query);
    const group =
      filter === "chosen" ? chosen : (packs.find((p) => p.slug === filter)?.icons ?? ordered);
    return group.filter((name) => matches.has(name));
  }, [chosen, query, filter, ordered]);
  const additions = filtered.filter((name) => !selected.has(name));
  const fragment = "#icons=" + chosen.join(",");
  const first = chosen[0];

  function change(next: SoliteIconName[]) {
    setChosen(next);
    setNotice("");
    if (!next.length && filter === "chosen") setFilter("");
    const hash = next.length ? "#icons=" + next.join(",") : "";
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search + hash,
    );
  }

  function toggle(name: SoliteIconName) {
    change(selected.has(name) ? chosen.filter((n) => n !== name) : [...chosen, name]);
  }

  function download() {
    try {
      const zip = packArchive(chosen, drawings, license, iconVersion, url);
      const href = URL.createObjectURL(
        new Blob([new Uint8Array(zip)], { type: "application/zip" }),
      );
      const link = document.createElement("a");
      link.href = href;
      link.download =
        "solite-" + chosen.length + (chosen.length === 1 ? "-icon.zip" : "-icons.zip");
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 30000);
      setNotice("ZIP prepared. Unzip it and open index.html to try your icons.");
    } catch {
      setNotice("The ZIP could not be created. Copy your pack link and try reloading the page.");
    }
  }

  function resetFilters() {
    setQuery("");
    setFilter("");
    results.current?.scrollTo(0, 0);
  }

  return (
    <div className="not-prose solite-setup pack-builder">
      <div className="kit-summary">
        <div className="kit-heading">
          <strong aria-live="polite">{countLabel(chosen.length)} selected</strong>
          {first ? (
            <button type="button" className="kit-text-button" onClick={() => change([])}>
              Clear selection
            </button>
          ) : (
            <button
              type="button"
              className="kit-text-button"
              onClick={() => change(["cash-register", "credit-card", "receipt"])}
            >
              Try a checkout set
            </button>
          )}
        </div>
        {first ? (
          <div className="kit-tray" aria-label="Selected icons" role="group">
            {chosen.map((name) => (
              <button
                type="button"
                key={name}
                aria-label={"Remove " + name}
                title={"Remove " + name}
                onClick={() => toggle(name)}
              >
                <SoliteIcon name={name} size={24} />
                <XIcon size={11} />
              </button>
            ))}
          </div>
        ) : (
          <p>Choose icons below or start with the checkout example.</p>
        )}
        <div className="setup-download">
          <button
            type="button"
            className="solite-button solite-button-primary"
            disabled={!first}
            onClick={download}
          >
            <DownloadIcon size={16} /> Download ZIP
          </button>
          {first && <CopyButton key={fragment} label="Copy pack link" text={url + fragment} />}
        </div>
        <p role="status" hidden={!notice}>
          {notice}
        </p>
      </div>
      <div className="browser-toolbar">
        <label className="browser-search">
          <SearchIcon size={17} />
          <input
            type="text"
            aria-label="Search pack icons"
            placeholder="Search by name, e.g. barcode"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              results.current?.scrollTo(0, 0);
            }}
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <XIcon size={16} />
            </button>
          )}
        </label>
        <select
          aria-label="Filter icons"
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            results.current?.scrollTo(0, 0);
          }}
        >
          <option value="">All icons</option>
          <option value="chosen">My selection</option>
          {packs.map((pack) => (
            <option key={pack.slug} value={pack.slug}>
              {pack.title}
            </option>
          ))}
        </select>
      </div>
      <div className="kit-heading">
        <output aria-live="polite">{countLabel(filtered.length)} shown</output>
        {additions.length > 0 && (
          <button
            type="button"
            className="kit-text-button"
            onClick={() => change([...chosen, ...additions])}
          >
            Add {countLabel(additions.length)}
          </button>
        )}
      </div>
      <div className="kit-grid" role="group" aria-label="Choose icons" ref={results}>
        {filtered.map((name) => (
          <button
            key={name}
            type="button"
            className="icon-tile"
            aria-pressed={selected.has(name)}
            onClick={() => toggle(name)}
          >
            {selected.has(name) && <CheckIcon className="kit-check" size={15} />}
            <SoliteIcon name={name} size={25} />
            <span>{name}</span>
          </button>
        ))}
        {!filtered.length && (
          <div className="kit-empty">
            <p>
              {filter === "chosen" && !chosen.length
                ? "Your selection is empty."
                : "No icons match these filters."}
            </p>
            <button type="button" className="solite-button" onClick={resetFilters}>
              Show all icons
            </button>
          </div>
        )}
      </div>
      {first && (
        <div className="specimen-code">
          <header>
            <strong>HTML with solite.css</strong>
            <CopyButton key={first} label="Copy HTML" text={iconMarkup(first)} />
          </header>
          <pre>
            <code>{iconMarkup(first)}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
