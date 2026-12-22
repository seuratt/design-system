import { useState } from "react";
import { ChoiceGroup, type Option } from "./ChoiceGroup";

const shipping: readonly Option[] = [
  { id: "pickup", label: "Collect in store", detail: "Ready after 4 pm", price: "Free" },
  { id: "standard", label: "Standard delivery", detail: "3–5 business days", price: "€4" },
  { id: "express", label: "Express delivery", detail: "Next business day", price: "€9" },
];

type Props = { soldOut?: boolean; initial?: string };

export function Delivery({ soldOut = false, initial = "" }: Props) {
  const [id, setId] = useState(initial);
  const [submitted, setSubmitted] = useState(false);

  const options = shipping.map((o) => ({ ...o, unavailable: soldOut && o.id === "express" }));
  // A choice that sells out stops counting as a choice, so it can never be submitted.
  const current = options.find((o) => o.id === id && !o.unavailable);

  return (
    <form
      className="ds-shipping"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        if (!current) event.currentTarget.querySelector<HTMLInputElement>("input:enabled")?.focus();
      }}
    >
      <p className="ds-step">Checkout, step 2</p>
      <ChoiceGroup
        legend="How should we get this to you?"
        options={options}
        value={current?.id}
        onChange={(next) => {
          setId(next);
          setSubmitted(false);
        }}
        error={submitted && !current ? "Choose an available option to continue." : undefined}
      />
      <button type="submit">Continue</button>
      <output>{submitted && current ? `${current.label} · ${current.price}` : ""}</output>
    </form>
  );
}
