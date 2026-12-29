import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { AppShell } from "@/components/shell/AppShell";
import { CONVERSATIONS, PROJECTS } from "@/fixtures/shell";
import { createFakeChatApi, FAKE_PROFILE, FAKE_SHEETS } from "@/lib/api/chatFake";
import { MAX_FILE_BYTES, type ChatErrorCode } from "@/lib/api/chat";
import { ChatScreen } from "./ChatScreen";
import type { ChatState } from "./useChatSession";

/** The default wait of the test helpers is 1 s; a slow machine needs more than the fake API's delays. */
const WAIT = { timeout: 4000 };

const api = createFakeChatApi({ delayMs: 120 });
const multiSheetApi = createFakeChatApi({ delayMs: 120, sheets: FAKE_SHEETS });

const sheet = (name: string, type: string) => new File(["a,b\n1,2\n"], name, { type });
/** A file that claims to be 62 MB without allocating it. */
function bigFile(name: string) {
  const file = sheet(name, "text/csv");
  Object.defineProperty(file, "size", { value: MAX_FILE_BYTES + 12 * 1024 * 1024 });
  return file;
}

const SOURCE = { fileName: "vendas_sinteticas.xlsx", profile: FAKE_PROFILE };
const SESSION = { sessionId: "sessao-falsa-1" };
const error = (code: ChatErrorCode, fileName: string | null = "base_2026.csv"): ChatState => ({
  ...SESSION,
  source: null,
  status: "error",
  error: { code },
  fileName,
  retry: null,
});

const meta = {
  title: "Chat/Fluxo de envio",
  component: ChatScreen,
  parameters: { layout: "fullscreen" },
  args: { api },
  argTypes: {
    api: { control: false, description: "A API do chat. Nas stories é a falsa; no app, a que fala com o servidor." },
    initialState: { control: false, description: "Onde a conversa começa. Só para stories: o app começa vazio." },
  },
  decorators: [
    (Story) => (
      <AppShell area="app" role="user" onLogout={fn()} projects={PROJECTS} conversations={CONVERSATIONS}>
        <Story />
      </AppShell>
    ),
  ],
} satisfies Meta<typeof ChatScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cada upload da story usa o primeiro campo de arquivo da tela (a zona de soltar ou o botão de anexo). */
async function send(canvasElement: HTMLElement, file: File) {
  const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("A tela não tem campo de arquivo.");
  await userEvent.upload(input, file);
}

/* ---------- Um estado por story ---------- */

/** Nada enviado ainda: a zona de soltar sobre o fundo da marca. O campo de mensagem fica desligado. */
export const Vazia: Story = {};

export const LendoOArquivo: Story = {
  args: { initialState: { ...SESSION, source: null, status: "uploading", fileName: "vendas_sinteticas.xlsx" } },
};

/** O Excel tem três abas: a de mais células preenchidas já vem marcada. */
export const EscolherAba: Story = {
  args: { api: multiSheetApi, initialState: { ...SESSION, source: null, status: "needs_sheet", fileName: "vendas_sinteticas.xlsx", sheets: FAKE_SHEETS } },
};

/** O perfil: a frase do back, "Ver como li o arquivo" e o arquivo como chip acima do campo. */
export const Pronta: Story = {
  args: { initialState: { ...SESSION, status: "ready", source: SOURCE } },
};

/** Soltaram outro arquivo numa conversa que já tem um. */
export const TrocarFonte: Story = {
  args: { initialState: { ...SESSION, status: "replacing", source: SOURCE, incoming: sheet("vendas_janeiro.csv", "text/csv") } },
};

export const ErroArquivoGrande: Story = { args: { initialState: error("too_large", "base_2026.csv") } };
export const ErroFormato: Story = { args: { initialState: error("bad_format", "relatorio.pdf") } };
export const ErroArquivoVazio: Story = { args: { initialState: error("empty", "sem_dados.xlsx") } };
export const ErroIlegivel: Story = { args: { initialState: error("unreadable", "balanco.xlsx") } };
export const ErroServidorForaDoAr: Story = {
  args: { initialState: { ...SESSION, source: null, status: "error", error: { code: "unreachable" }, fileName: "vendas.csv", retry: { kind: "upload", file: sheet("vendas.csv", "text/csv") } } },
};
export const ErroConversaReiniciada: Story = { args: { initialState: error("session_not_found", "vendas.csv") } };

/** Um erro numa troca de fonte: a fonte antiga continua na conversa, porque o servidor a guarda. */
export const ErroAoTrocarAFonte: Story = {
  args: { initialState: { ...SESSION, source: SOURCE, status: "error", error: { code: "unreadable" }, fileName: "balanco.xlsx", retry: null } },
};

/* ---------- Fluxos de verdade, com a API falsa ---------- */

/** Solta um CSV: lê, e mostra o perfil com o chip. */
export const EnviarUmCsv: Story = {
  // Slower than the others, so "Lendo o arquivo…" stays on screen long enough to be seen.
  args: { api: createFakeChatApi({ delayMs: 500 }) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await send(canvasElement, sheet("vendas_janeiro.csv", "text/csv"));
    await expect(await canvas.findByText("Lendo o arquivo…", undefined, WAIT)).toBeInTheDocument();
    await expect(await canvas.findByText(FAKE_PROFILE.summary, undefined, WAIT)).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Tirar vendas_janeiro.csv" })).toBeInTheDocument();
    await expect(canvas.getByLabelText("Mensagem")).toBeDisabled();
  },
};

/** O Excel com três abas pergunta qual ler. */
export const ExcelComTresAbas: Story = {
  args: { api: multiSheetApi },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await send(canvasElement, sheet("vendas.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
    await expect(await canvas.findByText("Qual aba eu leio?", undefined, WAIT)).toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: /vendas/ })).toBeChecked();
  },
};

/** "Usar as recomendações e continuar" segue com a aba marcada e leva ao perfil. */
export const UsarAsRecomendacoes: Story = {
  args: { api: multiSheetApi },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await send(canvasElement, sheet("vendas.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
    await userEvent.click(await canvas.findByRole("button", { name: "Usar as recomendações e continuar" }, WAIT));
    await expect(await canvas.findByText(FAKE_PROFILE.summary, undefined, WAIT)).toBeInTheDocument();
  },
};

/** Escolhe outra aba na pergunta e confirma. */
export const EscolherOutraAba: Story = {
  args: { api: multiSheetApi },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await send(canvasElement, sheet("vendas.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
    await userEvent.click(await canvas.findByRole("radio", { name: /metas/ }, WAIT));
    await userEvent.click(canvas.getByRole("button", { name: "Usar esta aba" }));
    await expect(await canvas.findByText(FAKE_PROFILE.summary, undefined, WAIT)).toBeInTheDocument();
    await userEvent.click(canvas.getByText("Ver como li o arquivo"));
  },
};

/** 62 MB: o erro de tamanho aparece sem enviar nada ao servidor. */
export const Arquivo62Mb: Story = {
  args: (() => {
    const spy = createFakeChatApi({ delayMs: 120 });
    return { api: { ...spy, createSession: fn(spy.createSession), uploadFile: fn(spy.uploadFile) } };
  })(),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await send(canvasElement, bigFile("base_2026.csv"));
    await expect(await canvas.findByText("O arquivo é grande demais", undefined, WAIT)).toBeInTheDocument();
    await expect(args.api.createSession).not.toHaveBeenCalled();
    await expect(args.api.uploadFile).not.toHaveBeenCalled();
  },
};

/** Um segundo arquivo pergunta antes de trocar; "Trocar" lê o novo no lugar do antigo. */
export const TrocarAFonteNoFluxo: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await send(canvasElement, sheet("vendas_janeiro.csv", "text/csv"));
    await canvas.findByText(FAKE_PROFILE.summary, undefined, WAIT);
    await send(canvasElement, sheet("vendas_fevereiro.csv", "text/csv"));
    await expect(await canvas.findByText("Trocar a fonte desta conversa?", undefined, WAIT)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(canvas.queryByText("Trocar a fonte desta conversa?")).not.toBeInTheDocument());
    await send(canvasElement, sheet("vendas_fevereiro.csv", "text/csv"));
    await userEvent.click(await canvas.findByRole("button", { name: "Trocar" }, WAIT));
    await expect(await canvas.findByRole("button", { name: "Tirar vendas_fevereiro.csv" }, WAIT)).toBeInTheDocument();
  },
};

/** Arrastando um arquivo por cima da janela: a camada "Pode soltar" cobre a conversa. */
export const ArrastandoNaJanela: Story = {
  args: { initialState: { ...SESSION, status: "ready", source: SOURCE } },
  play: async ({ canvasElement }) => {
    const transfer = new DataTransfer();
    transfer.items.add(sheet("vendas.csv", "text/csv"));
    // The window listener is registered by an effect that may not have run yet: repeat until the layer shows.
    await waitFor(() => {
      window.dispatchEvent(new DragEvent("dragenter", { dataTransfer: transfer, bubbles: true }));
      expect(within(canvasElement).getByText("Pode soltar")).toBeInTheDocument();
    });
  },
};
