"use client";

import { Logo } from "@/components/brand/Logo";
import { IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import styles from "./SideNav.module.css";
import type { ShellConversation, ShellProject } from "./types";

export type SideNavProps = {
  /** Icons only (the 80 px rail). */
  rail: boolean;
  /** On a narrow window the menu is a drawer and the collapse button is hidden. */
  compact: boolean;
  projects: ShellProject[];
  conversations: ShellConversation[];
  currentConversationId: string | null;
  closedProjects: ReadonlySet<string>;
  query: string;
  onToggleRail: () => void;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onToggleProject: (id: string) => void;
  onQueryChange: (query: string) => void;
};

function ConversationRow({ conversation, active, onSelect }: { conversation: ShellConversation; active: boolean; onSelect: () => void }) {
  return (
    <li className={`${styles.row} ${styles.conversation} ${active ? styles.active : ""}`}>
      <button
        type="button"
        className={`${styles.main} ${styles.conversationMain}`}
        aria-current={active ? "true" : undefined}
        title={conversation.title}
        onClick={onSelect}
      >
        <Icon name="chat_bubble" />
        <span className={`${styles.title} ${styles.label}`}>{conversation.title}</span>
      </button>
    </li>
  );
}

export function SideNav(props: SideNavProps) {
  const { rail, compact, projects, conversations, currentConversationId, closedProjects, query } = props;
  const search = query.trim().toLowerCase();
  const visible = conversations.filter((conversation) => !search || conversation.title.toLowerCase().includes(search));
  const loose = visible.filter((conversation) => conversation.projectId === null);

  return (
    <div className={rail ? `${styles.root} ${styles.rail}` : styles.root}>
      <div className={styles.head}>
        <span className={styles.logo}>
          <span className={styles.label}>
            <Logo layout="horizontal" tone="auto" height={30} />
          </span>
          <span className={styles.railMark}>
            <Logo layout="mark" tone="auto" height={32} />
          </span>
        </span>
        {compact ? null : (
          <IconButton
            aria-label={rail ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!rail}
            onClick={props.onToggleRail}
          >
            <Icon name={rail ? "chevron_right" : "chevron_left"} />
          </IconButton>
        )}
      </div>

      <button type="button" className={styles.newButton} aria-label="Nova conversa" onClick={props.onNewConversation}>
        <Icon name="add" />
        <span className={styles.label}>Nova conversa</span>
      </button>

      <div className={styles.search}>
        <Icon name="search" />
        <input
          type="search"
          placeholder="Buscar conversas"
          aria-label="Buscar conversas"
          value={query}
          onChange={(event) => props.onQueryChange(event.target.value)}
        />
      </div>

      <ul className={styles.list}>
        {loose.length > 0 ? (
          <li className={styles.loose}>
            <ul className={styles.conversations}>
              {loose.map((conversation) => (
                <ConversationRow
                  key={conversation.id}
                  conversation={conversation}
                  active={conversation.id === currentConversationId}
                  onSelect={() => props.onSelectConversation(conversation.id)}
                />
              ))}
            </ul>
          </li>
        ) : null}
        {projects.map((project) => {
          const mine = visible.filter((conversation) => conversation.projectId === project.id);
          if (search && mine.length === 0) return null;
          const closed = !search && closedProjects.has(project.id);
          return (
            <li key={project.id} className={styles.group}>
              <div className={styles.row}>
                <button
                  type="button"
                  className={`${styles.main} ${styles.projectMain}`}
                  aria-expanded={!closed}
                  title={project.name}
                  onClick={() => props.onToggleProject(project.id)}
                >
                  <Icon name={closed ? "chevron_right" : "expand_more"} />
                  <span className={`${styles.title} ${styles.label}`}>{project.name}</span>
                  <span className={`${styles.count} ${styles.label}`}>{mine.length}</span>
                </button>
              </div>
              {closed ? null : (
                <ul className={styles.conversations}>
                  {mine.map((conversation) => (
                    <ConversationRow
                      key={conversation.id}
                      conversation={conversation}
                      active={conversation.id === currentConversationId}
                      onSelect={() => props.onSelectConversation(conversation.id)}
                    />
                  ))}
                </ul>
              )}
            </li>
          );
        })}
        {search && visible.length === 0 ? <li className={`${styles.empty} ${styles.label}`}>Nada encontrado</li> : null}
      </ul>
    </div>
  );
}
