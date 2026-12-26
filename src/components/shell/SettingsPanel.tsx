"use client";

import { Icon } from "@/components/ui/Icon";
import { Popover, PopoverHead } from "@/components/ui/Popover";
import { Tag } from "@/components/ui/Tag";
import { useTheme, type Theme } from "@/lib/theme/useTheme";
import styles from "./SettingsPanel.module.css";

const THEME_CHOICES: { value: Theme; label: string; icon: "light_mode" | "dark_mode" }[] = [
  { value: "light", label: "Claro", icon: "light_mode" },
  { value: "dark", label: "Escuro", icon: "dark_mode" },
];

export function SettingsPanel({ anchor, onClose }: { anchor: HTMLElement; onClose: () => void }) {
  const { theme, setTheme } = useTheme();

  return (
    <Popover anchor={anchor} onClose={onClose} label="Configurações" role="dialog" align="right" wide>
      <PopoverHead title="Configurações" onClose={onClose} />

      <div className={styles.row}>
        <div>
          <div className={styles.rowTitle}>Aparência</div>
          <div className={styles.rowHint}>Tema claro ou escuro</div>
        </div>
        <div className={styles.segment} role="group" aria-label="Tema">
          {THEME_CHOICES.map((choice) => (
            <button
              key={choice.value}
              type="button"
              className={theme === choice.value ? `${styles.segmentBtn} ${styles.on}` : styles.segmentBtn}
              aria-pressed={theme === choice.value}
              onClick={() => setTheme(choice.value)}
            >
              <Icon name={choice.icon} />
              {choice.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.row}>
        <div>
          <div className={styles.rowTitle} id="settings-tech-label">
            Abrir detalhes técnicos por padrão
          </div>
          <div className={styles.rowHint}>Para quem quer ver como cada resultado foi calculado</div>
        </div>
        <div className={styles.rowEnd}>
          <Tag>em breve</Tag>
          <button type="button" role="switch" aria-checked="false" aria-labelledby="settings-tech-label" className={styles.switch} disabled>
            <span />
          </button>
        </div>
      </div>

      <div className={styles.row}>
        <div>
          <div className={styles.rowTitle}>Idioma</div>
          <div className={styles.rowHint}>Português (Brasil)</div>
        </div>
        <Tag>fixo</Tag>
      </div>

      <div className={styles.note}>
        <Icon name="lock" />
        <p>
          <strong>Privacidade.</strong> Seus arquivos não ficam guardados depois que a sessão termina. Cada arquivo pode ter até 50 MB.
        </p>
      </div>
    </Popover>
  );
}
