/** @type {Record<string, string>} */
const words = {
  qr: "QR",
  id: "ID",
  usb: "USB",
  wifi: "Wi-Fi",
  api: "API",
  css: "CSS",
  html: "HTML",
  pdf: "PDF",
  svg: "SVG",
  cpu: "CPU",
  gps: "GPS",
  ai: "AI",
  tv: "TV",
};
/** @param {string} name */
export function humanName(name) {
  if (name === "riel") return "Cambodian riel";
  const label = name
    .split("-")
    .map((word) => words[word] ?? word)
    .join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}
