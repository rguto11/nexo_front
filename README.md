# NEXO (front)

Interface web do NEXO, uma plataforma de analytics conversacional: o usuário carrega CSV ou Excel, conversa em português e recebe análises, gráficos e explicações. O front **não calcula nada**: números, tabelas e gráficos vêm da API do back (repositório `Nexo`, Python).

Next.js + TypeScript + Storybook, com npm. O desenho de referência é o `poc-v2`, aprovado em 25/12/2026 (fora deste repositório).

## Como rodar

Precisa de Node 20 ou mais novo e do back no ar (veja o README do back).

```powershell
npm install
copy .env.example .env.local    # ajuste só se o back não estiver em http://127.0.0.1:8000
npm run dev                     # http://localhost:3000
```

Na tela de login, digite uma das duas chaves de desenvolvimento que estão no `.env` do back (`NEXO_DEV_USER_KEY` entra como usuário, `NEXO_DEV_ADMIN_KEY` entra como dono da conta). É um login provisório, até a fase F1.

## Scripts

| Comando | Para que serve |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build de produção e servidor |
| `npm run lint` | ESLint |
| `npm run typecheck` | Checagem de tipos (`tsc --noEmit`) |
| `npm run storybook` | Catálogo de componentes em http://localhost:6006 |
| `npm run build-storybook` | Gera o catálogo estático (`storybook-static/`) |
| `npm run gen:types` | Gera `src/lib/api/schema.d.ts` a partir do contrato (OpenAPI) do back |

## Tipos da API

`src/lib/api/schema.d.ts` é **gerado**: não edite à mão. Quando o contrato do back mudar, com o back no ar:

```powershell
npm run gen:types
```

Por padrão lê `http://127.0.0.1:8000/openapi.json`. Para ler de um arquivo exportado pelo back (`python -m src.api.export_openapi --out openapi.json`), defina `NEXO_OPENAPI` com o caminho. O arquivo gerado fica no git, então o projeto compila sem o back no ar.

## Rotas

| Rota | Quem acessa |
|---|---|
| `/login` | Qualquer pessoa |
| `/app` | `user` e `admin` (o dono da conta também usa o produto) |
| `/admin` | Só `admin` |

O front só **redireciona** conforme o papel que o back devolve. Quem recusa o acesso de verdade é a API.

## Estrutura

```
src/app/            rotas (login, app, admin)
src/components/     ui (peças básicas), shell (menu, topo, menus), login
src/lib/            api (cliente tipado), auth, theme
src/fixtures/       dados fixos da casca (projetos e sessões de exemplo)
src/styles/         tokens de cor e tema, portados do poc-v2
.storybook/         configuração do catálogo (troca de tema na barra)
```

Cada estado do `poc-v2` que já foi construído tem uma *story* de mesmo nome no Storybook. Troque o tema (claro ou escuro) pela barra de ferramentas.
