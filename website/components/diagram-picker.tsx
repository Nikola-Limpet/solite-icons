"use client";

import { useState, type ReactNode } from "react";
import { DownloadIcon, ExternalLinkIcon } from "solite-icons";
import { CopyButton } from "./copy-button";

type Flow = {
  id: string;
  title: string;
  url: string;
  source: string;
  steps: { label: string; branch?: string; glyph: ReactNode }[];
};

function Preview({ flow }: { readonly flow: Flow }) {
  const [start, action, first, second] = flow.steps;
  const description =
    start.label +
    ", then " +
    action.label.toLowerCase() +
    ". " +
    [first, second].map((step) => step.branch + " → " + step.label + ".").join(" ");
  return (
    <div className="flow-paper" role="img" aria-label={description}>
      <div className="flow-canvas" aria-hidden="true">
        {flow.steps.map(({ glyph, label, branch }) => (
          <div className="flow-step" key={label}>
            {branch && <span>{branch}</span>}
            {glyph}
            {label}
          </div>
        ))}
        <svg className="flow-arrow" viewBox="0 0 40 12" preserveAspectRatio="none">
          <path d="M1 6H38m-6-5 6 5-6 5" />
        </svg>
        <svg className="flow-fork" viewBox="0 0 90 120" preserveAspectRatio="none">
          <path d="M1 60h9q8 0 8-8V14q0-8 8-8h62m-7-5 7 5-7 5M10 60q8 0 8 8v38q0 8 8 8h62m-7-5 7 5-7 5" />
        </svg>
      </div>
    </div>
  );
}

export function DiagramPicker({
  choices,
  path,
}: {
  readonly choices: Flow[];
  readonly path: string;
}) {
  const [selected, setSelected] = useState(0);
  const flow = choices[selected];
  return (
    <div className="not-prose solite-setup">
      <div className="flow-example">
        <label>
          Example
          <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
            {choices.map(({ id, title }, index) => (
              <option key={id} value={index}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <Preview flow={flow} />
        <div className="setup-download">
          <a
            className="solite-button solite-button-primary"
            href={flow.url}
            target="_blank"
            rel="noreferrer"
          >
            Open in draw.io <ExternalLinkIcon size={15} />
          </a>
          <a className="solite-button" href={path + flow.id + ".drawio"} download>
            <DownloadIcon size={15} /> .drawio
          </a>
          <a className="solite-button" href={path + flow.id + ".mmd"} download>
            <DownloadIcon size={15} /> Mermaid
          </a>
        </div>
      </div>
      <details className="specimen-code">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
          Mermaid source · {flow.title}
        </summary>
        <header>
          <strong>{flow.id}.mmd</strong>
          <CopyButton key={flow.id} label="Copy source" text={flow.source} />
        </header>
        <pre>
          <code>{flow.source}</code>
        </pre>
      </details>
    </div>
  );
}
