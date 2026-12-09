// whatsapp-limits.ts — client-side mirror of the WhatsApp Cloud API display
// caps that secretarIA's backend enforces in
// `src/secretaria/core/whatsapp_limits.py`.
//
// WHY THIS EXISTS
// ---------------
// Three things the clinic types in this hub become the TITLE of a WhatsApp
// interactive-list row, and Meta caps that title at 24 characters — no
// wrapping, no scrolling, no ellipsis of its own:
//
//   professional name -> `prof|` rows  (InviteTeamMemberModal)
//   service name      -> `svc|`  rows  (ServiceEditorModal)
//   insurance plan    -> `ins|`  rows  (ContextSection, "Convênios aceitos")
//
// A clinic that invites "Dra. Maria Fernanda Albuquerque" gets a row that reads
// "Dra. Maria Fernanda Alb…", and nobody in the hub is told why.
//
// The backend has always truncated (so the send never fails), but truncating is
// damage control, not a fix: by then the name is already stored. The fix is to
// refuse the too-long name at the only place a human types it — the invite
// form — while the person is still looking at the field.
//
// NOT the security boundary: `ProfessionalCreate.name` on the backend still
// accepts up to 255 characters (schemas/professional.py) and a professional row
// can also be created from brain-api's own user name, which never passes
// through this form. Those paths keep landing on the backend truncation. This
// file is UX — it stops the clinic from *choosing* a name that will look
// broken.
//
// SERVICE AND INSURANCE ARE WARNINGS, NOT BLOCKS. The invite modal submits one
// thing, so refusing it costs the clinic nothing. /configuracao saves eight
// unrelated sections behind ONE "Salvar configuração", so blocking that on a
// long name — very likely one stored before this cap existed, possibly one the
// clinic never typed — would hold the greeting, the hours and the Pix policy
// hostage to it. Those two fields therefore show the message and stay saveable;
// the backend's marked truncation keeps the row readable meanwhile.
//
// DELIBERATELY NOT applied to the secretary half of InviteTeamMemberModal: a
// secretary has no `professionals` row and never appears in a WhatsApp list
// (see the modal's own header comment), so capping their name would be an
// invented restriction.

import { WHATSAPP_ENABLED } from "./whatsapp-flag";

// Meta's interactive-list row-title cap. Mirrors MAX_LIST_ROW_TITLE_CHARS in
// core/whatsapp_limits.py — keep the two in step.
//
// NOT to be confused with the 20-char *reply-button* cap
// (MAX_BUTTON_LABEL_CHARS): different element, different limit. A doctor row is
// a list row, so 24 is the number that applies here.
export const MAX_LIST_ROW_TITLE_CHARS = 24;

// Tooltip behind the "?" next to the field label (Field's `tip` prop).
// TASK-117: the limits also apply to the Portal; only the channel name in the texts is gated.
const LIST_SHOWN_ON = WHATSAPP_ENABLED ? "O WhatsApp" : "O chat da clínica";
const CUT_BY_CHANNEL = WHATSAPP_ENABLED
  ? "o WhatsApp corta nomes maiores"
  : "nomes maiores são cortados";

export const PROFESSIONAL_NAME_TIP =
  `${LIST_SHOWN_ON} mostra no máximo ${MAX_LIST_ROW_TITLE_CHARS} caracteres no nome de cada ` +
  "profissional quando o paciente escolhe com quem quer agendar. Nomes maiores " +
  "aparecem cortados para o paciente.";

// Shown in red under the field. Same wording for both states below, because
// from the clinic's point of view they are the same problem — the name does not
// fit — and two different sentences would just add noise.
export const PROFESSIONAL_NAME_LIMIT_MESSAGE =
  `Máximo de ${MAX_LIST_ROW_TITLE_CHARS} caracteres — ${CUT_BY_CHANNEL} ` +
  "na lista de profissionais.";

/**
 * Non-null when the name is genuinely INVALID (over the cap) — the caller must
 * block submission.
 *
 * With `maxLength` on the input this is unreachable by typing; it stays because
 * `maxLength` is a browser courtesy, not a guarantee (autofill, a paste some
 * browsers let through, or a future screen that edits an already-stored long
 * name all bypass it), and because it is the piece worth unit-testing.
 */
export function professionalNameError(name: string): string | null {
  return name.trim().length > MAX_LIST_ROW_TITLE_CHARS ? PROFESSIONAL_NAME_LIMIT_MESSAGE : null;
}

/**
 * True when the name sits exactly ON the cap.
 *
 * This is what a person actually experiences: `maxLength` swallows the 25th
 * keystroke in silence, so without this the field just stops responding and the
 * clinic assumes the keyboard broke. A name of exactly 24 characters is still
 * VALID and must stay submittable — the caller shows the message but keeps the
 * button enabled.
 */
export function isProfessionalNameAtLimit(name: string): boolean {
  return name.trim().length === MAX_LIST_ROW_TITLE_CHARS;
}

// ---------------------------------------------------------------------------
// Service name — ServiceEditorModal, Section 06 "Serviços oferecidos".
// Edited on the CLINIC's catalog row now, not per professional, so one
// correction fixes the row every doctor shows.
// ---------------------------------------------------------------------------

export const SERVICE_NAME_TIP =
  `${LIST_SHOWN_ON} mostra no máximo ${MAX_LIST_ROW_TITLE_CHARS} caracteres no nome de cada ` +
  "serviço quando o paciente escolhe o que quer agendar. Nomes maiores aparecem " +
  "cortados. Na lista de consultas já marcadas sobra ainda menos, porque a data " +
  "divide o mesmo espaço — nomes curtos leem melhor nas duas.";

export const SERVICE_NAME_LIMIT_MESSAGE =
  `Máximo de ${MAX_LIST_ROW_TITLE_CHARS} caracteres — ${CUT_BY_CHANNEL} ` +
  "na lista de serviços.";

/**
 * Non-null when the service name is over the cap.
 *
 * Unlike `professionalNameError`, the caller does NOT block saving on this —
 * see the note at the top of this file. It is a visible warning on the card
 * that owns the offending name.
 */
export function serviceNameError(name: string): string | null {
  return name.trim().length > MAX_LIST_ROW_TITLE_CHARS ? SERVICE_NAME_LIMIT_MESSAGE : null;
}

/** True exactly ON the cap — where `maxLength` starts swallowing keystrokes. */
export function isServiceNameAtLimit(name: string): boolean {
  return name.trim().length === MAX_LIST_ROW_TITLE_CHARS;
}

// ---------------------------------------------------------------------------
// Insurance plans — ContextSection, "Convênios aceitos"
// ---------------------------------------------------------------------------

export const INSURANCES_TIP =
  "Liste os convênios separados por vírgula. O bot informa o paciente e evita " +
  "agendamentos indevidos. Deixe em branco se for só particular. " +
  `Cada convênio vira uma opção na lista ${WHATSAPP_ENABLED ? "do WhatsApp" : "que o paciente vê"}, então precisa caber em ` +
  `${MAX_LIST_ROW_TITLE_CHARS} caracteres — nomes maiores aparecem cortados.`;

/**
 * Non-null when ANY plan is over the cap, naming the offenders.
 *
 * `maxLength` is useless here: the input holds N plans in one comma-separated
 * string, so a cap on the whole field would forbid a perfectly legal list of
 * three short plans. The rule is per ITEM, which is why this takes the already
 * split list rather than the raw text — callers pass
 * `toWireInsurances(csv) ?? []`, the very array the PUT sends, so the check and
 * the payload can never disagree about what counts as one plan.
 */
export function insurancesError(plans: string[]): string | null {
  const tooLong = plans.filter(p => p.trim().length > MAX_LIST_ROW_TITLE_CHARS);
  if (tooLong.length === 0) return null;
  const quoted = tooLong.map(p => `"${p.trim()}"`).join(", ");
  const subject =
    tooLong.length === 1
      ? `O convênio ${quoted} passa de`
      : `Estes convênios passam de`;
  return (
    `${subject} ${MAX_LIST_ROW_TITLE_CHARS} caracteres` +
    (tooLong.length === 1 ? "" : `: ${quoted}`) +
    (WHATSAPP_ENABLED
      ? " — o WhatsApp corta na lista que o paciente vê."
      : " — o nome aparece cortado na lista que o paciente vê.")
  );
}

// ---------------------------------------------------------------------------
// Count limits — TASK-082 (CONTRACT §e). Keep this block IDENTICAL in
// secretarIA-frontend and Brain-Message-Frontend (`lib/whatsapp-limits.ts`),
// and in step with secretarIA's `core/catalog_limits.py`.
//
// Why they exist: the patient's WhatsApp/Portal lists page through the
// catalogue, and the server refuses to GROW a list past these numbers.
// "No growth past the limit": a clinic already above a limit can still load,
// edit, reorder and remove — it just cannot add. So `canAdd` is the only thing
// the screens lock; everything else stays editable.
// ---------------------------------------------------------------------------

export const SERVICES_PER_PROFESSIONAL = 40;
export const SERVICES_PER_CLINIC = 120;
export const INSURANCE_PLANS_PER_CLINIC = 60;

// `detail.code` of the 422 the server answers when a save would grow a list
// past its limit: {"detail":{"code":"catalog_limit_exceeded","limit":N,"count":M}}.
export const CATALOG_LIMIT_EXCEEDED_CODE = "catalog_limit_exceeded";

export type CatalogLimitKind = "professionalServices" | "clinicServices" | "insurancePlans";

const CATALOG_LIMIT_BY_KIND: Record<CatalogLimitKind, number> = {
  professionalServices: SERVICES_PER_PROFESSIONAL,
  clinicServices: SERVICES_PER_CLINIC,
  insurancePlans: INSURANCE_PLANS_PER_CLINIC,
};

// "<limit> serviços por profissional" etc. — the phrase the warnings reuse.
const CATALOG_LIMIT_SUBJECT: Record<CatalogLimitKind, string> = {
  professionalServices: "serviços por profissional",
  clinicServices: "serviços por clínica",
  insurancePlans: "convênios por clínica",
};

export type CatalogLimitState = "ok" | "at-limit" | "over";

export type CatalogLimitStatus = {
  count: number;
  limit: number;
  // "34/40" — always shown, so the clinic sees how close it is.
  counter: string;
  state: CatalogLimitState;
  // False at or above the limit: the "add" controls lock, nothing else does.
  canAdd: boolean;
  // Words (the screens add an icon): never colour alone. Null while under.
  warning: string | null;
};

export function catalogLimitStatus(kind: CatalogLimitKind, rawCount: number): CatalogLimitStatus {
  const limit = CATALOG_LIMIT_BY_KIND[kind];
  const count = Math.max(0, Math.floor(rawCount));
  const subject = CATALOG_LIMIT_SUBJECT[kind];
  const base = { count, limit, counter: `${count}/${limit}` };
  if (count > limit) {
    return {
      ...base,
      state: "over",
      canAdd: false,
      warning:
        `Passou do limite de ${limit} ${subject}: são ${count}. Você pode continuar editando ` +
        "e remover itens, mas não dá para adicionar novos até ficar abaixo do limite.",
    };
  }
  if (count === limit) {
    return {
      ...base,
      state: "at-limit",
      canAdd: false,
      warning:
        `Chegou no limite de ${limit} ${subject}. Para adicionar outro, remova um antes.`,
    };
  }
  return { ...base, state: "ok", canAdd: true, warning: null };
}

// The server's 422 as a sentence for the clinic — never the raw code. The
// limit number tells which list it was (40 / 120 / 60 are all distinct).
export function catalogLimitErrorMessage(limit: number | undefined | null): string {
  const kind = (Object.keys(CATALOG_LIMIT_BY_KIND) as CatalogLimitKind[]).find(
    (k) => CATALOG_LIMIT_BY_KIND[k] === limit,
  );
  if (!kind) return "Esta lista chegou no limite e não aceita mais itens. Remova um e tente de novo.";
  return (
    `Não foi possível adicionar: o limite é de ${CATALOG_LIMIT_BY_KIND[kind]} ` +
    `${CATALOG_LIMIT_SUBJECT[kind]}. Remova um item e tente de novo.`
  );
}
