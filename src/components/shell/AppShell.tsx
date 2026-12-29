"use client";

import { useCallback, useState, type ReactNode } from "react";

import type { Role } from "@/lib/api/types";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { accountFor } from "./account";
import { AccountMenu } from "./AccountMenu";
import { ADMIN_PAGES, AdminNav, type AdminPage } from "./AdminNav";
import styles from "./AppShell.module.css";
import { Placeholder } from "./Placeholder";
import { SettingsPanel } from "./SettingsPanel";
import { SideNav } from "./SideNav";
import { TopBar } from "./TopBar";
import type { ShellConversation, ShellProject } from "./types";

export type AppShellProps = {
  /** Which area is open: the product (`app`) or the account owner's administration (`admin`). */
  area: "app" | "admin";
  role: Role;
  onLogout: () => void;
  /** Projects and conversations of the left menu. Empty until they are saved (F1). */
  projects?: ShellProject[];
  conversations?: ShellConversation[];
  /** Force the narrow (phone-sized) layout. Used by Storybook; real windows follow their own width. */
  narrow?: boolean;
  /** What goes in the main area of the product (the chat, later). Empty shows a placeholder. */
  children?: ReactNode;
  /** What goes in the main area of the administration, by page. Missing shows a placeholder. */
  adminContent?: (page: AdminPage) => ReactNode;
  /** The administration page that opens first. */
  initialAdminPage?: AdminPage;
  /** "Nova conversa" was clicked: whoever owns the chat starts it over. */
  onNewConversation?: () => void;
};

type OpenMenu = { kind: "account" | "settings"; anchor: HTMLElement };

// Same breakpoint as the approved poc-v2: at or below it the left menu becomes a drawer.
const NARROW_WINDOW = "(max-width: 760px)";

/**
 * The frame of the app: left menu, top bar and main area. The product has the
 * conversations menu; the administration has its own menu. Each area's content
 * is passed in, and until it exists the main area shows a placeholder.
 */
export function AppShell({
  area,
  role,
  onLogout,
  projects = [],
  conversations = [],
  narrow = false,
  children,
  adminContent,
  initialAdminPage = "overview",
  onNewConversation,
}: AppShellProps) {
  const compact = useMediaQuery(NARROW_WINDOW) || narrow;
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [adminPage, setAdminPage] = useState<AdminPage>(initialAdminPage);
  const [closedProjects, setClosedProjects] = useState<ReadonlySet<string>>(() => new Set());
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<OpenMenu | null>(null);

  const rail = navCollapsed && !compact;
  const current = conversations.find((conversation) => conversation.id === currentId) ?? null;
  const project = current ? (projects.find((item) => item.id === current.projectId) ?? null) : null;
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

  const adminLabel = ADMIN_PAGES.find((item) => item.id === adminPage)?.label ?? "";

  return (
    <div className={styles.app} data-compact={compact} data-rail={rail} data-narrow={narrow}>
      <aside className={navOpen ? `${styles.nav} ${styles.open}` : styles.nav} aria-label="Menu principal">
        {area === "admin" ? (
          <AdminNav
            rail={rail}
            compact={compact}
            page={adminPage}
            onToggleRail={() => setNavCollapsed((value) => !value)}
            onNavigate={(page) => {
              setAdminPage(page);
              setNavOpen(false);
            }}
          />
        ) : (
          <SideNav
            rail={rail}
            compact={compact}
            projects={projects}
            conversations={conversations}
            currentConversationId={currentId}
            closedProjects={closedProjects}
            query={query}
            onToggleRail={() => setNavCollapsed((value) => !value)}
            onNewConversation={() => {
              setCurrentId(null);
              setNavOpen(false);
              onNewConversation?.();
            }}
            onSelectConversation={(id) => {
              setCurrentId(id);
              setNavOpen(false);
            }}
            onToggleProject={toggleProject}
            onQueryChange={setQuery}
          />
        )}
      </aside>

      <header className={styles.topbar}>
        <TopBar
          parent={area === "admin" ? "Administração" : (project?.name ?? null)}
          title={area === "admin" ? adminLabel : (current?.title ?? "Nova conversa")}
          dot={area === "app"}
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
        {(area === "admin" ? adminContent?.(adminPage) : children) ?? <Placeholder area={area} />}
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
    </div>
  );
}
