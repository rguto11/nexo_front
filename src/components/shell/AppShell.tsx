"use client";

import { useCallback, useState, type ReactNode } from "react";

import { accountFor, PROJECTS, SESSIONS } from "@/fixtures/shell";
import type { Role } from "@/lib/api/types";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { AccountMenu } from "./AccountMenu";
import styles from "./AppShell.module.css";
import { Placeholder } from "./Placeholder";
import { SessionMenu } from "./SessionMenu";
import { SettingsPanel } from "./SettingsPanel";
import { SideNav } from "./SideNav";
import { TopBar } from "./TopBar";

export type AppShellProps = {
  /** Which area is open: the product (`app`) or the account owner's administration (`admin`). */
  area: "app" | "admin";
  role: Role;
  onLogout: () => void;
  /** Force the narrow (phone-sized) layout. Used by Storybook; real windows follow their own width. */
  narrow?: boolean;
  /** What goes in the main area (the chat, later). Empty shows a placeholder. */
  children?: ReactNode;
};

type OpenMenu = { kind: "account" | "settings" | "session"; anchor: HTMLElement; sessionId?: string };

// Same breakpoint as the approved poc-v2: at or below it the left menu becomes a drawer.
const NARROW_WINDOW = "(max-width: 760px)";

/**
 * The frame of the app: left menu, top bar and main area. In slice 0 the menu
 * shows fixed examples (projects and sessions are saved only from F1) and the
 * main area is a placeholder, until the chat is built.
 */
export function AppShell({ area, role, onLogout, narrow = false, children }: AppShellProps) {
  const compact = useMediaQuery(NARROW_WINDOW) || narrow;
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [closedProjects, setClosedProjects] = useState<ReadonlySet<string>>(() => new Set());
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<OpenMenu | null>(null);

  const rail = navCollapsed && !compact;
  const current = SESSIONS.find((session) => session.id === currentId) ?? null;
  const project = current ? (PROJECTS.find((item) => item.id === current.projectId) ?? null) : null;
  const account = accountFor(role);

  const closeMenu = useCallback(() => setMenu(null), []);

  function toggleProject(id: string) {
    setClosedProjects((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className={styles.app} data-compact={compact} data-rail={rail} data-narrow={narrow}>
      <aside className={navOpen ? `${styles.nav} ${styles.open}` : styles.nav} aria-label="Menu principal">
        <SideNav
          rail={rail}
          compact={compact}
          projects={PROJECTS}
          sessions={SESSIONS}
          currentSessionId={currentId}
          closedProjects={closedProjects}
          query={query}
          menuSessionId={menu?.kind === "session" ? (menu.sessionId ?? null) : null}
          onToggleRail={() => setNavCollapsed((value) => !value)}
          onNewSession={() => {
            setCurrentId(null);
            setNavOpen(false);
          }}
          onSelectSession={(id) => {
            setCurrentId(id);
            setNavOpen(false);
          }}
          onToggleProject={toggleProject}
          onQueryChange={setQuery}
          onOpenSessionMenu={(sessionId, anchor) =>
            setMenu((open) => (open?.kind === "session" && open.anchor === anchor ? null : { kind: "session", anchor, sessionId }))
          }
        />
      </aside>

      <header className={styles.topbar}>
        <TopBar
          projectName={project?.name ?? null}
          sessionTitle={current?.title ?? "Nova conversa"}
          compact={compact}
          accountLabel={account.name}
          settingsOpen={menu?.kind === "settings"}
          accountOpen={menu?.kind === "account"}
          onOpenNav={() => setNavOpen((value) => !value)}
          onOpenSettings={(anchor) => setMenu((open) => (open?.kind === "settings" ? null : { kind: "settings", anchor }))}
          onOpenAccount={(anchor) => setMenu((open) => (open?.kind === "account" ? null : { kind: "account", anchor }))}
        />
      </header>

      <main className={styles.main}>
        {children ?? <Placeholder area={area} />}
      </main>

      {compact && navOpen ? <div className={styles.scrim} onClick={() => setNavOpen(false)} aria-hidden="true" /> : null}

      {menu?.kind === "account" ? (
        <AccountMenu
          anchor={menu.anchor}
          role={role}
          area={area}
          name={account.name}
          detail={account.detail}
          onClose={closeMenu}
          onLogout={() => {
            closeMenu();
            onLogout();
          }}
        />
      ) : null}
      {menu?.kind === "settings" ? <SettingsPanel anchor={menu.anchor} onClose={closeMenu} /> : null}
      {menu?.kind === "session" ? <SessionMenu anchor={menu.anchor} onClose={closeMenu} /> : null}
    </div>
  );
}
