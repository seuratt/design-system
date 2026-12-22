import type { Meta, StoryObj } from "@storybook/react-vite";
import {Delivery} from "./Delivery";

const meta = { title:"Checkout/Delivery", component:Delivery } satisfies Meta<typeof Delivery>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Choose: Story = {};
export const Selected: Story = {args:{initial:"standard"}};
export const ExpressUnavailable: Story = {args:{initial:"express",soldOut:true}};
