# CHECKPOINT: a Configuração antiga foi aposentada (TASK-131)

**Data:** 2026-12-22 · **Estado:** commit LOCAL na branch `task/TASK-131-configuracao-aposentada` (base `8d87d83`,
`origin/main`). Sem push, sem deploy. Refaz a TASK-092 (`95294e1`), que conflitava com o `main`.
Registro: `BRAIN/tasks/TASK-131/`.

## Decisão

Do dono, 2026-11-23: este site é a vitrine e a porta para o Portal. Quem configura a clínica é o Portal
(Brain-Message-Frontend, tela **Contexto**).

## O que mudou

- **`/configuracao`** é uma página só (`app/(site)/configuracao/page.tsx`): faz
  `window.location.replace(PLATFORM_LOGIN_HREF)` ao abrir e mostra o link "Ir para o Portal". `?secao=`, `#gcal` e
  qualquer outro parâmetro são ignorados.
  - O endereço continua existindo por causa de favoritos e do brain-frontend (`lib/secretaria-app.ts`; em uso só
    `/configuracao#gcal`, no botão de `/calendar/connected`). O retorno do Google Agenda vai direto para o Portal
    (`PORTAL_POST_OAUTH_REDIRECT` na secretarIA).
  - O desvio é no navegador porque o endereço do Portal é variável de build; o `nginx.conf` não a enxerga.
- **Links:** aviso e 2 cartões de `/inicio`, aviso de `/agenda` e "Concluir configuração" de `/app/onboarding` usam
  `PLATFORM_LOGIN_HREF`.
- **`OnboardingBanner` passou para `/inicio`.** É a única entrada de `/app/onboarding` e só a tela apagada o montava.
  Com `WHATSAPP_ENABLED = false` ele não mostra nada.
- **Apagados:** a pasta antiga e o que só ela usava (`_components/Modal.tsx`, `_components/RadioPillGroup.tsx`).
- **Ficaram sem uso, não podados:** funções de configuração em `lib/secretaria-hub.ts` e `lib/manage-api.ts`, e parte
  de `lib/whatsapp-limits.ts`.

## Variável obrigatória no deploy

`NEXT_PUBLIC_PLATFORM_LOGIN_URL` (Build Arg) com o endereço completo do login do Portal. **Sem ela** o desvio cai em
`/entrar`, o login deste site, e os cartões "Configurações" e "Convidar equipe" ficam sem levar a lugar útil.

O Portal é outro domínio: a pessoa entra de novo lá, com a mesma conta.

## O Portal cobre a tela antiga?

Sim (conferido no código, `origin/main` de 2026-12-22). A tabela por função está em `BRAIN/tasks/TASK-131/TASK.md`.
A única opção sem equivalente é "Coletar convênio do paciente", que já não tinha efeito: a secretarIA a ignora
desde a TASK-090.

## Recuperar a tela antiga

`git show 8d87d83:"app/(site)/configuracao/page.tsx"` (commit já publicado em `main`).

## Validação

- Testes: antes 33 arquivos / 648 verdes; teste novo vermelho (12 de 12) antes do código; depois 26 / 483 verdes. A queda é
  só dos testes da tela apagada.
- `tsc.cmd --noEmit` limpo. `npm run build` ok com e sem a variável.
- Navegador, build estático servido localmente com a CSP do `nginx.conf`, Portal falso em `localhost:3113/login`:

| Caso | Resultado |
|---|---|
| Com a variável: `?secao=prof`, `#gcal`, `?status=success` | chega em `localhost:3113/login` |
| Botão Voltar depois do desvio | volta à página anterior, sem cair de novo no desvio |
| Scripts bloqueados | o link "Ir para o Portal" aparece com o endereço certo (sem as cores do tema) |
| `/inicio` com sessão e clínica sintéticas | aviso e 2 cartões apontam para o Portal; clique em "Convidar equipe" chega lá; nada de WhatsApp |
| Sem a variável | cai em `/entrar` |

- Não provado: imagem Docker/nginx de verdade, Portal real, `/agenda` e `/app/onboarding` no navegador (só por teste).
