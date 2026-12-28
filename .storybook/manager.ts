import { addons } from "storybook/manager-api";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { themes } from "storybook/theming";

// The theme switch of the toolbar changes the stories and, with this, the Storybook
// itself (sidebar, toolbar and panels), so the whole screen is light or dark together.
addons.register("nexo/theme-sync", (api) => {
  function apply() {
    const dark = api.getGlobals().theme === "dark";
    api.setOptions({ theme: dark ? themes.dark : themes.light });
  }
  api.on(SET_GLOBALS, apply);
  api.on(GLOBALS_UPDATED, apply);
});
