"use client";

import { MenuItem, MenuSeparator, Popover } from "@/components/ui/Popover";

/**
 * The "more actions" menu of one session. Renaming, duplicating and deleting
 * need saved sessions, which arrive in F1, so the items are shown as "em breve".
 */
export function SessionMenu({ anchor, onClose }: { anchor: HTMLElement; onClose: () => void }) {
  return (
    <Popover anchor={anchor} onClose={onClose} label="Ações da sessão" align="left">
      <MenuItem icon="edit" label="Renomear" soon />
      <MenuItem icon="content_copy" label="Duplicar" soon />
      <MenuSeparator />
      <MenuItem icon="delete" label="Excluir (vai para a lixeira por 30 dias)" soon />
    </Popover>
  );
}
