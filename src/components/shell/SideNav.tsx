"use client";

import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { MAX_SESSIONS, type FixtureProject, type FixtureSession } from "@/fixtures/shell";
import styles from "./SideNav.module.css";

export type SideNavProps = {
  /** Icons only (the 80 px rail). */
  rail: boolean;
  /** On a narrow window the menu is a drawer and the collapse button is hidden. */
  compact: boolean;
  projects: FixtureProject[];
  sessions: FixtureSession[];
  currentSessionId: string | null;
  closedProjects: ReadonlySet<string>;
  query: string;
  /** The session whose "more" menu is open, to mark its button. */
  menuSessionId: string | null;
  onToggleRail: () => void;
  onNewSession: () => void;
  onSelectSession: (id: string) => void;
  onToggleProject: (id: string) => void;
  onQueryChange: (query: string) => void;
  onOpenSessionMenu: (sessionId: string, anchor: HTMLElement) => void;
};

function LogoMark() {
  return (
    <svg className={styles.logoMark} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0058be" />
      <path d="M9.5 23V9.5L22.5 22.5V9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A footer link that is not built yet: shown, dimmed, and marked "em breve". */
function SoonLink({ icon, label }: { icon: "description" | "delete" | "help"; label: string }) {
  return (
    <button type="button" className={styles.navLink} aria-disabled="true" title={`${label} (em breve)`}>
      <Icon name={icon} />
      <span className={styles.label}>{label}</span>
      <Tag className={`${styles.label} ${styles.soonTag}`}>em breve</Tag>
    </button>
  );
}

export function SideNav(props: SideNavProps) {
  const { rail, compact, projects, sessions, currentSessionId, closedProjects, query, menuSessionId } = props;
  const search = query.trim().toLowerCase();
  const visible = sessions.filter((session) => !search || session.title.toLowerCase().includes(search));

  return (
    <div className={rail ? `${styles.root} ${styles.rail}` : styles.root}>
      <div className={styles.head}>
        <span className={styles.logo} aria-label="NEXO">
          <LogoMark />
          <span className={`${styles.wordmark} ${styles.label}`}>NEXO</span>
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

      <button type="button" className={styles.newButton} aria-label="Nova conversa" onClick={props.onNewSession}>
        <Icon name="add" />
        <span className={styles.label}>Nova conversa</span>
      </button>

      <div className={styles.search}>
        <Icon name="search" />
        <input
          type="search"
          placeholder="Buscar sessões"
          aria-label="Buscar sessões"
          value={query}
          onChange={(event) => props.onQueryChange(event.target.value)}
        />
      </div>

      <div className={styles.sectionRow}>
        <span className={styles.sectionTitle}>Projetos</span>
        <IconButton className={styles.smallBtn} aria-label="Novo projeto (em breve)" aria-disabled="true" title="Novo projeto (em breve)">
          <Icon name="add" />
        </IconButton>
      </div>

      <ul className={styles.list}>
        {projects.map((project) => {
          const mine = visible.filter((session) => session.projectId === project.id);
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
                  {project.example ? (
                    <Tag className={`${styles.label} ${styles.exampleTag}`}>Exemplo</Tag>
                  ) : (
                    <span className={`${styles.count} ${styles.label}`}>{mine.length}</span>
                  )}
                </button>
              </div>
              {closed ? null : (
                <ul className={styles.sessions}>
                  {mine.map((session) => {
                    const active = session.id === currentSessionId;
                    return (
                      <li key={session.id} className={`${styles.row} ${styles.session} ${active ? styles.active : ""}`}>
                        <button
                          type="button"
                          className={`${styles.main} ${styles.sessionMain}`}
                          aria-current={active ? "true" : undefined}
                          title={session.title}
                          onClick={() => props.onSelectSession(session.id)}
                        >
                          <Icon name="chat_bubble" />
                          <span className={`${styles.title} ${styles.label}`}>{session.title}</span>
                          {session.example ? <Tag className={`${styles.label} ${styles.exampleTag}`}>Exemplo</Tag> : null}
                        </button>
                        <button
                          type="button"
                          className={`${styles.more} ${styles.label}`}
                          aria-haspopup="menu"
                          aria-expanded={menuSessionId === session.id}
                          aria-label={`Mais ações para ${session.title}`}
                          onClick={(event) => props.onOpenSessionMenu(session.id, event.currentTarget)}
                        >
                          <Icon name="more_horiz" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
        {visible.length === 0 && sessions.length > 0 ? <li className={`${styles.empty} ${styles.label}`}>Nenhuma sessão encontrada</li> : null}
        {sessions.length === 0 ? <li className={`${styles.empty} ${styles.label}`}>Nenhuma sessão ainda</li> : null}
      </ul>

      <div className={styles.foot}>
        <div className={`${styles.quota} ${styles.label}`}>
          {sessions.length} de {MAX_SESSIONS} sessões
        </div>
        <SoonLink icon="description" label="Instruções" />
        <SoonLink icon="delete" label="Lixeira" />
        <SoonLink icon="help" label="Ajuda" />
      </div>
    </div>
  );
}
