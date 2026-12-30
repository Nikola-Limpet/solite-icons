import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  PaymentMethodPicker,
  PaymentStatusBadge,
  type PaymentMethod,
  type PaymentStatus,
} from "@/components/solite-payments";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import "./index.css";

const states = ["pending", "paid", "failed"] as const;

function App() {
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [status, setStatus] = useState<PaymentStatus>("pending");
  return (
    <main className="mx-auto flex max-w-lg flex-col gap-6 p-6">
      <header className="grid gap-1">
        <h1 className="text-xl font-semibold">Checkout preview</h1>
        <p className="text-sm text-muted-foreground">Demo only. No payments are processed.</p>
      </header>
      <form className="flex flex-col gap-6" onSubmit={(event) => event.preventDefault()}>
        <PaymentMethodPicker
          value={method}
          onValueChange={(next) => {
            setMethod(next);
            setStatus("pending");
          }}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-muted-foreground">Order #024</span>
          <PaymentStatusBadge status={status} />
        </div>
      </form>
      <FieldSet>
        <FieldLegend id="preview-label">Simulate a payment state</FieldLegend>
        <RadioGroup
          aria-labelledby="preview-label"
          value={status}
          onValueChange={(value) => {
            const next = states.find((state) => state === value);
            if (next) setStatus(next);
          }}
        >
          {states.map((state) => (
            <Field key={state} orientation="horizontal">
              <RadioGroupItem id={state} value={state} aria-labelledby={state + "-label"} />
              <FieldLabel id={state + "-label"} htmlFor={state}>
                {state[0].toUpperCase() + state.slice(1)}
              </FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      </FieldSet>
      <a className="text-sm underline" href="https://solite-icons.nikola33.dev/payment-methods/">
        Solite Icons · Component guide
      </a>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
