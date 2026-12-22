# TASK-117: WhatsApp escondido (nada apagado)

Estado: commit local na branch `task/TASK-117-esconder-whatsapp`. Sem push e sem deploy.
Base: `a0bc4ac` (`main`). Tag local do estado anterior: `whatsapp-antes-de-esconder`.

## Interruptor

`lib/whatsapp-flag.ts` → `WHATSAPP_ENABLED = false` (constante de código, sem variável de ambiente).
`true` devolve as telas e os textos da base. Guia de religar: `tasks/TASK-117/WHATSAPP_RELIGAR.md`
(workspace BRAIN). Testes dos dois estados: `app/(site)/__tests__/whatsapp-switch.test.ts`, que também
falha se um arquivo de `app/(site)` ou `app/(auth)` citar WhatsApp sem ler o interruptor.

## O que fica escondido ou muda com o interruptor desligado

| Arquivo | Componente / função | Desligado |
|---|---|---|
| `app/(site)/app/onboarding/page.tsx` | `OnboardingPage` | Só "WhatsApp em breve" e link para `/agenda`. `ActivationScreen` (e com ela `ActivateButton`, SDK da Meta, `StateTimeline`, `PauseToggles`) não é montada |
| `app/(site)/_components/OnboardingBanner.tsx` | `OnboardingBanner` | Não busca nada nem renderiza (era o único link para a ativação) |
| `app/(site)/agenda/modals.tsx` | `NewApptModal` | Sem "Enviar confirmação no WhatsApp" e sem prévia; envio `false` (mensagem `null`); campo "Telefone" |
| `app/(site)/agenda/modals.tsx` | `CancelModal` | Sem janela de 24h, cobrança, link `wa.me`; `notify_outside_window` sempre `false`; texto fala do chat da clínica |
| `app/(site)/agenda/modals.tsx` | `RescheduleModal` (hoje não é aberto por nenhuma tela) | Sem prévia de mensagem; botão "Remarcar" |
| `app/(site)/agenda/page.tsx` | `openCancel`, `cancelAppt` | Não consulta `cancel-preview`; o aviso na tela vem de `patient_notice` (`agenda/lib/cancel-notice.ts`) |
| `app/(site)/agenda/drawer.tsx` | `Drawer`, `APPOINTMENT_HINT` | "via secretarIA"; dica cita só o Google Calendar |
| `app/(site)/configuracao/page.tsx` | cabeçalho | "o chat da clínica" |
| `configuracao/components/ContextSection.tsx` | `ContextSection` | Texto do chat; parágrafo do número de WhatsApp escondido |
| `configuracao/components/MessagesSection.tsx` | `MessagesSection`, `GreetingComposer`, `GreetingButtonsPreview` | Texto do chat; ícone neutro |
| `configuracao/components/AddressFields.tsx` | `AddressFields` | "respostas aos pacientes" |
| `configuracao/components/ServiceEditorModal.tsx` | `ConfirmReach` | "para o paciente no chat da clínica" |
| `lib/whatsapp-limits.ts` | textos de dica e limite | Mesmos limites, sem o nome do canal |
| `app/(site)/inicio/page.tsx` | cartão Configurações | Texto do chat |
| `app/(auth)/entrar/page.tsx` | subtítulo | "atendimento da clínica" |

Como o aviso chega hoje (conferido na secretarIA, `appointment_release.notify_cancelled_patient`):
cancelamento de paciente do Portal vai para o chat; os demais só por WhatsApp. A criação de consulta
pela agenda (`POST /tenants/me/calendar/appointments`) não envia mensagem nenhuma.

> **TASK-131 (2026-12-22):** a tela `/configuracao` foi apagada; as linhas `configuracao/*` acima não existem mais e o
> interruptor não as traz de volta (os textos equivalentes vivem no Portal). `OnboardingBanner` agora é montado em
> `/inicio`. Ver `CHECKPOINT_configuracao_aposentada.md`.

## O que continua de propósito

- Landing `/`: já dizia só "WhatsApp em breve" (preso por `app/__tests__/landing-page.test.ts`).
- Telefone de contato do paciente.
- Código de ativação, `lib/manage-api.ts`, limites de caracteres e testes.
- `nginx.conf` (CSP libera `connect.facebook.net`) e `Dockerfile`: sem mudança.
- Ícones `whatsapp` e variante `wa` em `_shared/ui.tsx` e `BrandIcon.tsx`.

## Dúvidas em aberto

- `docs/legal` cita WhatsApp (política: cadastro "telefone de WhatsApp", áudio enviado pelo
  WhatsApp, 13.3 tela de conexão, seção 14; termos 2.3). Não editado.
- Os botões de pausar lembretes por e-mail (`PauseToggles`), inclusive o de configuração pendente,
  só existem na tela de ativação e somem junto com ela.
- Já na base, ao religar: "Enviar confirmação no WhatsApp" na Nova consulta não envia nada
  (`createAppt` ignora a mensagem).

## Textos legais (2026-12-10)

Privacidade e termos deixaram de descrever o WhatsApp como serviço em uso. Texto anterior, na íntegra, em
`docs/legal/arquivo/*.com-whatsapp.md` (não é publicado). Estes textos NÃO seguem o interruptor: ao religar,
revisar e restaurar os trechos à mão. Ver `tasks/TASK-117/WHATSAPP_RELIGAR.md`.
