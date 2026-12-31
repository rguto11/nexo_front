import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { AppShell } from "@/components/shell/AppShell";
import { CONVERSATIONS, PROJECTS } from "@/fixtures/shell";
import type { ChatApi, ChatError, UsedItem } from "@/lib/api/chat";
import { createFakeChatApi, FAKE_PROFILE } from "@/lib/api/chatFake";
import { createEngine, FAKE_SCENARIO, type Engine } from "@/lib/api/understandingFake";
import { ChatScreen } from "./ChatScreen";
import type { ChatState, DecisionRetry, UnderstandingView } from "./useChatSession";

/** The default wait of the test helpers is 1 s; a slow machine needs more than the fake API's delays. */
const WAIT = { timeout: 4000 };
const SOURCE = { fileName: "vendas_sinteticas.xlsx", profile: FAKE_PROFILE };
const SESSION = { sessionId: "sessao-falsa-1" };

/* ---------- The world of a story: the fake API and the state that matches it ---------- */

type Steps = (engine: Engine) => { used?: UsedItem[] } | void;
type Extra = { reopened?: string[]; error?: ChatError; retry?: DecisionRetry };

const answerRole = (engine: Engine) => engine.answerClarification("role:receita", "metric");
const answerDate = (engine: Engine) => engine.answerClarification("date:data_pgto", "day_first");
const bothQuestions = (engine: Engine) => {
  answerRole(engine);
  answerDate(engine);
};

/**
 * The same decisions go to a fresh engine for the state and to the one inside the fake API, so what the screen
 * starts with is what the API would answer: a click after it behaves like the server.
 */
function world(steps?: Steps, extra: Extra = {}, apiOptions: { delayMs?: number } = {}) {
  const probe = createEngine(FAKE_SCENARIO);
  const outcome = steps?.(probe);
  const view: UnderstandingView = {
    status: "ready",
    data: probe.understand(),
    used: outcome?.used ?? null,
    reopened: extra.reopened ?? [],
    busy: false,
    error: extra.error ?? null,
    retry: extra.retry ?? null,
  };
  const state: ChatState = { ...SESSION, status: "ready", source: SOURCE, understanding: view };
  const api = createFakeChatApi({ delayMs: 150, ...apiOptions, scenario: FAKE_SCENARIO, setup: steps && ((engine) => void steps(engine)) });
  return { api, state };
}

/** A conversation where the file was just read: the screen asks for the understanding by itself. */
function fromTheProfile(apiOptions: { delayMs?: number } = {}) {
  const api = createFakeChatApi({ delayMs: 150, ...apiOptions, scenario: FAKE_SCENARIO });
  const state: ChatState = { ...SESSION, status: "ready", source: SOURCE };
  return { api, state };
}

const useAll: Steps = (engine) => ({ used: engine.applyRecommendations().used });

const meta = {
  title: "Chat/Entendimento",
  component: ChatScreen,
  parameters: { layout: "fullscreen" },
  args: { api: createFakeChatApi({ delayMs: 150, scenario: FAKE_SCENARIO }) },
  argTypes: {
    api: { control: false, description: "A API do chat. Nas stories é a falsa, com um arquivo de vendas que precisa de perguntas e de tratamentos." },
    initialState: { control: false, description: "Onde a conversa começa. Só para stories: o app começa vazio." },
    showSuggestions: { control: "boolean", description: "Só nas stories: os chips de primeiras perguntas. No app eles chegam na fatia 3." },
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



/* ---------- Um estado por story ---------- */

/** O perfil já apareceu e o NEXO está lendo as colunas. */
export const Carregando: Story = {
  args: { initialState: { ...SESSION, status: "ready", source: SOURCE, understanding: { status: "loading" } } },
};

/** Pergunta com recomendada: já vem marcada, com o selo, e o atalho aparece sob ela. */
export const PerguntaComRecomendada: Story = (() => {
  const { api, state } = world();
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("A coluna “Receita total” é um valor ou um código?")).toBeVisible();
      await expect(canvas.getByRole("radio", { name: /^Valor/ })).toBeChecked();
      await expect(canvas.getByText("Recomendado")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Usar as recomendações e continuar" })).toBeVisible();
      // Só uma decisão pendente por vez: nem a data nem os tratamentos aparecem ainda.
      await expect(canvas.queryByText(/Em que formato estão as datas/)).toBeNull();
      await expect(canvas.queryByText(/estão sem valor/)).toBeNull();
    },
  };
})();

/** Nada recomenda uma opção: nenhuma vem marcada, "Continuar" só liga depois de escolher e não há atalho. */
export const PerguntaSemRecomendada: Story = (() => {
  const { api, state } = world((engine) => {
    answerRole(engine);
    engine.applyTreatment("nulls:receita", "ignore");
    engine.applyTreatment("duplicates", "keep");
  });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText(/Em que formato estão as datas/)).toBeVisible();
      await expect(canvas.queryByText("Recomendado")).toBeNull();
      for (const radio of canvas.getAllByRole("radio")) await expect(radio).not.toBeChecked();
      await expect(canvas.getByRole("button", { name: "Continuar" })).toBeDisabled();
      await expect(canvas.queryByRole("button", { name: "Usar as recomendações e continuar" })).toBeNull();
    },
  };
})();

/** "Usei: …": o atalho resolveu o que tinha recomendada; a data, que não tem, continua aberta. */
export const UseiAsRecomendacoes: Story = (() => {
  const { api, state } = world(useAll);
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("Usei: Valor; Manter e ignorar nos cálculos; Manter as repetidas.")).toBeVisible();
      await expect(canvas.getByText(/Em que formato estão as datas/)).toBeVisible();
      // "Mudar" da frase "Usei: …" (a pergunta de papel, já respondida, tem o seu).
      await expect(within(canvas.getByText(/^Usei:/).parentElement as HTMLElement).getByRole("button", { name: "Mudar" })).toBeEnabled();
    },
  };
})();

/** "Mudar": as decisões usadas voltam abertas, cada uma com a escolha atual marcada. */
export const Mudando: Story = (() => {
  const { api, state } = world(useAll, { reopened: ["role:receita", "nulls:receita", "duplicates"] });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByRole("radio", { name: /^Valor/ })).toBeChecked();
      await expect(canvas.getByRole("radio", { name: /^Manter e ignorar nos cálculos/ })).toBeChecked();
      await expect(canvas.getByRole("radio", { name: /^Manter as repetidas/ })).toBeChecked();
    },
  };
})();

/** Os vazios, com as quatro opções. É o primeiro tratamento, então leva a frase da cópia de trabalho. */
export const TratamentoDeVazios: Story = (() => {
  const { api, state } = world(bothQuestions);
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText(/Eu só mexo numa cópia de trabalho\. O arquivo original não muda\./)).toBeVisible();
      await expect(canvas.getByRole("radio", { name: /^Manter e ignorar nos cálculos/ })).toBeChecked();
      await expect(canvas.getByRole("radio", { name: /^Preencher com o valor típico/ })).toBeVisible();
      await expect(canvas.getByRole("radio", { name: /^Preencher com a média/ })).toBeVisible();
      await expect(canvas.getByRole("radio", { name: /^Remover essas linhas/ })).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Aplicar" })).toBeEnabled();
      await expect(canvas.getByRole("button", { name: "Decidir depois" })).toBeEnabled();
    },
  };
})();

/** O segundo tratamento não repete a frase da cópia de trabalho. */
export const TratamentoDeRepetidas: Story = (() => {
  const { api, state } = world((engine) => {
    bothQuestions(engine);
    engine.applyTreatment("nulls:receita", "ignore");
  });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText(/12 linhas estão repetidas no arquivo/)).toBeVisible();
      await expect(canvas.queryByText(/Eu só mexo numa cópia de trabalho/)).toBeNull();
    },
  };
})();

/** Aplicado: ✓ com a opção, "Desfazer", e a linha que diz quantas linhas ficam. A próxima decisão já aparece. */
export const TratamentoAplicado: Story = (() => {
  const { api, state } = world((engine) => {
    bothQuestions(engine);
    engine.applyTreatment("nulls:receita", "drop_rows");
  });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("Remover essas linhas")).toBeVisible();
      await expect(canvas.getByText("Ficam 1.182 linhas")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Desfazer" })).toBeEnabled();
      await expect(canvas.getByText(/12 linhas estão repetidas no arquivo/)).toBeVisible();
    },
  };
})();

export const TratamentoAdiado: Story = (() => {
  const { api, state } = world((engine) => {
    bothQuestions(engine);
    engine.postponeTreatment("nulls:receita");
  });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("Você deixou para depois.")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Decidir agora" })).toBeEnabled();
    },
  };
})();

/** Tudo decidido: as decisões ficam na conversa e, só nas stories, os chips de primeiras perguntas. */
export const TudoDecidido: Story = (() => {
  const { api, state } = world((engine) => {
    bothQuestions(engine);
    engine.applyTreatment("nulls:receita", "ignore");
    engine.applyTreatment("duplicates", "keep");
  });
  return {
    args: { api, initialState: state, showSuggestions: true },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("O que você quer ver primeiro?")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Ranking de produto por receita total" })).toBeVisible();
      await expect(canvas.queryByRole("radio")).toBeNull();
    },
  };
})();

/** Sem os chips (o app de hoje): tudo decidido e a conversa termina aí. */
export const TudoDecididoSemChips: Story = (() => {
  const { api, state } = world((engine) => {
    bothQuestions(engine);
    engine.applyTreatment("nulls:receita", "ignore");
    engine.applyTreatment("duplicates", "keep");
  });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      await expect(within(canvasElement).queryByText("O que você quer ver primeiro?")).toBeNull();
    },
  };
})();

/** O servidor saiu do ar no meio de uma decisão: o erro fica sob ela e o cartão continua como estava. */
export const ErroNaDecisao: Story = (() => {
  const { api, state } = world(bothQuestions, {
    error: { code: "unreachable" },
    retry: { kind: "apply", id: "nulls:receita", optionId: "drop_rows" },
  });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("Não consegui falar com o servidor")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Tentar de novo" })).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Aplicar" })).toBeEnabled();
    },
  };
})();

/** O entendimento nem chegou a carregar. */
export const ErroAoCarregar: Story = {
  args: { initialState: { ...SESSION, status: "ready", source: SOURCE, understanding: { status: "failed", error: { code: "unreachable" } } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Tentar de novo" })).toBeVisible();
  },
};

/** A conversa já tinha um arquivo, e um novo está sendo lido: o que foi decidido fica, mas nada se decide agora. */
export const TrocandoAFonte: Story = (() => {
  const { api, state } = world();
  return {
    args: {
      api,
      initialState: {
        ...state,
        status: "replacing",
        source: SOURCE,
        incoming: new File(["a,b\n1,2\n"], "vendas_janeiro.csv", { type: "text/csv" }),
      },
    },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText("Trocar a fonte desta conversa?")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Continuar" })).toBeDisabled();
    },
  };
})();

/* ---------- Fluxos de verdade, com a API falsa ---------- */

/** Do perfil ao fim: o NEXO lê as colunas, pergunta uma coisa por vez e a pessoa segue com os cliques. */
export const ResponderUmaDecisaoPorVez: Story = (() => {
  const { api, state } = fromTheProfile({ delayMs: 250 });
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(await canvas.findByText("Entendendo as colunas…", undefined, WAIT)).toBeVisible();

      // 1. A pergunta de papel: a recomendada já vem marcada.
      await canvas.findByText("A coluna “Receita total” é um valor ou um código?", undefined, WAIT);
      await expect(canvas.getByRole("radio", { name: /^Valor/ })).toBeChecked();
      await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
      // Uma chamada a caminho: o cartão fica desligado até a API responder.
      await expect(canvas.getByRole("button", { name: "Continuar" })).toBeDisabled();

      // 2. A data: nada marcado, e só liga depois de escolher.
      await canvas.findByText(/Em que formato estão as datas/, undefined, WAIT);
      await expect(canvas.getByText("Mudar")).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Continuar" })).toBeDisabled();
      await userEvent.click(canvas.getByRole("radio", { name: /^DD\/MM\/AAAA/ }));
      await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));

      // 3. O primeiro tratamento.
      await canvas.findByText(/estão sem valor em “Receita total”/, undefined, WAIT);
      await expect(canvas.getByText(/Eu só mexo numa cópia de trabalho/)).toBeVisible();
      await userEvent.click(canvas.getByRole("button", { name: "Aplicar" }));

      // 4. O segundo, e a conversa fica com tudo decidido.
      await canvas.findByText(/12 linhas estão repetidas/, undefined, WAIT);
      await userEvent.click(canvas.getByRole("button", { name: "Aplicar" }));
      await waitFor(() => expect(canvas.queryByRole("radio")).toBeNull(), WAIT);
      await expect(canvas.getAllByRole("button", { name: "Desfazer" })).toHaveLength(2);
    },
  };
})();

/** O atalho usa as recomendações, mostra "Usei: …" e "Mudar" reabre as decisões. */
export const UsarOAtalhoEMudar: Story = (() => {
  const { api, state } = fromTheProfile();
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.click(await canvas.findByRole("button", { name: "Usar as recomendações e continuar" }, WAIT));

      await canvas.findByText("Usei: Valor; Manter e ignorar nos cálculos; Manter as repetidas.", undefined, WAIT);
      // A data não tem recomendada: continua aberta, e já não há atalho (nada mais seria resolvido).
      await expect(canvas.getByText(/Em que formato estão as datas/)).toBeVisible();
      await expect(canvas.queryByRole("button", { name: "Usar as recomendações e continuar" })).toBeNull();

      // "Mudar" reabre o que foi usado, com a escolha atual marcada.
      await userEvent.click(within(canvas.getByText(/^Usei:/).parentElement as HTMLElement).getByRole("button", { name: "Mudar" }));
      await waitFor(() => expect(canvas.getAllByRole("radio", { name: /^Manter e ignorar nos cálculos/ })).toHaveLength(1), WAIT);
      await expect(canvas.getByRole("radio", { name: /^Manter e ignorar nos cálculos/ })).toBeChecked();
      await userEvent.click(canvas.getByRole("radio", { name: /^Remover essas linhas/ }));
      // Os dois tratamentos usados voltaram abertos: o "Aplicar" do primeiro é o primeiro da tela.
      await userEvent.click(canvas.getAllByRole("button", { name: "Aplicar" })[0]);

      // Decidiu outra coisa: a frase "Usei: …" deixaria de ser verdade, então some. O número vem da API.
      await canvas.findByText("Ficam 1.182 linhas", undefined, WAIT);
      await expect(canvas.queryByText(/^Usei:/)).toBeNull();
    },
  };
})();

/** Aplicar, depois "Desfazer": o cartão volta a ficar aberto e a linha "Ficam N linhas" some. */
export const AplicarEDesfazer: Story = (() => {
  const { api, state } = world(bothQuestions);
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.click(canvas.getByRole("radio", { name: /^Remover essas linhas/ }));
      await userEvent.click(canvas.getByRole("button", { name: "Aplicar" }));
      await canvas.findByText("Ficam 1.182 linhas", undefined, WAIT);

      await userEvent.click(canvas.getByRole("button", { name: "Desfazer" }));
      await waitFor(() => expect(canvas.queryByText(/^Ficam/)).toBeNull(), WAIT);
      await expect(await canvas.findByRole("button", { name: "Aplicar" }, WAIT)).toBeEnabled();
    },
  };
})();

/** "Decidir depois", e "Decidir agora" traz o cartão de volta. */
export const AdiarEDecidirAgora: Story = (() => {
  const { api, state } = world(bothQuestions);
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.click(canvas.getByRole("button", { name: "Decidir depois" }));
      await canvas.findByText("Você deixou para depois.", undefined, WAIT);
      // Com o primeiro adiado, o segundo tratamento já estava à vista.
      await expect(canvas.getByText(/12 linhas estão repetidas/)).toBeVisible();
      await userEvent.click(canvas.getByRole("button", { name: "Decidir agora" }));
      await waitFor(() => expect(canvas.queryByText("Você deixou para depois.")).toBeNull(), WAIT);
      // De novo pendente, é ele a decisão da vez, e o segundo volta a esperar.
      await expect(canvas.getByRole("button", { name: "Aplicar" })).toBeEnabled();
      await expect(canvas.queryByText(/12 linhas estão repetidas/)).toBeNull();
    },
  };
})();

/** Responder a data de novo é só escolher outra opção: o cartão reabre com a escolha atual marcada. */
export const MudarUmaPergunta: Story = (() => {
  const { api, state } = world(bothQuestions);
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      // As decididas na ordem da API: a de papel e, depois, a da data.
      const buttons = canvas.getAllByRole("button", { name: "Mudar" });
      await userEvent.click(buttons[buttons.length - 1]);
      await expect(await canvas.findByRole("radio", { name: /^DD\/MM\/AAAA/ }, WAIT)).toBeChecked();
      await userEvent.click(canvas.getByRole("radio", { name: /^MM\/DD\/AAAA/ }));
      await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
      await waitFor(() => expect(canvas.queryByRole("radio", { name: /^MM\/DD\/AAAA/ })).toBeNull(), WAIT);
      await expect(canvas.getAllByText("MM/DD/AAAA").length).toBeGreaterThan(0);
    },
  };
})();

/** O servidor falha na primeira tentativa: o erro aparece sob a decisão e "Tentar de novo" repete só ela. */
export const TentarDeNovoUmaDecisao: Story = (() => {
  const { api: base, state } = world(bothQuestions);
  let failedOnce = false;
  const api: ChatApi = {
    ...base,
    applyTreatment: (...args) => {
      if (failedOnce) return base.applyTreatment(...args);
      failedOnce = true;
      return Promise.resolve({ ok: false, error: { code: "unreachable" } });
    },
  };
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.click(canvas.getByRole("radio", { name: /^Remover essas linhas/ }));
      await userEvent.click(canvas.getByRole("button", { name: "Aplicar" }));
      await canvas.findByText("Não consegui falar com o servidor", undefined, WAIT);
      // O cartão ficou como estava: a escolha continua marcada e dá para tentar de novo.
      await expect(canvas.getByRole("radio", { name: /^Remover essas linhas/ })).toBeChecked();
      await userEvent.click(canvas.getByRole("button", { name: "Tentar de novo" }));
      await canvas.findByText("Ficam 1.182 linhas", undefined, WAIT);
      await expect(canvas.queryByText("Não consegui falar com o servidor")).toBeNull();
    },
  };
})();

/** O servidor esqueceu a conversa (reiniciou) numa decisão: volta ao começo, como na fatia 1. */
export const ConversaReiniciadaNumaDecisao: Story = (() => {
  const { api: base, state } = world(bothQuestions);
  const api: ChatApi = { ...base, applyTreatment: () => Promise.resolve({ ok: false, error: { code: "session_not_found" } }) };
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.click(canvas.getByRole("button", { name: "Aplicar" }));
      await canvas.findByText("A conversa foi reiniciada", undefined, WAIT);
      await expect(canvas.queryByRole("radio")).toBeNull();
    },
  };
})();

/** Nada a perguntar nem a tratar: o perfil continua sendo o fim da conversa, sem mensagem extra. */
export const ArquivoQueNaoPrecisaDeNada: Story = (() => {
  const api = createFakeChatApi({ delayMs: 150 });
  const state: ChatState = { ...SESSION, status: "ready", source: SOURCE };
  return {
    args: { api, initialState: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await canvas.findByText(FAKE_PROFILE.summary, undefined, WAIT);
      await waitFor(() => expect(canvas.queryByText("Entendendo as colunas…")).toBeNull(), WAIT);
      await expect(canvas.queryByRole("radio")).toBeNull();
      await expect(canvas.queryByText(/^Usei:/)).toBeNull();
    },
  };
})();
