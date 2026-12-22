import { useId } from "react";
import "./tokens.css";

export type Option = {
  id: string;
  label: string;
  detail: string;
  price: string;
  unavailable?: boolean;
};

type Props = {
  legend: string;
  options: readonly Option[];
  value?: string;
  onChange: (id: string) => void;
  error?: string;
};

export function ChoiceGroup({ legend, options, value, onChange, error }: Props) {
  const name = useId();
  const errorId = `${name}-error`;

  return (
    <fieldset className="ds-group" aria-describedby={error ? errorId : undefined}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label className="ds-option" key={option.id}>
          <input
            type="radio"
            name={name}
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
            disabled={option.unavailable}
          />
          <span>
            <strong>{option.label}</strong>
            <small>{option.unavailable ? "Unavailable" : option.detail}</small>
          </span>
          <span>{option.price}</span>
        </label>
      ))}
      {error && (
        <p role="alert" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
