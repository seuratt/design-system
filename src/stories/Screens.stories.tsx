import type { Meta, StoryObj } from "@storybook/react-vite";
import { Soji } from "../soji/Soji";
import { Torqo } from "../torqo/Torqo";
import { Triimz } from "../triimz/Triimz";

export default { title: "Screens", parameters: { screen: true } } satisfies Meta;
type Story = StoryObj;
export const SojiToday: Story = { parameters: { system: "soji" }, render: () => <Soji initialView="today" /> };
export const SojiJobs: Story = { parameters: { system: "soji" }, render: () => <Soji /> };
export const SojiApplications: Story = { parameters: { system: "soji" }, render: () => <Soji initialView="applications" /> };
export const TriimzAgenda: Story = { parameters: { system: "triimz" }, render: () => <Triimz /> };
export const TriimzBrand: Story = { parameters: { system: "triimz" }, render: (_, { globals }) => <Triimz initialView="brand" theme={globals.theme} /> };
export const TorqoAnalysis: Story = { parameters: { system: "torqo" }, render: () => <Torqo /> };
export const TorqoLeads: Story = { parameters: { system: "torqo" }, render: () => <Torqo initialView="leads" /> };
export const TorqoStock: Story = { parameters: { system: "torqo" }, render: () => <Torqo initialView="stock" /> };
