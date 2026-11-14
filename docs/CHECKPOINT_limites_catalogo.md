# CHECKPOINT — Contadores e limite do catálogo na Configuração (TASK-082)

Estado (2026-11-14, S7): **mesclado no `main` local** (merge `task/TASK-082-limits-ui`); **sem push, sem deploy.**
Visão geral da tarefa: `../secretarIA/docs/CHECKPOINT_listas_paginadas.md`.

## O que entrou onde

- **Limites** — `lib/whatsapp-limits.ts` (40 serviços por profissional, 120 por clínica — só ativos —, 60 convênios);
  cópia idêntica no Brain-Message-Frontend.
- **Tela** — `app/(site)/configuracao/components/CatalogLimitNote.tsx` (contador "n/40", "n/120", "n/60"; no limite,
  aviso com palavras + ícone, não só cor), usado em `ServicesSection.tsx` e `InsuranceSection.tsx`; adicionar além do
  limite fica bloqueado com mensagem clara. Clínica que já passou do limite vê o aviso e continua editando/apagando.
- **Erro do servidor** — `lib/secretaria-hub.ts` traduz o 422 `catalog_limit_exceeded` para português (nunca o código cru).

## Prova

`npm test` 30 arquivos / 633 testes (S7, árvore mesclada). `tsc --noEmit`/`npm run build` falham só nas páginas de
marketing (`gsap`/`lenis`/`motion` não instalados — pré-existente). Sem conferência no navegador (a tela exige clínica
logada; a mesma tela no Brain-Message-Frontend é a superfície viva).

## Deploy

Depois de secretarIA (API + worker) → brain-api → Brain-Message-Frontend. Nenhum `NEXT_PUBLIC_*` novo. Não autorizado.
