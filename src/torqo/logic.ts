export type Deal = { asking: number; repairs: number; discount: number; margin: number };
/** Asking prices of similar cars. Fictional. */
export const MARKET = [8950, 9600, 9900, 10400, 10700, 10900, 11200, 11900, 12300, 12900, 13800];
const VAT = 0.23;

export const quantile = (sorted: number[], q: number) => {
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  return sorted[lo] + ((sorted[lo + 1] ?? sorted[lo]) - sorted[lo]) * (i - lo);
};

/** Works back from the likely sale price to the most the stand can pay.
    VAT applies to the gap between sale and purchase, so profit and repairs both carry it. */
export function analyse({ asking, repairs, discount, margin }: Deal) {
  const median = quantile(MARKET, 0.5);
  const sale = Math.round(median * (1 - discount / 100));
  const vat = Math.round((margin + repairs) * VAT);
  const max = Math.max(0, sale - repairs - margin - vat);
  const profit = Math.round((sale - asking) / (1 + VAT) - repairs);
  const verdict = asking <= max ? "buy" : asking <= max * 1.08 ? "negotiate" : "pass";
  return { median, sale, vat, max, profit, verdict } as const;
}

export const euro = (n: number) => `${n < 0 ? "−" : ""}€${Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, ",")}`;
