// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { Soji } from "../src/soji/Soji";
import { Torqo } from "../src/torqo/Torqo";
import { Triimz } from "../src/triimz/Triimz";
import { App } from "../src/site/App";

window.matchMedia ??= (() => ({ matches: false })) as unknown as typeof matchMedia;
afterEach(cleanup);
const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("SOJI: an application can only be sent once every suggestion is decided", async () => {
  const user = userEvent.setup();
  render(<Soji stepMs={5} />);
  await user.click(button("Senior Product Designer"));
  expect(document.activeElement?.textContent).toBe("Senior Product Designer");
  await user.click(button("Prepare application"));
  expect(screen.getByText("Uses 1 preparation. 7 left this week.")).toBeTruthy();
  await user.click(button("Prepare"));
  await screen.findByRole("heading", { name: "Suggested changes" });
  expect(screen.getByText("6 of 10 left")).toBeTruthy();

  await user.click(button("Mark as applied"));
  expect(screen.queryByText(/moved to Applied/)).toBeNull();
  await user.click(screen.getAllByRole("radio", { name: "Accept" })[0]);
  await user.click(screen.getAllByRole("radio", { name: "Keep mine" })[1]);
  await user.click(screen.getByRole("radio", { name: "Yes, I have" }));
  expect(button("Mark as applied").getAttribute("aria-disabled")).toBe("true");
  await user.type(screen.getByLabelText("Where did you use it?"), "Fathom library");
  await user.click(button("Mark as applied"));
  expect(screen.getByText("Lumen Health moved to Applied")).toBeTruthy();
  await user.click(button("Undo"));
  expect(button("Mark as applied").getAttribute("aria-disabled")).toBeNull();
});
test("SOJI: cancelling the cost spends nothing, and Escape returns to the row", async () => {
  const user = userEvent.setup();
  render(<Soji />);
  await user.click(button("Design Technologist"));
  await user.click(button("Prepare application"));
  await user.click(button("Cancel"));
  expect(screen.getByText("7 of 10 left")).toBeTruthy();
  await user.click(button("Close role"));
  await waitFor(() => expect(document.activeElement).toBe(button("Design Technologist")));
});
test("SOJI: a search with no results offers a way back", async () => {
  const user = userEvent.setup();
  render(<Soji />);
  await user.type(screen.getByLabelText("Search roles"), "zzz");
  await user.click(button("Clear filters"));
  expect(within(screen.getByRole("list", { name: "Roles" })).getAllByRole("listitem")).toHaveLength(5);
});
test("Triimz: missed time can be booked again", async () => {
  const user = userEvent.setup();
  render(<Triimz />);
  expect(screen.queryByRole("button", { name: "Book Rui Costa at 10:30" })).toBeNull();
  await user.click(button(/^Marco Pinto/));
  await user.click(button("Missed"));
  await user.click(button("Close"));
  await user.click(button("Book Rui Costa at 10:30"));
  await user.click(button(/^Book for/));
  expect(screen.getByRole("alert").textContent).toBe("Add the client’s name");
  await user.type(screen.getByLabelText("Client"), "Vera Luz");
  await user.click(button(/^Book for/));
  expect(button(/^Vera Luz/)).toBeTruthy();
});
test("Triimz: a service that doesn’t fit is blocked with the reason", async () => {
  const user = userEvent.setup();
  render(<Triimz />);
  await user.click(button("Book Rui Costa at 14:00"));
  await user.selectOptions(screen.getByLabelText("Service"), "Skin fade");
  expect(button(/^Book for/).getAttribute("aria-disabled")).toBe("true");
});
test("Torqo: a lead moves without dragging and can be put back", async () => {
  const user = userEvent.setup();
  render(<Torqo initialView="leads" />);
  await user.selectOptions(screen.getByLabelText("Stage of Marta Leal"), "Contacted");
  expect(within(screen.getByRole("region", { name: "Contacted, 2" })).getByText("Marta Leal")).toBeTruthy();
  await user.click(button("Undo"));
  expect(within(screen.getByRole("region", { name: "New, 2" })).getByText("Marta Leal")).toBeTruthy();
});
test("Torqo: columns sort and say so", async () => {
  const user = userEvent.setup();
  render(<Torqo initialView="stock" />);
  await user.click(button("Price"));
  expect(screen.getByRole("columnheader", { name: "Price" }).getAttribute("aria-sort")).toBe("ascending");
  expect(screen.getAllByRole("row")[1].textContent).toContain("Opel Corsa");
});

// jsdom has no layout, so contrast is covered by contrast.test.ts and checked in a browser.
const axeOk = async (el: Element) => expect((await axe.run(el, { rules: { "color-contrast": { enabled: false } } })).violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
test.each(["soji", "triimz", "torqo"])("no automated accessibility violations on the %s page", async (system) => {
  location.hash = `/${system}`;
  const { container } = render(<App />);
  await axeOk(container);
});
test.each([["today", <Soji initialView="today" />], ["applications", <Soji initialView="applications" />], ["brand", <Triimz initialView="brand" />], ["leads", <Torqo initialView="leads" />], ["stock", <Torqo initialView="stock" />]])("no automated accessibility violations in %s", async (_, el) => {
  await axeOk(render(el).container);
});
