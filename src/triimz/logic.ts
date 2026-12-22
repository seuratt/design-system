import { contrast, mix } from "../color";

export type Status = "pending" | "confirmed" | "completed" | "no_show";
export type Booking = { id: number; staff: string; client: string; service: string; start: number; minutes: number; price: number; status: Status };
export const SERVICES = [{ name: "Classic cut", minutes: 30, price: 16 }, { name: "Skin fade", minutes: 45, price: 20 }, { name: "Cut and beard", minutes: 60, price: 27 }, { name: "Beard trim", minutes: 30, price: 12 }];
export const STAFF = [{ id: "rui", name: "Rui Costa", color: 1, from: 540, to: 1080 }, { id: "ines", name: "Inês Mota", color: 3, from: 540, to: 1020 }, { id: "leo", name: "Leo Dias", color: 4, from: 660, to: 1080 }];
export const DAY = { from: 540, to: 1080 };

export const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** A slot is free when it fits the shift and touches no other booking. A missed booking gives its time back. */
export function isFree(bookings: Booking[], staffId: string, start: number, minutes: number) {
  const staff = STAFF.find((s) => s.id === staffId)!;
  return start >= staff.from && start + minutes <= staff.to && !bookings.some((b) => b.staff === staffId && b.status !== "no_show" && start < b.start + b.minutes && b.start < start + minutes);
}

/** The shop picks any colour. The theme keeps text readable and the button visible on the page. */
export function shopTheme(brand: string, page: string) {
  const onBrand = contrast(brand, "#ffffff") >= contrast(brand, "#141416") ? "#ffffff" : "#141416";
  const towards = contrast(page, "#ffffff") > contrast(page, "#000000") ? "#ffffff" : "#000000";
  let text = brand;
  for (let i = 1; i <= 20 && contrast(text, page) < 4.5; i++) text = mix(brand, towards, i / 20);
  return { brand, onBrand, text, edge: contrast(brand, page) < 3 ? text : "transparent", adjusted: text !== brand };
}
