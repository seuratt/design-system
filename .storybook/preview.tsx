import type { Preview } from "@storybook/react-vite";
import "@fontsource-variable/inter";
import "@fontsource-variable/dm-sans";
import "../src/tokens.css";
import "../src/ui/ui.css";

const choice = (title: string, items: string[]) => ({ toolbar: { title, items, dynamicTitle: true } });

const preview: Preview = {
  globalTypes: { system: choice("System", ["soji", "triimz", "torqo"]), theme: choice("Theme", ["light", "dark"]) },
  initialGlobals: { system: "soji", theme: "dark" },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, { globals, parameters }) => (
      <div data-system={parameters.system ?? globals.system} data-theme={globals.theme} style={{ background: "var(--bg)", minHeight: "100vh", ...(parameters.screen ? { container: "screen / inline-size", height: "100vh" } : { padding: 32 }) }}>
        {parameters.screen ? <Story /> : <div style={{ maxWidth: 460 }}><Story /></div>}
      </div>
    ),
  ],
};
export default preview;
