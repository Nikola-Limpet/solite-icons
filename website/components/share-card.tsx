import type { SoliteIconName } from "solite-icons/data";
import { Glyph } from "./icon-specimen";

export function shareCard(title: string, names: SoliteIconName[], caption?: string) {
  const pack = names.length > 1;
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#f1f6ff",
        color: "#172133",
        alignItems: "center",
        padding: 64,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
        <div style={{ color: "#215bd7", fontSize: 38, fontWeight: 700 }}>Solite Icons</div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 30 ? 62 : 76,
            lineHeight: 1.06,
            letterSpacing: -3,
            fontWeight: 700,
            marginTop: 48,
            marginBottom: 48,
            paddingRight: 36,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 31, color: "#465572" }}>
          {caption ?? (pack ? names.length + " SVGs · React · MIT" : "SVG · React · MIT")}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          width: 472,
          height: 472,
          background: "white",
          borderRadius: 32,
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        {names.slice(0, 9).map((name) => (
          <div
            key={name}
            style={{
              display: "flex",
              width: pack ? 144 : 400,
              height: pack ? 144 : 400,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Glyph name={name} size={pack ? 80 : 268} color="#2563eb" />
          </div>
        ))}
      </div>
    </div>
  );
}
