"use client";

import { useState, type ReactNode } from "react";
import { DownloadIcon } from "solite-icons";
import { CopyButton } from "./copy-button";

export type IconifyChoice = {
  title: string;
  file: string;
  count: number;
  name: string;
  label: string;
  preview: ReactNode;
};

const frameworks = [
  { name: "React", pkg: "@iconify/react", file: "Example.jsx" },
  { name: "Vue", pkg: "@iconify/vue", file: "Example.vue" },
  { name: "Svelte", pkg: "@iconify/svelte", file: "Example.svelte" },
];

function snippet(framework: (typeof frameworks)[number], choice: IconifyChoice) {
  const isSvelte = framework.name === "Svelte";
  const imports = [
    "import " +
      (isSvelte ? "Icon, { addCollection }" : "{ Icon, addCollection }") +
      ' from "' +
      framework.pkg +
      '";',
    'import solite from "./' + choice.file + '";',
    "",
    "addCollection(solite);",
  ].join("\n");
  const icon =
    '<Icon icon="solite:' + choice.name + '" width="24" height="24" aria-hidden="true" />';
  const line = "<span>" + icon + " " + choice.label + "</span>";
  if (framework.name === "React") {
    return (
      '"use client";\n\n' +
      imports +
      "\n\nexport default function Example() {\n  return (\n    <span>\n      " +
      icon +
      "\n      " +
      choice.label +
      "\n    </span>\n  );\n}"
    );
  }
  const script =
    (isSvelte ? "<script module>" : "<script setup>") + "\n" + imports + "\n</script>\n\n";
  return script + (isSvelte ? line : "<template>\n  " + line + "\n</template>");
}

export function IconifySetup({
  choices,
  path,
}: {
  readonly choices: readonly IconifyChoice[];
  readonly path: string;
}) {
  const [selected, setSelected] = useState(0);
  const [language, setLanguage] = useState(0);
  const choice = choices[selected];
  const framework = frameworks[language];
  const code = snippet(framework, choice);
  const command = "npm install " + framework.pkg;
  return (
    <div className="not-prose solite-setup">
      <div className="setup-choices">
        <label>
          <span>Collection</span>
          <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
            {choices.map((item, index) => (
              <option key={item.file} value={index}>
                {item.title} · {item.count}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Framework</span>
          <select value={language} onChange={(event) => setLanguage(Number(event.target.value))}>
            {frameworks.map((item, index) => (
              <option key={item.pkg} value={index}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="setup-sample" aria-hidden="true">
        {choice.preview}
      </div>
      <div className="setup-download">
        <a
          className="solite-button solite-button-primary"
          href={path + choice.file}
          download={choice.file}
        >
          <DownloadIcon size={16} /> Download JSON
        </a>
        <a className="solite-button" href={path + "license.txt"} download="solite-license.txt">
          MIT license
        </a>
      </div>
      <p aria-live="polite">
        Save <code>{choice.file}</code> next to <code>{framework.file}</code>. Keep the MIT notice
        with your copy.
      </p>
      <div className="setup-install">
        <code>{command}</code>
        <CopyButton text={command} label="Copy install" />
      </div>
      <div className="specimen-code">
        <header>
          <strong>{framework.file}</strong>
          <CopyButton text={code} label="Copy example" />
        </header>
        <pre>
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
