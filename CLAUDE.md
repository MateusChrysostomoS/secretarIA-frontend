# secretarIA-frontend

Frontend dedicado da **secretarIA** — um dos 3 domínios da Brain (Brain / precheck.com.br /
secretarIA), separado do `brain-frontend` em 2026-08-14. A **brain-api continua sendo a única
autoridade de identidade**: o mesmo login funciona aqui e no portal Brain.

Comece por `docs/CHECKPOINT_secretaria_frontend.md` — mapa de rotas, o que foi portado do
`brain-frontend` e o que ficou de fora (com o porquê), decisões da separação, lacunas
conhecidas e o guia de deploy no EasyPanel.

## Documentação

`docs/` é a fonte de verdade deste repo. Regra geral de quando/como atualizar (CHECKPOINT,
âncoras estáveis) em `AI_WORKFLOW.md` — aqui só o que diverge, se houver.

## Convenções deste repo

A skill `front-brain` (`TECH/.claude/skills/front-brain/`) cobre as convenções desta família
de repos e **substitui** a skill genérica `frontend` aqui. Em resumo:

- **Static export** (`output: "export"` → `/out`, servido por nginx). Sem SSR, sem
  `middleware.ts`, sem Server Actions, sem rota dinâmica — estado de "qual item abrir" vai
  por **query param** (`?id=`), nunca por `[id]/page.tsx`.
- **CSS puro escrito à mão**, sem Tailwind e sem lib de utility classes. Reutilize o
  vocabulário existente (`.btn--*`, `.pfield`, `.portal-toolbar`, `.ptable`, `.pbadge--*`).
- **Um cliente tipado por backend**: `lib/manage-api.ts` (brain-api) e `lib/secretaria-hub.ts`
  (hub da secretarIA). Não crie `fetch` solto fora deles. Ao adicionar uma chamada nova em
  `manage-api.ts`, siga o padrão de comentário `// MANAGE-API CALL SITE #N`.
- **`nginx.conf` é o único lugar de header de resposta** (sem processo Node em produção):
  headers de segurança, CSP, 404 e `robots.txt` têm armadilhas específicas deste deploy —
  a skill `static-export-nginx-hardening` cobre todas antes de você editar o arquivo.
- **`NEXT_PUBLIC_*` são assadas no build** pelos pares `ARG`/`ENV` do `Dockerfile` — setar só
  no painel do EasyPanel não tem efeito. Toda variável nova precisa do par na mesma tarefa.
- Texto de UI em **português**; nomes de componente/variável e comentários em **inglês**.
- Gates reais: `.\node_modules\.bin\tsc.cmd --noEmit` + `npm test` + `npm run build`
  (`npx tsc` é um pacote errado nesta máquina).
- **Este repo não usa ESLint, por decisão** (2026-08-30). O script `"lint": "next lint"`
  existia sem o pacote `eslint` sequer instalado e foi removido: `next lint` é depreciado
  na 15.5 e **sai no Next 16**, e sem config ele abre um prompt interativo que trava CI.
  Os `eslint-disable-line react-hooks/exhaustive-deps` que sobraram são documentação de
  intenção, não supressão de nada que rode — revise a lista de dependências à mão ao mexer
  neles. Raciocínio completo em `z_prompts/DECISAO_ARQ4_SEM_ESLINT.md`.

## Prompts prontos para rodar

Prompts de feature já roteirizados (contexto investigado, decisões de escopo já confirmadas
com o usuário) ficam em `TECH/BRAIN/z_prompts/` — convenção compartilhada entre os repos da
Brain, não uma pasta deste repo. Cole o conteúdo inteiro numa sessão nova quando for a hora
de executar:

- `z_prompts/PLANO_CONSOLIDACAO_PORTAL_BRAIN_MESSAGE.md` (gerado 2026-09-23, via
  `/prompt-generator`) — **este repo vira site de marketing do produto secretarIA.** As telas
  operacionais (`app/(site)/configuracao/`, `app/(site)/agenda/`) são portadas para o
  Brain-Message (Onda A do plano: `PROMPT_BRAIN_MESSAGE_MODULO_CONTEXTO_SECRETARIA.md` e
  `PROMPT_BRAIN_MESSAGE_MODULO_AGENDA.md`) e só depois removidas daqui por
  `PROMPT_SECRETARIA_FRONTEND_DESCOMISSIONAMENTO_OPERACIONAL.md` (Onda D — exige confirmação
  explícita do dono de que a migração está validada em produção antes do `git rm`). **NÃO
  EXECUTADO ainda; nenhum arquivo deste repo foi tocado por este plano até agora.**
- ~~`z_prompts/PROMPT_SECRETARIA_CONFIG_PROFISSIONAIS_NAO_CARREGA.md`~~ — **EXECUTADO
  2026-09-12, CORRIGIDO EM PRODUÇÃO E PROVADO AO VIVO.** Causa raiz: **nenhuma das 4 pistas
  do prompt.** O `CORS_ALLOW_ORIGINS` do serviço `secretaria_api` estava em formato JSON
  (`["https://a","https://b"]`), formato que o brain-api aceita desde `46b4eb3` mas que o
  parser da secretarIA — `split(",")` puro — partia em `["https://…` e `…"]`. Nenhuma das
  duas casa com o header `Origin`, então o hub respondia **400 `Disallowed CORS origin` a
  toda origem**. As três chamadas de `/tenants/me/*` morriam no preflight (sem status HTTP:
  `TypeError: Failed to fetch`, logado como `{"event":"config_load_failed","status":null}`),
  e como o roster é `Promise.all([getDoctorProfessionals, getProfessionals])`
  (`page.tsx:551`), o `getDoctorProfessionals` — que estava 200 — foi arrastado junto.
  **Nenhum código deste repo foi alterado**: a correção foi o valor do env em
  `secretaria_api`/`secretaria-worker` (formato vírgula) mais o parser da secretarIA passando
  a aceitar os dois formatos. Ver `secretarIA/docs/CHECKPOINT_cors_json_array_hub.md`.
  Lição para este repo: `status: null` num `config_load_failed` significa preflight/CORS,
  nunca um erro de aplicação — não procure o bug no cliente HTTP.
- `z_prompts/PROMPT_FABLE_secretaria_frontend_home_inicio.md` — cria a rota `/inicio` como
  nova home única do app (troca `/agenda` no papel de `PORTAL_HOME`), com cards de navegação
  pro resto do site (Agenda, Configuração) e ao menos um elemento de conteúdo liberado por
  `isOwner`. Resolve a lacuna: hoje não existe navegação persistente entre `/agenda` e
  `/configuracao` — um usuário só alcança a segunda digitando a URL. Reverte deliberadamente
  a decisão de "uma home só" tomada na separação de 2026-08-14 (decisão nº2 do CHECKPOINT) —
  use quando quiser essa reversão.
- `z_prompts/PROMPT_CONVENIO_CATALOGO_ACEITACAO_2_SECRETARIA_FRONTEND.md` (raiz de BRAIN, gerado
  2026-09-23) — **substituído pelo escopo ampliado do TASK-008** (`tasks/TASK-008/SPEC.md` em
  BRAIN), depois de revisão com o dono ter achado pendências reais (modo de aceitação sem default
  silencioso, catálogo extensível, convênio "Outro"). **EXECUTADO 2026-09-27 — BUILT, commit
  local (merge em `main`, não pushado/deployado): `InsuranceSection.tsx`/
  `ProfessionalInsuranceSection.tsx` novos, `lib/secretaria-hub.ts`/`hub-mapping.ts`/`types.ts`
  atualizados para o contrato de `secretarIA/docs/CHECKPOINT_convenio_catalogo.md` §10.5/10.6/10.7
  (backend TASK-006+TASK-008, também merge local, não deployado). Prova real em Chrome (claro e
  escuro, 22 screenshots) e revisão com 1 achado HIGH corrigido — ver
  `tasks/TASK-008/results/` em BRAIN.**
- `PROMPT_FEAT_42_...BANNER_FRONTENDS.md` foi **executado em 2026-08-29** — ver
  `docs/CHECKPOINT_config_gap_banner.md`. O prompt afirmava que o sinal viria de
  `GET /config`; ele vive em `GET /tenants/me/professionals`, e este app o lê pelo
  brain-api (`getDoctorProfessionals`), a MESMA fonte que o `brain-frontend` — por isso
  `lib/config-gap.ts` e `_components/ConfigGapBanner.tsx` são idênticos nos dois repos.

### Auditoria de rotas & requisições — 30/08/2026

Ordem de execução por onda (dependência por colisão de arquivo, não por tema):
`z_prompts/PLANO_EXECUCAO_AUDIT_FRONTEND.md`.

11 prompts gerados a partir de uma auditoria completa de produção (15 rotas sem sessão + 5
telas autenticadas, clínica real). Cada prompt já inclui uma investigação de confirmação
read-only feita em cima do achado original — vários números/causas do relatório original
estavam imprecisos ou errados, e cada prompt documenta a correção antes da tarefa. Ordem de
prioridade sugerida (impacto ÷ esforço, não gravidade pura): agenda → A11Y de componentes →
headers de nginx → guarda de sessão → o resto.

- `PROMPT_AUDIT_FRONTEND_AGENDA_DATAS_ERRADAS.md` — **crítico, comece por aqui.** A agenda
  mostra (e o WhatsApp de confirmação ao paciente cita) datas fixas de junho/2026; o raio do
  bug é maior do que a auditoria percebeu (`dayFull()`, `NowLine`, `MonthView` também
  hardcoded) e o mecanismo do bug de domingo é diferente do relatado (evento é buscado e
  descartado no mapeamento, não excluído da janela de busca).
- ~~`PROMPT_AUDIT_FRONTEND_A11Y_CTOGGLE_CSELECT.md`~~ — **EXECUTADO 2026-08-31** — ver
  `docs/CHECKPOINT_a11y_nomes_acessiveis.md`. Todo controle escrito à mão agora exige
  `label` obrigatório: **0** controles sem nome nas 3 superfícies, provado em Chrome real
  (nome acessível lido do próprio browser via CDP) + axe-core. **Não deployado** (exige
  rebuild da imagem). Três correções ao diagnóstico original: (1) das 3 chamadas de
  `CSelect` dentro de `<Field>`, só **1** tinha nome — um `<label>` envolvente prende no
  **primeiro** descendente rotulável, e o `<button>` do `HelpTip` vem antes dos filhos
  sempre que o `Field` tem `tip`; (2) `<label>` envolvendo **nomeia sim** um
  `<button role=switch>` — com o texto inteiro do label, ~300 caracteres, que é outro bug;
  (3) os 4 `<select>` do modal "Nova consulta" já tinham nome — o defeito ali era o
  `Toggle` local e um `<textarea>`. O axe **passa** o caso (1), então não serve sozinho
  como prova. Padrão virou a skill `custom-control-accessible-name`.
- ~~`PROMPT_AUDIT_FRONTEND_A11Y_CONTRASTE_LANDMARKS.md`~~ — **EXECUTADO 2026-08-31** — ver
  `docs/CHECKPOINT_a11y_contraste_landmarks.md`. **0 violações** de `color-contrast`,
  `region` e `aria-progressbar-name` nas 5 telas × 2 temas, e 0 também com o conjunto
  COMPLETO de regras do axe. **Não deployado** (exige rebuild da imagem). Correções ao
  diagnóstico: (1) os números do relatório usavam `--surface` como fundo, mas o fundo real
  de `/agenda` e `/configuracao` é `--page` (`.app-screen`) — **todos os contrastes eram
  piores** que o relatado (`--ink-faint` era 2.53:1, não 2.88:1); (2) são **seis** causas,
  não três, em 2 design systems — a que faltava é `#fff` sobre um FUNDO `--brand`
  (2.59:1 no escuro), que nenhuma variante de texto conserta, e que motivou o token novo
  `--on-brand`; (3) a "Causa 4" (toolbar da agenda) não era `--ink-soft` — esse token
  **nunca aparece** em violação nenhuma, eram `--ink-faint` mais o botão `Segmented`
  ativo. **Pendência de design:** a escala clara ficou comprimida (`--ink-soft` 4.93:1 vs
  `--ink-faint` 4.84:1) — ver §7 do checkpoint.
- ~~`PROMPT_AUDIT_FRONTEND_SEC_NGINX_HEADERS.md`~~ — **EXECUTADO 2026-08-30** — ver
  `docs/CHECKPOINT_nginx_hardening.md`. Headers de segurança, 404 de verdade e `robots.txt`
  prontos e verificados contra um nginx real; **ainda não deployado** (o `nginx.conf` só
  vale num rebuild da imagem). CSP: decidida a via permissiva com `'unsafe-inline'` — hash
  é inviável aqui, são 43 blocos inline com um build id que muda a cada `next build`, e o
  `/app/onboarding` ainda injeta o SDK da Meta em runtime. O padrão virou a skill
  `static-export-nginx-hardening`; o `brain-frontend` tem o mesmo problema e NÃO foi tocado.
- ~~`PROMPT_AUDIT_FRONTEND_SEC_TOKEN_STORAGE.md`~~ — **EXECUTADO 2026-09-01, COMMITADO,
  NÃO DEPLOYADO** — ver `docs/CHECKPOINT_sessao_cookie_httponly.md` (cobre os 3 repos, a
  ordem de deploy e o checklist pós-deploy). O refresh token saiu do `sessionStorage` e virou cookie
  `__Host-refresh_token` (`HttpOnly; Secure; SameSite=Lax; Path=/`) emitido pelo brain-api;
  o access token virou variável de módulo em `lib/manage-api.ts`. **Não há mais nada de
  sessão em `sessionStorage`/`localStorage`** — um teste de fonte trava isso.
  - O cookie só é first-party porque o `nginx.conf` agora faz proxy reverso do brain-api em
    `location /api/` e `NEXT_PUBLIC_MANAGE_API_BASE_URL` virou **`/api`**, um path. A
    versão ingênua da auditoria (`SameSite=None` cross-origin) teria quebrado o refresh
    silencioso em Safari/Firefox por ITP/ETP — em silêncio, só pra parte dos usuários.
  - Guarda CSRF: `X-Brain-Client: web`, exigido pelo brain-api **só** onde o cookie é a
    credencial (`/auth/refresh`) e **antes** da rotação. De propósito ausente no
    `/auth/logout`: um 403 ali deixaria o cookie vivo depois do portal já ter largado a
    sessão em memória, e o próximo reload religaria o usuário.
  - **A consequência que mais pega:** depois de um reload `getSession()` começa `null` pra
    quem está logado. Toda tela que decide na montagem passou a aguardar `ensureSession()`
    (`usePortalGuard`, `useSecretariaHub`, `/`, `/checkout/sucesso`, `SummaryStep`).
  - Armadilha encontrada que o prompt não previa: o "Modo médico" **não** tem perna de
    refresh própria — o cookie continua sendo o do admin. Sem `refreshable: false` na
    sessão impersonada, o primeiro 401 devolveria uma sessão de admin com a identidade do
    médico, em silêncio. Efeito colateral aceito: o Modo médico não sobrevive mais a um
    reload (o stash do admin saiu do `sessionStorage`).
  - Bug latente corrigido de passagem: `exchangeOnboardingToken`/`exchangeInviteToken` liam
    `email` de uma claim que o brain-api **nunca** emitiu, então a sessão trocada sempre
    ficava sem e-mail. Agora vem no corpo (`TokenResponse.email`).
  - Provado contra um nginx real (imagem Docker desta branch): `nginx -t` ok, `/api/health`
    responde do brain-api de PRODUÇÃO através do proxy com TLS verificado + SNI, os headers
    de segurança sobrevivem nas respostas `/api/`, 404 e `robots.txt` intactos, e o bundle
    não tem mais nenhuma referência à origem do brain-api.
  - **Falta deployar**, nesta ordem: brain-api → secretarIA-frontend → brain-frontend. A
    perna `refresh_token` no corpo JSON continua viva de propósito (aditivo) até os dois
    frontends estarem estáveis em produção; removê-la é sessão futura.
- ~~`PROMPT_AUDIT_FRONTEND_GUARDA_SESSAO.md`~~ — **EXECUTADO 2026-08-31.** ARQ-2 (botão
  "Sair" fantasma no modo demo) e ARQ-5 (`/` não redireciona sessão já autenticada)
  corrigidos; ARQ-3 (guard só client-side) ficou **deliberadamente de fora** — um script
  inline pré-hidratação duplicaria papéis/`PORTAL_HOME`/rotas protegidas de
  `portal-routes.ts`, o mesmo risco de divergência que a skill `portal-role-home` §2 já
  existe pra evitar. Armadilha que o prompt não previu: no ramo `accessDenied` de
  `/inicio`, `usePortalGuard` devolve `session: null` mesmo com sessão real em
  `sessionStorage` — gatear "Sair" só por esse campo apagaria a única saída justo ali; por
  isso as 2 telas de demo condicionam o botão a `session`, e as 2 chamadas de `/inicio` o
  mostram incondicionalmente. **Pendência:** confirmar se `/app/onboarding` e
  `/app/reativar` (as outras 2 telas de `usePortalGuard`) têm o mesmo ramo de acesso negado
  com sessão real e precisam da mesma exceção — não verificado ainda.
- `PROMPT_AUDIT_FRONTEND_API_CLIENTS_DIVERGENTES.md` — `manage-api.ts`/`secretaria-hub.ts`
  divergem de `brain-frontend`; a divergência real de `secretaria-hub.ts` é ~161 linhas, não
  as "1739" da auditoria (era mismatch de line-ending LF/CRLF entre os repos). Pede decisão
  de escopo (normalizar encoding vs. extrair pacote compartilhado).
- ~~`PROMPT_AUDIT_FRONTEND_BUILD_HIGIENE.md`~~ — **EXECUTADO 2026-08-30.** Next 15.1.6 →
  15.5.24 (31 advisories em `next` → 0) e o script `lint` morto removido. Os números de
  `npm audit` da auditoria original ("27 critical") estavam errados — eram 2 critical.
- ~~`PROMPT_AUDIT_FRONTEND_FONTES_LGPD.md`~~ — **EXECUTADO 2026-08-31** — ver
  `docs/CHECKPOINT_fontes_self_hosted.md`. As fontes agora são self-hosted por
  `next/font/google` (baixadas no build, servidas do próprio domínio): zero requisição a
  terceiro e zero IP vazado ao Google, provado em Chrome real contra o `out/`. Eram 7
  famílias mas só 6 tokens de fonte existem — **JetBrains Mono não era referenciada por
  nada** e foi removida. **Não deployado** (exige rebuild da imagem). O `brain-frontend`
  tem o mesmo `<link>` e ficou de fora, por escopo. Duas origens do Google viraram
  permissão morta na CSP do `nginx.conf`.
- ~~`PROMPT_AUDIT_FRONTEND_REQUISICOES_DUPLICADAS.md`~~ — **EXECUTADO, COMMITADO E
  DEPLOYADO 2026-08-31** — ver `docs/CHECKPOINT_requisicoes_duplicadas.md`. Rodou junto com
  A11Y_CONTRASTE_LANDMARKS, mesma working tree, sem colisão real. `getDoctorProfessionals` (`lib/manage-api.ts`) ganhou cache+single-flight
  por sessão (molde do `getHubToken`), TTL de 5s, `invalidateDoctorProfessionals` no topo
  de `reloadRoster()`, e `prefetch={false}` nos 2 `<Link>` de `app/(auth)/page.tsx`.
  Correção ao diagnóstico: **era 1 tela, não 3** — só `/configuracao` duplicava
  `/doctor/professionals`; `/agenda` e `/inicio` só têm o `ConfigGapBanner` como
  consumidor, nunca houve o que deduplicar lá. Bug pego só por mutation test: derrubar o
  in-flight sozinho não bastava — uma request antiga (iniciada antes de uma mutação) podia
  resolver DEPOIS da nova e sobrescrever o roster fresco; a correção usa o mesmo
  `generationRef`/epoch que `hydrate()` já usa. PERF-3: confirmado que `/doctor/onboarding`
  não passa por `getHubToken` (endpoint errado no relatório original), e
  `Access-Control-Max-Age: 600` já estava setado — não era item aberto. **Provado ao vivo
  em produção** (clínica real): `/configuracao` 2→1 (8→7 chamadas por mount, load duro e
  navegação client-side), `/agenda`/`/inicio` seguem em 1 sem regressão; as 4 propriedades
  do cache (single-flight, TTL, invalidação, imutabilidade do array) foram testadas contra
  o bundle minificado deployado sem mutar dado de clínica nenhuma. Padrão virou convenção
  documentada em `front-brain` §4.
- `PROMPT_AUDIT_FRONTEND_UX_ONBOARDING.md` — código de erro cru da Meta em
  `/app/onboarding` (ex.: "auth_cancelled"); `/app/reativar` não mostra dias restantes,
  só total e prazo final.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

TASK-082: contadores e limite do catálogo (40 por profissional, 120 por clínica, 60 convênios) na Configuração; mesclado no `main` local, sem deploy: `docs/CHECKPOINT_limites_catalogo.md`. **Obsoleto desde a TASK-092** (a tela foi apagada).

TASK-092 (2026-11-23): a **Configuração antiga foi aposentada** — `/configuracao` só redireciona para o Portal (`PLATFORM_LOGIN_HREF`); quem configura a clínica é o Portal (Contexto). Branch `task/TASK-092-site-vitrine`, LOCAL, sem push/deploy: `docs/CHECKPOINT_configuracao_aposentada.md` (inclui a lista do que ainda existe além da vitrine). Referências a `app/(site)/configuracao/` neste arquivo e nos prompts acima são históricas.
