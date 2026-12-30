"use client";

// MIT · https://github.com/Nikola-Limpet/solite-icons
import { useId } from "react";
import {
  BankTransferIcon,
  CashIcon,
  CreditCardIcon,
  PaymentCheckIcon,
  PaymentFailedIcon,
  PaymentPendingIcon,
  QrCodeIcon,
  WalletIcon,
} from "solite-icons";
import { Badge } from "@/components/ui/badge";
import { Field, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const paymentOptions = {
  cash: { label: "Cash", Icon: CashIcon },
  card: { label: "Card", Icon: CreditCardIcon },
  qr: { label: "QR code", Icon: QrCodeIcon },
  transfer: { label: "Bank transfer", Icon: BankTransferIcon },
  wallet: { label: "Wallet", Icon: WalletIcon },
};

export type PaymentMethod = keyof typeof paymentOptions;

type PickerProps = {
  readonly name?: string;
  readonly legend?: string;
  readonly methods?: readonly PaymentMethod[];
  readonly labels?: Partial<Record<PaymentMethod, string>>;
  readonly value?: PaymentMethod;
  readonly defaultValue?: PaymentMethod;
  readonly onValueChange?: (method: PaymentMethod) => void;
  readonly disabled?: boolean;
  readonly required?: boolean;
};

export function PaymentMethodPicker({
  name = "paymentMethod",
  legend = "Payment method",
  methods = ["cash", "card", "qr", "transfer"],
  labels,
  value,
  defaultValue,
  onValueChange,
  disabled,
  required,
}: PickerProps) {
  const id = useId();
  const options = [...new Set(methods)];
  return (
    <FieldSet>
      <FieldLegend id={id}>{legend}</FieldLegend>
      <RadioGroup
        aria-labelledby={id}
        name={name}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        required={required}
        onValueChange={(next) => {
          const method = options.find((option) => option === next);
          if (method) onValueChange?.(method);
        }}
      >
        {options.map((method) => {
          const { label, Icon } = paymentOptions[method];
          const inputId = id + "-" + method;
          const labelId = inputId + "-label";
          return (
            <FieldLabel key={method} htmlFor={inputId}>
              <Field orientation="horizontal" data-disabled={disabled}>
                <Icon aria-hidden="true" size={20} />
                <FieldTitle id={labelId}>{labels?.[method] ?? label}</FieldTitle>
                <RadioGroupItem
                  id={inputId}
                  aria-labelledby={labelId}
                  value={method}
                  className="ms-auto"
                />
              </Field>
            </FieldLabel>
          );
        })}
      </RadioGroup>
    </FieldSet>
  );
}

const paymentStates = {
  pending: { Icon: PaymentPendingIcon, label: "Payment pending", variant: "secondary" },
  paid: { Icon: PaymentCheckIcon, label: "Payment received", variant: "outline" },
  failed: { Icon: PaymentFailedIcon, label: "Payment failed", variant: "default" },
} as const;

export type PaymentStatus = keyof typeof paymentStates;

export function PaymentStatusBadge({
  status,
  label,
}: {
  readonly status: PaymentStatus;
  readonly label?: string;
}) {
  const state = paymentStates[status];
  return (
    <output aria-atomic="true">
      <Badge variant={state.variant}>
        <state.Icon data-icon="inline-start" aria-hidden="true" />
        {label ?? state.label}
      </Badge>
    </output>
  );
}
