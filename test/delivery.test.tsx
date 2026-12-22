// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest";
import { cleanup,render,screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { Delivery } from "../src/Delivery";

afterEach(cleanup);
test("moves focus back to the group on error and clears stale feedback",async()=>{
 const user=userEvent.setup();
 render(<Delivery/>);
 await user.click(screen.getByRole("button"));
 expect(screen.getByRole("alert")).toBeTruthy();
 expect(document.activeElement).toBe(screen.getAllByRole("radio")[0]);
 await user.keyboard(" ");
 expect(screen.queryByRole("alert")).toBeNull();
});
test("keyboard users can change the selection",async()=>{
 const user=userEvent.setup();
 render(<Delivery initial="pickup"/>);
 await user.tab();
 await user.keyboard("{ArrowDown}");
 expect(screen.getByRole("radio",{name:/Standard/,checked:true})).toBeTruthy();
 await user.click(screen.getByRole("button"));
 expect(screen.getByRole("status").textContent).toContain("€4");
});
test("an unavailable choice cannot be submitted",async()=>{
 const user=userEvent.setup();
 render(<Delivery initial="express" soldOut/>);
 await user.click(screen.getByRole("button"));
 expect(screen.getByRole("alert")).toBeTruthy();
 expect(screen.getByRole("status").textContent).toBe("");
});
test("no automated accessibility violations in the initial form",async()=>{
 const {container}=render(<Delivery/>);
 // jsdom has no layout or canvas. Check contrast in a browser separately.
 const result=await axe.run(container,{rules:{"color-contrast":{enabled:false}}});
 expect(result.violations.map(v=>v.id)).toEqual([]);
});
