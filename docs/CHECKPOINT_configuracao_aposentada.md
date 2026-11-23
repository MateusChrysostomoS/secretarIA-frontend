# CHECKPOINT — a "Configuração" antiga do site foi aposentada (TASK-092)

**Data:** 2026-11-23 · **Estado:** FEITO LOCAL na branch `task/TASK-092-site-vitrine` (base
`93aa6bd`) · **Sem push, sem deploy.** Registro da tarefa: `BRAIN/tasks/TASK-092/`.

## Decisão

Do dono, 2026-11-23: *"essa página de configuração do secretaria-frontend pode ser acabada e
ser deletada. secretaria-frontend serve apenas para a landing page e para colocar hyperlink para
entrar no portal."* Quem configura a clínica é o Portal (Brain-Message-Frontend, tela
**Contexto**). A tela antiga salvava a clínica inteira junto com o profissional e passaria a
falhar para o médico não-gestor depois da TASK-091 (achado M5 da revisão).

Escopo foi o **plano mínimo** (`BRAIN/tasks/TASK-091/PLANO_SITE_SECRETARIA_SO_VITRINE.md`): só a
Configuração sai. O que mais ainda existe no site está listado no fim deste arquivo.

## O que mudou

- **`app/(site)/configuracao/` virou uma página mínima** (`page.tsx`): ao abrir, faz
  `window.location.replace(PLATFORM_LOGIN_HREF)` e mostra o link visível "Ir para o Portal"
  (para quem está sem script ou com redirecionamento lento). `?secao=` é ignorado de propósito.
  - **Por que no navegador e não no nginx:** o site é export estático e o endereço do Portal é
    variável de **build** (`NEXT_PUBLIC_PLATFORM_LOGIN_URL`, par ARG/ENV já existente no
    `Dockerfile`). O `nginx.conf` é arquivo estático e não enxerga essa variável.
  - **Se a variável estiver vazia no build**, `PLATFORM_LOGIN_HREF` cai em `/entrar` (login do
    próprio site) — comportamento já existente de `lib/platform-links.ts`.
  - `robots.txt` continua com `Disallow: /configuracao/` (a página é só um desvio; não deve
    ser indexada).
- **Fim do checkout (`/checkout/sucesso`, 3 saídas) e aceite de convite (`/convite`)** agora fazem
  `window.location.replace(PLATFORM_LOGIN_HREF)` em vez de `router.replace("/configuracao")`.
  Navegação completa porque o Portal é outra origem.
  - **Efeito a conhecer:** o cookie de sessão `__Host-refresh_token` é preso ao domínio deste
    site, então quem chega ao Portal pelo fim do checkout/convite **precisa entrar de novo lá**
    (mesma conta da brain-api). Não é bug; é consequência de dois domínios.
- **`/inicio` (3 pontos: aviso "corrigir", cartões "Configurações" e "Convidar equipe"),
  `/agenda` (aviso "corrigir") e `/app/onboarding` ("Concluir configuração")** apontam para
  `PLATFORM_LOGIN_HREF`.
- **Apagado** (`git rm`): toda a pasta antiga (`components/` 23 arquivos, `lib/` 10 arquivos,
  `page.tsx` de ~1.200 linhas, 8 arquivos de teste + `fixtures.ts`) e dois componentes que só ela
  usava: `app/(site)/_components/Modal.tsx` e `_components/OnboardingBanner.tsx`. Prova de que
  mais nada importava: grafo de importação (arquivos sem importador, calculado por script
  descartável) deu exatamente esses dois como únicos órfãos novos.
- **Testes novos:** `app/__tests__/configuracao-retired.test.ts` (15) — a rota só redireciona,
  nenhum `href`/`fixHref`/`router.replace|push` do site aponta para `/configuracao`, e os 8
  pontos acima usam `PLATFORM_LOGIN_HREF`.
- **Testes ajustados:** `control-accessible-names` (saíram `CToggle`/`CSelect`/`ToggleRow`/
  `NumberField`; ficam `Select`/`Toggle` da agenda e `Switch` do onboarding),
  `session-affordances` e `app-shell-viewport` (só a agenda), `portal-routes` (rota morta
  trocada por `/entrar/`). `nginx-hardening` ficou como estava: o `Disallow` continua valendo.

## Validação (2026-11-23, worktree `TASK-092`)

- Antes (base `93aa6bd`): `npm test` → 32 arquivos / **640** testes verdes.
- Teste novo isolado, antes da implementação: **14 de 15 falhando** (vermelho), como deve ser.
- Depois: `npm test` → 25 arquivos / **480** testes verdes (−8 arquivos apagados, +1 novo);
  `tsc.cmd --noEmit` limpo; `npm run build` ok (23 páginas, `/configuracao` ainda exportada).
- Sem lint (este repo não usa ESLint, por decisão de 2026-08-30).
- **Não** provado no navegador: o redirecionamento em si é `window.location.replace` numa página
  estática; o teste cobre a fiação como texto (sem jsdom). Prova real = abrir `/configuracao/`
  num build com `NEXT_PUBLIC_PLATFORM_LOGIN_URL` definido.

## O que ainda existe no site além da vitrine (decisão do dono)

Cada item abaixo ainda tem quem mande gente para ele (brain-api, Stripe, e-mail) — por isso
**não** foram apagados nesta tarefa:

| Rota | O que faz | Quem manda gente para lá |
|---|---|---|
| `/cadastro`, `/checkout/sucesso`, `/checkout/cancelado` | assinatura da clínica com pagamento | landing, brain-api, Stripe |
| `/app` (volta do Stripe `?checkout=…`), `/app/reativar` | reativar assinatura | e-mail da brain-api |
| `/app/onboarding` | conectar o WhatsApp (Meta) | o próprio site |
| `/calendar/connected` | volta do Google Agenda | Google (OAuth) |
| `/convite` | aceitar convite antigo | e-mail da brain-api |
| `/entrar`, `/esqueci_senha/*` | login e recuperação de senha antigos | o próprio site |
| `/inicio`, `/agenda` | início e agenda antigos (duplicam o Portal) | o próprio site |
| `lib/manage-api.ts`, `lib/secretaria-hub.ts`, `lib/whatsapp-limits.ts`, `lib/config-gap.ts` | clientes e helpers compartilhados; **ficaram com exports sem uso** que só a tela antiga chamava (não foram podados — limpeza à parte) | — |

Para o site virar **só vitrine**, o Portal precisa antes assumir cadastro/checkout, conexão do
WhatsApp, reativação e convite — hoje ele não tem nada disso.
