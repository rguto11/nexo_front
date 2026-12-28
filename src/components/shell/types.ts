/**
 * What the left menu shows. In the app these come from the server (saved in F1);
 * until then the real app passes none and the menu is empty. The stories use
 * `src/fixtures/shell.ts` to draw a menu with content.
 */
export type ShellProject = { id: string; name: string };

/** A conversation. `projectId` is `null` when it is not inside a project. */
export type ShellConversation = { id: string; title: string; projectId: string | null };
