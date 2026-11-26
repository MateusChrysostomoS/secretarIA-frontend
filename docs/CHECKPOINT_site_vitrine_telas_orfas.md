# CHECKPOINT — site vitrine: telas órfãs apagadas (TASK-093)

Estado: **LOCAL** — commitado na branch `task/TASK-093-pagamento-portal`, **não** enviado, **não** deployado.
Decisão do dono (2026-11-25): "pode apagar as telas órfãs". Desenho: `BRAIN/tasks/TASK-093/DESIGN.md` (decisão 7).

## Por que eram órfãs
Este site é só vitrine + links para os outros sites da Brain. Cadastro, pagamento, reativação e convite vivem no
`brain-frontend`, e **todas** as URLs que a brain-api emite (retorno do Stripe, e-mails) apontam para lá. Aqui nada
linkava para essas telas (a landing tem teste que proíbe o link de cadastro; `SIGNUP_HREF` só era usado pela própria
tela de cancelado).

## O que saiu
- Rotas: `/cadastro`, `/checkout/sucesso`, `/checkout/cancelado`, `/convite`, `/app/reativar` (e suas pastas, 26 arquivos).
- Só eles usavam: `app/(site)/_components/CheckoutTrialNotice.tsx`, `app/(site)/_lib/launch.ts` (gate de pré-lançamento
  do cadastro; o gate equivalente continua no `brain-frontend`), a constante `SIGNUP_HREF` (+ teste).
- `/calendar/connected` (retorno do Google Agenda) também saiu, por decisão do dono (2026-11-25): o backend da secretarIA volta o navegador para o Portal em `/contexto` (montado a partir de `BRAIN_MESSAGE_PUBLIC_URL`), nunca para este site; o `checkout.css` que ela emprestava foi junto.
- `app/__tests__/nginx-hardening.test.ts`: tirada a página de convite da lista de telas com token na URL.

## O que NÃO foi mexido (de propósito)
- `/app/onboarding` (WhatsApp) **fica**: segue em uso até a virada do WhatsApp (Plano 3 etapa b).
- `lib/manage-api.ts` (cliente compartilhado + seus testes) fica inteiro; funções que só o cadastro/reativar/convite
  chamavam (`createPublicCheckoutSession`, `getOnboardingStatus`, `restartTestWindow`, `acceptInvite`…) viram código sem
  chamador — limpar depois, com cuidado, junto de `catalogRequiresWhatsappCoexistence`.
- `nginx.conf` e `public/robots.txt` ainda citam `/convite/` (regra de `no-referrer` e `Disallow`): inofensivas com a
  rota apagada (404), removê-las é limpeza opcional.

## Guarda
`app/__tests__/orphan-screens-removed.test.ts`: as pastas não existem, nenhum arquivo-fonte linka para elas, e as telas
vivas (`/inicio`, `/agenda`, `/configuracao`, `/entrar`, `/app/onboarding`, recuperação de
senha) continuam.

## Validação (2026-11-25)
Base (`origin/main` = `93aa6bd`): `npm test` 32 arquivos / 640 testes, `tsc --noEmit` 0, `npm run build` ok.
Depois: `npm test` 32 arquivos / 639 testes, `tsc` 0, `npm run build` ok; `out/` não tem mais `cadastro`, `checkout`,
`convite` nem `app/reativar`.

## ⚠ Antes de deployar este repo (decisão do dono, fora do código)
A brain-api monta os links de convite e de reativação como `{FRONTEND_BASE_URL}/convite?token=…` e
`{FRONTEND_BASE_URL}/app/reativar`. Se em produção esse endereço base apontar para **este** site (e não para o
`brain-frontend`), os convites e links de reativação **já enviados** passam a dar 404 depois do deploy. Ninguém conferiu
o valor em produção (proibido ler variáveis do Easypanel). Conferir antes de publicar.

## Não provado
Nada visto no navegador (as telas só deixaram de existir; prova = teste de fonte + build estático).

## Variáveis de ambiente (o que o dono precisa conferir no EasyPanel)
Ver o relatório `BRAIN/tasks/TASK-093/results/plano1-brain-frontend.md`, seção "Variáveis de ambiente":
`FRONTEND_BASE_URL` (serviço brain-api) e `BRAIN_MESSAGE_PUBLIC_URL` (brain-api, secretaria_api e secretaria-worker).
