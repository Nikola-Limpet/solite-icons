import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { PackLinks, IconDirectory } from "./icon-specimen";
import { packs } from "../lib/packs";
import { IconPlayground } from "./icon-playground";
import { IconBrowser } from "./icon-browser";
import { ExampleBoard } from "./example-board";
import { DocsIntro } from "./docs-intro";
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    IconPlayground,
    IconBrowser,
    IconDirectory,
    ExampleBoard,
    PackIndex: () => <PackLinks items={packs} />,
    DocsIntro,
    ...components,
  } satisfies MDXComponents;
}
