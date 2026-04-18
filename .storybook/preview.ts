import type { Preview } from "@storybook/react-vite";
import "../styles/index.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: "light",
      values: [
        { name: "light", value: "oklch(0.99 0.005 240)" },
        { name: "dark", value: "oklch(0.15 0.01 240)" },
      ],
    },
  },
};

export default preview;
