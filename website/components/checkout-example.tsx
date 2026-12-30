import { checkoutHtml } from "@/lib/checkout";
import { Glyph } from "./icon-specimen";

export async function CheckoutExample() {
  const html = await checkoutHtml();
  const download = "data:text/html;base64," + Buffer.from(html, "utf8").toString("base64");
  return (
    <div className="not-prose">
      <iframe
        className="w-full rounded-xl border border-fd-border"
        style={{ colorScheme: "inherit", height: 456 }}
        srcDoc={html}
        sandbox=""
        title="Interactive café receipt with three payment states"
      />
      <a
        className="solite-button solite-button-primary mt-4"
        href={download}
        download="solite-checkout.html"
      >
        <Glyph name="download" size={16} /> Download offline HTML
      </a>
    </div>
  );
}
