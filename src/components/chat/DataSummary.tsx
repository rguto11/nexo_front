import { Icon } from "@/components/ui/Icon";
import styles from "./DataSummary.module.css";

export type SummaryColumn = {
  name: string;
  /** How NEXO read the column, in plain words: "Texto", "Número", "Data", "Valor em R$". */
  kind: string;
  /** How many rows have no value in this column. */
  missing: number;
};

/**
 * What NEXO understood from the file, in one sentence. The detail (how each column was
 * read) stays behind "Ver como li o arquivo", so a person who does not care does not see it.
 * With `summary` (the back end's sentence) it is shown as it came; without, the sentence is built from the counts.
 */
export function DataSummary({ fileName, rows, columns, summary }: { fileName: string; rows: number; columns: SummaryColumn[]; summary?: string }) {
  return (
    <div className={styles.card}>
      <p className={styles.line}>
        <Icon name="description" />
        {summary ? (
          // The sentence written by the back end, shown as it came.
          <span>{summary}</span>
        ) : (
          <span>
            Li <strong>{fileName}</strong>: {rows.toLocaleString("pt-BR")} linhas e {columns.length} colunas.
          </span>
        )}
      </p>
      <details className={styles.details}>
        <summary>Ver como li o arquivo</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Coluna</th>
              <th scope="col">Li como</th>
              <th scope="col" className={styles.num}>
                Sem valor
              </th>
            </tr>
          </thead>
          <tbody>
            {columns.map((column) => (
              <tr key={column.name}>
                <th scope="row">{column.name}</th>
                <td>{column.kind}</td>
                <td className={styles.num}>{column.missing === 0 ? "—" : column.missing.toLocaleString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
