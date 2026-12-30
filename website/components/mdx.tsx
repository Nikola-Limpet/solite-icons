import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { PackLinks, IconDirectory } from "./icon-specimen";
import { packs } from "../lib/packs";
import { CheckoutExample } from "./checkout-example";
import { PaymentInstall } from "./payment-install";
import { IconifyDownloads } from "./iconify-downloads";
import { IconPlayground } from "./icon-playground";
import { IconBrowser } from "./icon-browser";
import { ExampleBoard } from "./example-board";
import { DocsIntro } from "./docs-intro";
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    CheckoutExample,
    IconPlayground,
    IconBrowser,
    IconDirectory,
    IconifyDownloads,
    PaymentInstall,
    ExampleBoard,
    PackIndex: () => <PackLinks items={packs} />,
    DocsIntro,
    ...components,
  } satisfies MDXComponents;
}
