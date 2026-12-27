"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { TextField } from "@/components/ui/TextField";
import styles from "./AdminUsers.module.css";

export type ManagedUser = {
  id: string;
  email: string;
  /** The account owner cannot be removed or limited. */
  owner?: boolean;
  /** `invited`: the invitation was sent and was not accepted yet. */
  status: "active" | "invited";
  used: number;
  /** Credits per month. `null` means no limit. */
  limit: number | null;
};

export type AdminUsersProps = {
  users: ManagedUser[];
  /** Shows the invitation form. */
  inviting?: boolean;
  /** The person being removed: the page asks to confirm before doing it. */
  removing?: string | null;
  /** The invitation could not be sent (for example the e-mail was already invited). */
  inviteError?: string;
  onInviteOpen?: () => void;
  onInviteCancel?: () => void;
  onInviteSend?: (email: string, limit: number | null) => void;
  onRemoveAsk?: (id: string) => void;
  onRemoveConfirm?: (id: string) => void;
  onRemoveCancel?: () => void;
  onLimit?: (id: string) => void;
};

const number = (value: number) => value.toLocaleString("pt-BR");

function InviteForm({ error, onCancel, onSend }: { error?: string; onCancel?: () => void; onSend?: (email: string, limit: number | null) => void }) {
  const [email, setEmail] = useState("");
  const [limit, setLimit] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim()) onSend?.(email.trim(), limit.trim() === "" ? null : Number(limit));
  }

  return (
    <form className={styles.invite} onSubmit={submit} noValidate>
      <h2 className={styles.inviteTitle}>Convidar pessoa</h2>
      <TextField label="E-mail" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} error={error} />
      <TextField
        label="Limite de créditos por mês"
        type="number"
        inputMode="numeric"
        min={0}
        value={limit}
        onChange={(event) => setLimit(event.target.value)}
        hint="Deixe vazio para não limitar."
      />
      <div className={styles.inviteActions}>
        <Button type="submit" variant="primary" disabled={email.trim() === ""}>
          Enviar convite
        </Button>
        <Button onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}

/**
 * The people of the account: invite, set a monthly limit, remove. It shows only who they are and
 * how much they used. Never what they asked or sent.
 */
export function AdminUsers({
  users,
  inviting = false,
  removing = null,
  inviteError,
  onInviteOpen,
  onInviteCancel,
  onInviteSend,
  onRemoveAsk,
  onRemoveConfirm,
  onRemoveCancel,
  onLimit,
}: AdminUsersProps) {
  const toRemove = users.find((user) => user.id === removing);
  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.title}>Usuários</h1>
        {inviting ? null : (
          <Button variant="primary" onClick={onInviteOpen}>
            <Icon name="person_add" />
            Convidar
          </Button>
        )}
      </div>

      {inviting ? <InviteForm error={inviteError} onCancel={onInviteCancel} onSend={onInviteSend} /> : null}

      {toRemove ? (
        <div className={styles.confirm} role="alertdialog" aria-labelledby="remove-title">
          <strong id="remove-title">Remover {toRemove.email}?</strong>
          <span>A pessoa perde o acesso agora.</span>
          <div className={styles.inviteActions}>
            <Button variant="primary" onClick={() => onRemoveConfirm?.(toRemove.id)}>
              Remover
            </Button>
            <Button onClick={onRemoveCancel}>Cancelar</Button>
          </div>
        </div>
      ) : null}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Pessoa</th>
              <th scope="col">Situação</th>
              <th scope="col" className={styles.num}>
                Uso no mês
              </th>
              <th scope="col">
                <span className="nx-sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <th scope="row">
                  <div className={styles.person}>
                    {user.email}
                    {user.owner ? <Tag>dono da conta</Tag> : null}
                  </div>
                </th>
                <td>{user.status === "invited" ? <Tag tone="warn">convite enviado</Tag> : "Ativo"}</td>
                <td className={styles.num}>
                  {number(user.used)}
                  <span className={styles.limit}>{user.limit ? ` de ${number(user.limit)}` : " · sem limite"}</span>
                </td>
                <td className={styles.actions}>
                  {user.owner ? null : (
                    <>
                      <Button variant="ghost" onClick={() => onLimit?.(user.id)}>
                        Limite
                      </Button>
                      <Button variant="ghost" onClick={() => onRemoveAsk?.(user.id)}>
                        Remover
                      </Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
