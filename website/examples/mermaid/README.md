# Solite Icons for Mermaid

Create a flowchart for a card checkout, cash refund, café order, stock delivery or QR payment. These are sample diagrams for documentation.

## Render your first diagram

Use a supported Node.js release (22 or later). From the directory containing this README, run

```sh
npm install
npm run build
```

Open the files in `svg/` in a browser. The renderer reads the local `solite.json` icon collection. Once the dependencies are installed, the build works without an icon server or Internet connection.

## Adapt it

Edit a label or replace an icon in `flows/checkout.mmd`, then run `npm run build` again. For example, replace `solite:credit-card` with `solite:wallet`. Find [more icon names](https://solite-icons.nikola33.dev/icons/) in the library or search the included JSON. Add more files ending in `.mmd` inside `flows/` to create additional diagrams.

To include a diagram in a GitHub README, commit the generated SVG alongside the Markdown file and reference it as an image.

```md
![A card payment leads to a receipt when approved or another attempt when declined.](./svg/checkout.svg)
```

A plain Mermaid code block depends on its host registering the Solite pack. Use the rendered SVG when that setting is outside your control.

[Solite Icons](https://github.com/Nikola-Limpet/solite-icons) is MIT licensed. Keep the included license notice when redistributing these files. [More diagram examples](https://solite-icons.nikola33.dev/diagrams/).
