"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Icon, type IconName } from "./Icon";
import { Tag } from "./Tag";
import styles from "./Popover.module.css";

type PopoverProps = {
  /** The element the popover hangs from (a button). It is also where focus returns on close. */
  anchor: HTMLElement;
  onClose: () => void;
  /** Accessible name of the popover. */
  label: string;
  role?: "menu" | "dialog";
  align?: "left" | "right";
  /** The settings panel is wider than a plain menu. */
  wide?: boolean;
  children: ReactNode;
};

const FOCUSABLE_ITEMS = '[role="menuitem"]:not([aria-disabled="true"]), button:not([disabled]), input';

/**
 * A floating panel placed next to its anchor. Closes on outside click and Escape,
 * moves focus inside when it opens, and lets arrow keys walk through menu items.
 *
 * It is rendered in a portal on <body>: the top bar uses `backdrop-filter`,
 * which would otherwise make `position: fixed` relative to the bar.
 */
export function Popover({ anchor, onClose, label, role = "menu", align = "right", wide = false, children }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Place the panel under the anchor, flipping above it when there is no room.
  // The position is written straight to the element (no state), so a resize
  // repositions it without another React render.
  useLayoutEffect(() => {
    function place() {
      const panel = ref.current;
      if (!panel) return;
      const box = anchor.getBoundingClientRect();
      const left = align === "left" ? box.left : box.right - panel.offsetWidth;
      let top = box.bottom + 6;
      if (top + panel.offsetHeight > window.innerHeight - 8) {
        top = Math.max(8, box.top - panel.offsetHeight - 6);
      }
      panel.style.left = `${Math.max(8, Math.min(left, window.innerWidth - panel.offsetWidth - 8))}px`;
      panel.style.top = `${top}px`;
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [anchor, align]);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>(FOCUSABLE_ITEMS)?.focus();

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (ref.current?.contains(target) || anchor.contains(target)) return;
      onClose();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        anchor.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anchor, onClose]);

  function onPanelKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    items[(current + step + items.length) % items.length].focus();
    event.preventDefault();
  }

  return createPortal(
    <div
      ref={ref}
      className={wide ? `${styles.pop} ${styles.wide}` : styles.pop}
      role={role}
      aria-label={label}
      onKeyDown={onPanelKeyDown}
    >
      {children}
    </div>,
    document.body,
  );
}

type MenuItemProps = {
  icon: IconName;
  label: string;
  /** Marks a feature that is not built yet. The item is shown but does nothing. */
  soon?: boolean;
  onClick?: () => void;
};

/** One row of a menu. With `soon`, it is dimmed, skipped by the arrow keys and tagged "em breve". */
export function MenuItem({ icon, label, soon = false, onClick }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      className={styles.item}
      aria-disabled={soon || undefined}
      onClick={soon ? undefined : onClick}
    >
      <Icon name={icon} />
      <span>{label}</span>
      {soon ? <Tag className={styles.itemTag}>em breve</Tag> : null}
    </button>
  );
}

/** A menu row that navigates to another page. */
export function MenuLink({ icon, label, href }: { icon: IconName; label: string; href: string }) {
  return (
    <Link role="menuitem" className={styles.item} href={href}>
      <Icon name={icon} />
      <span>{label}</span>
    </Link>
  );
}

export function MenuSeparator() {
  return <div className={styles.sep} role="separator" />;
}

/** The title row of a panel, with a close button. */
export function PopoverHead({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className={styles.head}>
      <strong>{title}</strong>
      <button type="button" className={styles.close} aria-label={`Fechar ${title.toLowerCase()}`} onClick={onClose}>
        <Icon name="close" />
      </button>
    </div>
  );
}
