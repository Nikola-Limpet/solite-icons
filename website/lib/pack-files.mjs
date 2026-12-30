import { strToU8, zipSync } from "fflate";
import { standaloneSvg } from "./icon-format.mjs";
import { humanName } from "./icon-labels.mjs";

const commonCSS = [
  ".solite {",
  "  display: inline-block;",
  "  width: 1em;",
  "  height: 1em;",
  "  vertical-align: -0.125em;",
  "  background-color: currentColor;",
  "  -webkit-mask: var(--solite-icon) no-repeat center / contain;",
  "  mask: var(--solite-icon) no-repeat center / contain;",
  "}",
  "@media (forced-colors: active) {",
  "  .solite { forced-color-adjust: none; background-color: CanvasText; }",
  "}",
].join("\n");

const previewCSS = [
  "html { color-scheme: light dark; }",
  "body { max-width: 780px; margin: 4vw auto; padding: 16px; font: 16px/1.55 system-ui, sans-serif; }",
  "h1 { letter-spacing: -.035em; margin: 0; }",
  "article { padding: 20px 0; border-top: 1px solid #8887; }",
  "article .solite { font-size: 30px; margin-right: 10px; vertical-align: middle; }",
  "code { display: block; font-size: 14px; margin: 12px 0; overflow-wrap: anywhere; }",
  "a, article .solite { color: light-dark(#1d4ed8, #96baff); }",
].join("\n");

/** @param {string} name */
export function iconMarkup(name) {
  return '<span class="solite solite-' + name + '" aria-hidden="true"></span> ' + humanName(name);
}

/** Only allow known keys, including when a selection comes from a shared URL.
 * @param {string[]} names
 * @param {Record<string, {body: string}>} drawings
 */
export function availableIcons(names, drawings) {
  return [
    ...new Set(names.filter((name) => /^[a-z0-9-]+$/.test(name) && Object.hasOwn(drawings, name))),
  ];
}

/** @param {string[]} names
 * @param {Record<string, {body: string}>} drawings
 * @param {string} license
 * @param {string} version
 * @param {string} builderUrl
 */
export function packArchive(names, drawings, license, version, builderUrl) {
  const selected = availableIcons(names, drawings);
  if (!selected.length) throw new Error("Choose at least one Solite icon");
  const icons = Object.fromEntries(selected.map((name) => [name, drawings[name]]));
  const link = builderUrl + "#icons=" + selected.join(",");
  const css = ["/* Solite Icons v" + version + " · MIT\n" + license.trim() + "\n*/", commonCSS];
  const html = [
    '<!doctype html><html lang="en"><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    "<title>My Solite icon pack</title>",
    '<link rel="stylesheet" href="./solite.css">',
    "<style>" + previewCSS + "</style>",
    "<main><h1>My Solite icon pack</h1>",
    "<p>Copy <strong>solite.css</strong> into your site and add this line inside the page head.</p>",
    '<code>&lt;link rel="stylesheet" href="./solite.css"&gt;</code>',
    "<p>Use a snippet below next to a text label. Change the text color or font size to style the icon.</p>",
  ];
  /** @type {Record<string, Uint8Array>} */
  const files = { LICENSE: strToU8(license) };
  for (const name of selected) {
    const svg = standaloneSvg(icons[name].body);
    files["svg/" + name + ".svg"] = strToU8(svg);
    css.push(
      ".solite-" +
        name +
        ' { --solite-icon: url("data:image/svg+xml,' +
        encodeURIComponent(svg.trim()) +
        '"); }',
    );
    const snippet = iconMarkup(name);
    html.push(
      "<article>" +
        snippet +
        "<code>" +
        snippet.replaceAll("<", "&lt;").replaceAll(">", "&gt;") +
        '</code><a href="svg/' +
        name +
        '.svg">View SVG</a></article>',
    );
  }
  html.push(
    '<p><a href="' +
      link +
      '">Edit this pack</a> · Solite Icons v' +
      version +
      ' · <a href="LICENSE">MIT license</a></p></main></html>',
  );
  files["index.html"] = strToU8(html.join("\n"));
  files["solite.css"] = strToU8(css.join("\n") + "\n");
  files["solite.json"] = strToU8(
    JSON.stringify({ prefix: "solite", width: 24, height: 24, icons }) + "\n",
  );
  files["README.md"] = strToU8(
    [
      "# Solite Icons v" + version,
      "",
      "Open index.html for a working example and copyable HTML. No server or package manager is needed.",
      "",
      "- For HTML, include solite.css. The icons are embedded as CSS masks. If your site blocks data URLs for images, use the SVG files instead.",
      "- For design tools or inline SVG, use the individual files in svg/.",
      "- For React, Vue or Svelte with Iconify, register solite.json with addCollection and use names such as " +
        '"solite:' +
        selected[0] +
        '".',
      "- Keep a visible text label with each decorative icon. Give an icon-only button an accessible name on the button.",
      "- Keep the included MIT license when redistributing this set.",
      "",
      "[Edit this selection](" +
        link +
        ") · [Source](https://github.com/Nikola-Limpet/solite-icons)",
      "",
    ].join("\n"),
  );
  return zipSync(files, { mtime: new Date(2000, 0, 1) });
}
