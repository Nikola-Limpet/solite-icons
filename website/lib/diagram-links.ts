import { siteUrl } from "./icon-pages";

export function openDiagram(file: string, flow?: string) {
  const url =
    "https://app.diagrams.net/?splash=0&clibs=U" +
    encodeURIComponent(siteUrl("/diagrams/" + file + ".xml"));
  return flow ? url + "#U" + encodeURIComponent(siteUrl("/diagrams/" + flow + ".drawio")) : url;
}
