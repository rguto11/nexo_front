import { DocsContainer } from "@storybook/addon-docs/blocks";
import { themes } from "storybook/theming";
import type { ComponentProps } from "react";

import { useTheme } from "../src/lib/theme/useTheme";

/**
 * The Docs pages have their own Storybook theme, which is always light unless told otherwise.
 * This makes them follow the same theme as the stories: the app theme (`<html data-theme>`),
 * the one the toolbar switch sets.
 */
export function ThemedDocsContainer(props: ComponentProps<typeof DocsContainer>) {
  const { theme } = useTheme();
  return <DocsContainer {...props} theme={theme === "dark" ? themes.dark : themes.light} />;
}
