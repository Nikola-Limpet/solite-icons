// Carry the presentation attributes from the published SVG root onto the Iconify group.
// Never infer paths or rebuild drawings from a different version of the library.
const header =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ';
/** @param {string} svg @param {string} name */
export function iconBody(svg, name) {
  if (!svg.startsWith(header) || !svg.endsWith("</svg>")) {
    throw new Error("Unsupported SVG header for " + name);
  }
  return "<g " + svg.slice(header.length, -6) + "</g>";
}

/** Restore the original SVG root from the locally generated Iconify group.
 * @param {string} body
 */
export function standaloneSvg(body) {
  if (!body.startsWith("<g ") || !body.endsWith("</g>"))
    throw new Error("Unsupported Solite drawing");
  return header + body.slice(3, -4) + "</svg>\n";
}
