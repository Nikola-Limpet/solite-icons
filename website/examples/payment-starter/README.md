# Solite payment starter

Try the payment method picker and payment status badge with React, TypeScript, Vite and shadcn/ui. This example simulates the UI. It has no payment processor, data collection or API keys.

## Run locally

Use Node.js 22.12 or newer on a supported release. Unzip the folder and run the following commands from the directory containing `package.json`.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Switch between methods with the arrow keys, select a preview state, then choose another method to reset it to pending. Run `npm run build` for a type check and production build.

## Use in a project

- `src/main.tsx` contains the demo. Replace the simulated status with your application’s payment status when adapting the example.
- `src/components/solite-payments.tsx` contains the two reusable components. The picker accepts a subset of methods, custom labels and a controlled value or initial default. The default form field name is `paymentMethod`.
- `src/components/ui/` contains the shadcn/ui primitives for Base UI. You can use the [one-command installer](https://solite-icons.nikola33.dev/payment-methods/) instead if you have an existing shadcn project.
- [Solite Icons](https://github.com/Nikola-Limpet/solite-icons) and [shadcn/ui](https://github.com/shadcn-ui/ui) use the MIT license. Keep both included notices with redistributed copies.
