import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Inbox, Sparkles } from "lucide-react";
import { Button, ChangeCard, Chip, CostConfirm, EmptyState, List, MatchRing, Row, RowIcon, Segmented, Skeleton, StepProgress, Switch, TextField } from "../ui";

export default { title: "Components" } satisfies Meta;
type Story = StoryObj;
const row = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" } as const;
const steps = ["Reading the role", "Comparing it with your CV", "Writing suggestions"];

export const Buttons: Story = { render: () => <div style={row}><Button variant="primary">Save</Button><Button>Cancel</Button><Button variant="ghost">Not now</Button><Button variant="danger">Delete</Button></div> };
export const ButtonLoading: Story = { render: () => <Button variant="primary" loading>Save</Button> };
export const ButtonBlocked: Story = { render: () => <Button variant="primary" disabledReason="Two suggestions left to review">Send</Button> };
export const Rows: Story = { render: () => <List label="Roles"><Row title="Product Designer" meta="Lumen Health · Portugal" leading={<RowIcon tone="accent"><Sparkles /></RowIcon>} trailing={<MatchRing score={92} />} onClick={() => {}} /><Row title="A very long title that has to be cut off before it reaches the score" meta="Orchard · Spain" trailing={<MatchRing score={61} />} onClick={() => {}} /></List> };
export const Status: Story = { render: () => <div style={row}><Chip>Draft</Chip><Chip tone="accent">New</Chip><Chip tone="ok">Confirmed</Chip><Chip tone="warn">To confirm</Chip><Chip tone="danger">Missed</Chip></div> };
export const Match: Story = { render: () => <div style={row}>{[92, 78, 61, null].map((s) => <MatchRing key={s} score={s} size="md" />)}</div> };
export const FieldWithError: Story = { render: () => <TextField label="Email" defaultValue="ana@example" error="Add the end of the address, like .com" /> };
export const Choice: Story = { render: function Choice() { const [v, set] = useState("week"); return <Segmented label="Period" value={v} onChange={set} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }]} />; } };
export const Toggle: Story = { render: function Toggle() { const [on, set] = useState(true); return <Switch label="Weekly summary" hint="Every Monday morning" checked={on} onChange={set} />; } };
export const AiCost: Story = { render: () => <CostConfirm title="Prepare this application" cost="Uses 1 preparation. 7 left this week." action="Prepare" onConfirm={() => {}} onCancel={() => {}}>Compares the role with your CV and suggests changes.</CostConfirm> };
export const AiProgress: Story = { render: () => <StepProgress steps={steps} current={1} /> };
export const AiSuggestion: Story = { render: function AiSuggestion() { const [d, set] = useState<"accept" | "decline" | null>(null); return <ChangeCard decision={d} onDecide={set} change={{ id: "a", title: "Harbor, 2020 to 2022", before: "Worked on the design system.", after: "Maintained the component library used by four product teams.", why: "The team count comes from your profile." }} />; } };
export const Loading: Story = { render: () => <Skeleton /> };
export const Empty: Story = { render: () => <EmptyState icon={<Inbox size={36} />} title="Nothing here yet" action={<Button variant="primary">Add the first one</Button>}>New items show up here.</EmptyState> };
