/**
 * Theme persistence shared by the app and Storybook.
 *
 * The theme is the `data-theme="dark"` attribute on <html>; the dark values of
 * the design tokens override the light ones (see src/styles/tokens.css).
 */

export const THEME_STORAGE_KEY = "nexo.theme";

/**
 * Runs in <head> before the first paint, so a user who chose the dark theme
 * does not see a white flash while the page loads. Kept as a plain string
 * because it executes before React exists.
 */
export const themeInitScript = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark"){document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();`;
