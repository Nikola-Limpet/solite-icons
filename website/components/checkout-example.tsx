import { basePath } from "@/lib/icon-pages";
import { Glyph } from "./icon-specimen";

export function CheckoutExample() {
  const url = basePath + "/examples/checkout.html";
  return (
    <div className="not-prose">
      <iframe
        className="w-full rounded-xl border border-fd-border"
        style={{ colorScheme: "inherit", height: 456 }}
        src={url}
        sandbox=""
        title="Interactive café receipt with three payment states"
      />
      <a
        className="solite-button solite-button-primary mt-4"
        href={url}
        download="solite-checkout.html"
      >
        <Glyph name="download" size={16} /> Download offline HTML
      </a>
    </div>
  );
}
