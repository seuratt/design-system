import { expect, test } from "vitest";
import { contrast } from "../src/color";
import { analyse, euro } from "../src/torqo/logic";
import { isFree, shopTheme, type Booking } from "../src/triimz/logic";

test("the most a stand can pay leaves exactly the profit it asked for", () => {
  const deal = { asking: 0, repairs: 1000, discount: 5, margin: 1200 };
  const { max } = analyse(deal);
  expect(Math.abs(analyse({ ...deal, asking: max }).profit - 1200)).toBeLessThanOrEqual(1);
  expect(analyse({ ...deal, asking: max }).verdict).toBe("buy");
  expect(analyse({ ...deal, asking: max + 1 }).verdict).toBe("negotiate");
});
test("the breakdown adds up", () => {
  const r = analyse({ asking: 8000, repairs: 750, discount: 7, margin: 900 });
  expect(r.sale - 750 - 900 - r.vat).toBe(r.max);
});
test("the most to pay never goes below zero", () => expect(analyse({ asking: 5000, repairs: 9000, discount: 15, margin: 4000 }).max).toBe(0));
test("money is easy to read", () => { expect(euro(10900)).toBe("€10,900"); expect(euro(-545)).toBe("−€545"); });

const booking: Booking = { id: 1, staff: "rui", client: "A", service: "Skin fade", start: 600, minutes: 45, price: 20, status: "confirmed" };
test("bookings can touch but not overlap", () => {
  expect(isFree([booking], "rui", 645, 30)).toBe(true);
  expect(isFree([booking], "rui", 630, 30)).toBe(false);
  expect(isFree([booking], "rui", 570, 45)).toBe(false);
  expect(isFree([booking], "ines", 600, 30)).toBe(true);
});
test("nothing is booked outside the shift", () => { expect(isFree([], "leo", 630, 30)).toBe(false); expect(isFree([], "ines", 1000, 45)).toBe(false); });
test("a missed booking gives its time back", () => expect(isFree([{ ...booking, status: "no_show" }], "rui", 600, 45)).toBe(true));

test.each(["#ffffff", "#212121"])("any shop colour stays readable on %s", (page) => {
  for (let i = 0; i < 512; i++) {
    const hex = "#" + [i & 7, (i >> 3) & 7, i >> 6].map((v) => Math.round((v / 7) * 255).toString(16).padStart(2, "0")).join("");
    const t = shopTheme(hex, page);
    expect(contrast(t.text, page), `${hex} as text`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.onBrand, hex), `text on ${hex}`).toBeGreaterThanOrEqual(4.2);
    expect(Math.max(contrast(hex, page), t.edge === "transparent" ? 0 : contrast(t.edge, page)), `${hex} button`).toBeGreaterThanOrEqual(3);
  }
});
