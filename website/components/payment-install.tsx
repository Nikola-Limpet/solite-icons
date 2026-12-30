import Image from "next/image";
import { DownloadIcon } from "solite-icons";
import { basePath, siteUrl } from "@/lib/icon-pages";
import item from "@/public/r/solite-payments.json";
import { CopyButton } from "./copy-button";

export function PaymentInstall() {
  const url = siteUrl("/r/solite-payments.json");
  const command = "npx shadcn@latest add " + url;
  const source = item.files[0].content;
  return (
    <div className="not-prose solite-setup">
      <div className="specimen-code">
        <header>
          <strong>Existing shadcn project</strong>
          <CopyButton text={command} label="Copy command" />
        </header>
        <pre>
          <code>{command}</code>
        </pre>
      </div>
      <div className="setup-download">
        <a
          className="solite-button solite-button-primary"
          href={basePath + "/starters/solite-payments.zip"}
          download
        >
          <DownloadIcon size={16} /> Download Vite starter
        </a>
        <a className="solite-button" href={url}>
          Inspect registry JSON
        </a>
      </div>
      <details className="specimen-code">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
          View component source
        </summary>
        <header>
          <strong>solite-payments.tsx</strong>
          <CopyButton text={source} label="Copy source" />
        </header>
        <pre>
          <code>{source}</code>
        </pre>
      </details>
      <figure className="payment-preview">
        {["", "-dark"].map((suffix) => (
          <Image
            key={suffix}
            src={basePath + "/examples/payment-methods" + suffix + ".png"}
            width={960}
            height={636}
            className={suffix ? "hidden dark:block" : "block dark:hidden"}
            alt="Payment options for cash, card, QR code and bank transfer. Card is selected and order 024 is pending."
          />
        ))}
        <figcaption>Preview from the installed components in a Vite app</figcaption>
      </figure>
    </div>
  );
}
