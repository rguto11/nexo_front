"use client";

import { Icon } from "@/components/ui/Icon";
import { MenuItem, MenuLink, MenuSeparator, Popover } from "@/components/ui/Popover";
import type { Role } from "@/lib/api/types";
import styles from "./AccountMenu.module.css";

export type AccountMenuProps = {
  anchor: HTMLElement;
  role: Role;
  /** Which area is open. The account owner gets a link to the other one. */
  area: "app" | "admin";
  name: string;
  detail: string;
  onClose: () => void;
  onLogout: () => void;
};

export function AccountMenu({ anchor, role, area, name, detail, onClose, onLogout }: AccountMenuProps) {
  return (
    <Popover anchor={anchor} onClose={onClose} label="Menu da conta" align="right">
      <div className={styles.head}>
        <span className={styles.avatar}>
          <Icon name="person" />
        </span>
        <div className={styles.id}>
          <strong>{name}</strong>
          <span>{detail}</span>
        </div>
      </div>
      <MenuSeparator />
      {role === "admin" ? (
        area === "app" ? (
          <MenuLink icon="shield" label="Administração" href="/admin" />
        ) : (
          <MenuLink icon="chat_bubble" label="Abrir o NEXO" href="/app" />
        )
      ) : null}
      <MenuItem icon="logout" label="Sair" onClick={onLogout} />
    </Popover>
  );
}
