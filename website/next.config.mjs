import { createMDX } from "fumadocs-mdx/next";
const withMDX = createMDX();
export default withMDX({
  output: "export",
  // Bound memory use when rendering a page and sharing image for every icon.
  experimental: { cpus: 2 },
  trailingSlash: true,
  basePath: process.env.DOCS_BASE_PATH || "",
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_DOCS_BASE_PATH: process.env.DOCS_BASE_PATH || "" },
});
