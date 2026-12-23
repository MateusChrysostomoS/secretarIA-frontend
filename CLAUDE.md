# secretarIA-frontend

Site de vitrine da secretarIA e poucas telas antigas do hub. Cadastro, compra e convite vivem no brain-frontend. Next.js com export estático.

## Comandos
- Instalar: `npm ci`
- Testes: `npm test`
- Tipos: `.\node_modules\.bin\tsc.cmd --noEmit` (não `npx tsc`)
- Build: `npm run build`
- Sem ESLint, por decisão.

## Armadilhas
- Export estático: detalhe usa `?id=`, não rota dinâmica.
- `NEXT_PUBLIC_*` entra só no build.
- Os cabeçalhos de segurança estão só no `nginx.conf`. Um `add_header` dentro de um `location` apaga os herdados.
- `status: null` em `config_load_failed` é falha de CORS ou preflight, não erro da rota.

## Convenções
- CSS à mão. UI em português, código em inglês.
- Só dois clientes HTTP: `lib/manage-api.ts` (brain-api) e `lib/secretaria-hub.ts` (secretarIA).
- Token de acesso só em memória; `ensureSession()` na montagem. O refresh é cookie httpOnly de mesma origem; não voltar a `SameSite=None`.
- `X-Brain-Client: web` vai no refresh e fica de fora do logout, de propósito.
- `/configuracao` só leva ao Portal; defina `NEXT_PUBLIC_PLATFORM_LOGIN_URL` no build. Sem ela o build passa, mas "Entrar" abre o login antigo.
- Textos legais só em `docs/legal/`.
- WhatsApp escondido por `lib/whatsapp-flag.ts`, não apagado.

`docs/` é a fonte; atualize depois de validar.

Texto anterior deste arquivo: `_arquivo/2026-12-22/CLAUDE-antigo.md` (histórico; não seguir).
