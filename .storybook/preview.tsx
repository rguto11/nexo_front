import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/nextjs-vite";

import "../src/styles/tokens.css";
import "../src/app/globals.css";
import { ThemedDocsContainer } from "./ThemedDocsContainer";

export default definePreview({
  addons: [addonA11y(), addonDocs()],

  // The toolbar switch changes the same <html data-theme> attribute the app uses,
  // so every story can be checked in the light and the dark theme.
  globalTypes: {
    theme: {
      description: "Tema",
      toolbar: {
        title: "Tema",
        icon: "circlehollow",
        dynamicTitle: true,
        items: [
          { value: "light", title: "Claro" },
          { value: "dark", title: "Escuro" },
        ],
      },
    },
  },
  initialGlobals: { theme: "light" },

  decorators: [
    (Story, context) => {
      document.documentElement.setAttribute("data-theme", context.globals.theme === "dark" ? "dark" : "light");
      return <Story />;
    },
  ],

  parameters: {
    docs: { container: ThemedDocsContainer },
    layout: "fullscreen",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
