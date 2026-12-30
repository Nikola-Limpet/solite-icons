import type { SoliteIconName } from "solite-icons/data";

export type Pack = {
  slug: string;
  keywords: string[];
  title: string;
  description: string;
  tip: string;
  icons: SoliteIconName[];
  example: [SoliteIconName, string][];
};

export const packs: Pack[] = [
  {
    slug: "point-of-sale",
    keywords: ["POS", "checkout", "retail"],
    title: "Point of sale",
    description:
      "Build a checkout screen with barcode scanning, discounts, cash handling and receipt printing.",
    tip: "Pair the refund icon with a label like “Refund sale”. On a crowded checkout screen, a receipt and a refund receipt can look alike at 16px.",
    icons: [
      "cash-register",
      "barcode",
      "shopping-cart",
      "discount",
      "coupon",
      "cash-drawer",
      "cash-in",
      "cash-out",
      "receipt",
      "receipt-refund",
      "printer",
      "calculator",
    ],
    example: [
      ["barcode", "Scan item"],
      ["discount", "Apply discount"],
      ["printer", "Print receipt"],
    ],
  },
  {
    slug: "restaurant",
    keywords: ["cafe", "kitchen", "dining"],
    title: "Restaurant & café",
    description:
      "Take a table order, send a ticket to the kitchen and hand off a pickup with matching food and service icons.",
    tip: "Use a table number next to the table icon and a word next to each order state. Staff can still read the ticket on a monochrome kitchen printer.",
    icons: [
      "coffee",
      "tea",
      "bread",
      "bakery",
      "restaurant",
      "table",
      "seating",
      "utensils",
      "chef-hat",
      "cooking-pot",
      "order-check",
      "pickup",
    ],
    example: [
      ["table", "Choose table"],
      ["chef-hat", "Send to kitchen"],
      ["pickup", "Ready for pickup"],
    ],
  },
  {
    slug: "payments",
    keywords: ["payment", "currency"],
    title: "Payments & currency",
    description:
      "Add cash, card and QR payment options, Cambodian riel and US dollar symbols, and clear transaction states.",
    tip: "Pair currency icons with KHR or USD next to the amount. Label pending, successful and failed payments so readers never have to rely on color alone.",
    icons: [
      "qr-code",
      "credit-card",
      "wallet",
      "cash",
      "bank-transfer",
      "currency-exchange",
      "riel",
      "dollar",
      "invoice",
      "payment-pending",
      "payment-check",
      "payment-failed",
    ],
    example: [
      ["cash", "Cash"],
      ["credit-card", "Card"],
      ["qr-code", "Scan QR code"],
    ],
  },
  {
    slug: "inventory",
    keywords: ["shipping", "stock", "logistics"],
    title: "Inventory & delivery",
    description:
      "Track stock from receiving to dispatch with warehouse, package, scanner and delivery icons.",
    tip: "Keep the location next to the warehouse icon and the item count next to the box. A scanner symbol can then mark the action that updates those quantities.",
    icons: [
      "warehouse",
      "inventory",
      "scanner",
      "barcode",
      "box",
      "boxes",
      "package-add",
      "clipboard-check",
      "truck",
      "route",
      "map-pin",
      "delivery",
    ],
    example: [
      ["scanner", "Scan stock"],
      ["package-add", "Receive goods"],
      ["truck", "Dispatch order"],
    ],
  },
];
