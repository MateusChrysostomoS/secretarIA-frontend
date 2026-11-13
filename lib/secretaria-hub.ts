// secretaria-hub — typed client for secretarIA's doctor-hub API. Base URL is
// env-driven (NEXT_PUBLIC_SECRETARIA_HUB_BASE_URL); no hardcoded domain.
// Mirrors lib/manage-api.ts's style, but auth works differently: every call
// here needs a short-lived, purpose-scoped "hub token" minted by brain-api
// (see getSecretariaHubToken in lib/manage-api.ts), NOT the brain-api user JWT.
// The hub token is kept in module memory only (never sessionStorage/localStorage)
// and re-minted on demand — it is intentionally not refreshable.
//
// Endpoints consumed here (see secretarIA src/secretaria/api/hub/*.py):
//   GET  /tenants/me/config                                   -> getTenantConfig
//   PUT  /tenants/me/config                                   -> updateTenantConfig
//   GET  /tenants/me/calendar/events?start=&end=               -> listCalendarEvents
//   POST /tenants/me/calendar/appointments                     -> createAppointment
//   POST /tenants/me/calendar/appointments/{id}/cancel         -> cancelAppointment
//   POST /tenants/me/calendar/appointments/{id}/reschedule     -> rescheduleAppointment
//   POST /tenants/me/calendar/blocks                           -> createBlock
//   GET  /tenants/me/calendar/oauth/start                      -> startCalendarOauth
//   POST /tenants/me/calendar/disconnect                       -> disconnectCalendar
//   POST /tenants/me/professionals/{id}/calendar                -> createProfessionalCalendar

import {
  getSecretariaHubToken,
  ManageApiError,
  type Session,
} from "./manage-api";
import { CATALOG_LIMIT_EXCEEDED_CODE, catalogLimitErrorMessage } from "./whatsapp-limits";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

// Base URL for secretarIA's hub API. Empty in dev unless configured — callers
// should check hubConfigured() before attempting a call. Trailing slashes are
// stripped so `SECRETARIA_HUB_BASE + "/tenants/me/config"` never doubles a "/".
export const SECRETARIA_HUB_BASE = (
  process.env.NEXT_PUBLIC_SECRETARIA_HUB_BASE_URL ?? ""
).replace(/\/+$/, "");

// Whether a hub base URL is configured at all. Pages use this (combined with
// entitlement) to decide whether the real data path is available.
export function hubConfigured(): boolean {
  return SECRETARIA_HUB_BASE.length > 0;
}

// ---------------------------------------------------------------------------
// Token management — module-memory cache + single-flight mint
// ---------------------------------------------------------------------------

// Refuse to hand out a token with less than this much life left; the caller
// would likely lose the race with the request round-trip otherwise.
const TOKEN_SAFETY_MARGIN_MS = 30_000;

type CachedToken = { token: string; expiresAt: number };

// Keyed by the OWNING session's identity (tenantId + brain-api access token),
// never just "the last one minted". Login is a client-side route push (no
// full page reload — app/(SignOut)/login/page.tsx), so a single browser tab
// can hold hub tokens for more than one account/tenant within the same
// 60-minute HUB_TOKEN_EXPIRE_MINUTES window (e.g. testing an old clinic, then
// logging into a new one). A single unkeyed cache would silently keep serving
// the FIRST tenant's token to every later session — every hub GET/PUT would
// read/write the wrong clinic's config with no error surfaced anywhere.
const tokenCache = new Map<string, CachedToken>();
const mintsInFlight = new Map<string, Promise<string>>();

function sessionKey(session: Session): string {
  return `${session.tenantId}:${session.token}`;
}

async function mintHubToken(session: Session, key: string): Promise<string> {
  const { hubToken, expiresIn } = await getSecretariaHubToken(session);
  tokenCache.set(key, { token: hubToken, expiresAt: Date.now() + expiresIn * 1000 });
  return hubToken;
}

// Returns a live hub token, minting a fresh one via brain-api when this
// session's cache entry is empty or about to expire. Concurrent callers for
// the SAME session share one in-flight mint. Throws ManageApiError (notably
// 403 `secretaria_not_entitled`) when brain-api refuses to mint.
export async function getHubToken(session: Session): Promise<string> {
  const key = sessionKey(session);
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt - Date.now() > TOKEN_SAFETY_MARGIN_MS) {
    return cached.token;
  }
  let inFlight = mintsInFlight.get(key);
  if (!inFlight) {
    inFlight = mintHubToken(session, key).finally(() => {
      mintsInFlight.delete(key);
    });
    mintsInFlight.set(key, inFlight);
  }
  return inFlight;
}

// Drop this session's cached token so the next getHubToken() call mints
// fresh. Used by hubFetch's 401 retry path.
function invalidateHubToken(session: Session): void {
  tokenCache.delete(sessionKey(session));
}

// ---------------------------------------------------------------------------
// Low-level fetch
// ---------------------------------------------------------------------------

// Error carrying the HTTP status, same shape as ManageApiError. `.message` is
// FastAPI's `detail` — normally a plain string, but a few endpoints (the
// per-professional calendar creation errors below) send a structured
// `{code, message}` object instead so callers can branch without parsing
// prose. `.code` is only ever set for those; every other hub error keeps
// working exactly as before (`.message` a plain string, `.code` undefined).
export class HubApiError extends Error {
  status: number;
  code?: string;
  // The raw structured `detail` object, when the endpoint sent one. Some
  // errors carry more than a code and a sentence: the catalog's 409s attach
  // the clashing `service` (or the `similar` names) so the UI can offer "use
  // the existing one" instead of only saying no. Kept as the parsed object
  // rather than re-fetching, because the server already decided which row it
  // meant. `undefined` for the plain-string errors, which is most of them.
  detail?: Record<string, unknown>;
  constructor(status: number, message: string, code?: string, detail?: Record<string, unknown>) {
    super(message);
    this.name = "HubApiError";
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

// Known structured error codes from POST .../professionals/{id}/calendar
// (see createProfessionalCalendar below) — exported so callers can branch
// on HubApiError.code without hardcoding the string twice.
export const HUB_ERROR_CLINIC_CALENDAR_NOT_CONNECTED = "clinic_calendar_not_connected";
export const HUB_ERROR_GOOGLE_RECONNECT_REQUIRED = "google_reconnect_required";

// Service catalog (POST/PATCH /tenants/me/services, and every config save).
// `service_already_exists` carries the clashing row under `detail.service`;
// `similar_service_exists` carries the near-miss names under `detail.similar`
// and is the ONLY one `?force=true` can override — an exact duplicate is
// forbidden by a database constraint, not by a policy.
export const HUB_ERROR_SERVICE_ALREADY_EXISTS = "service_already_exists";
export const HUB_ERROR_SIMILAR_SERVICE_EXISTS = "similar_service_exists";
// A save referenced a catalog id this clinic no longer has (someone retired
// it in another tab). `detail.service_ids` lists them.
export const HUB_ERROR_UNKNOWN_SERVICE_IDS = "unknown_service_ids";

async function rawHubFetch(
  path: string,
  token: string,
  opts: RequestInit = {},
): Promise<Response> {
  return fetch(SECRETARIA_HUB_BASE + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
      ...(opts.headers || {}),
    },
  });
}

async function parseHubResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const rawDetail: unknown = body?.detail;
    let message: string;
    let code: string | undefined;
    let detail: Record<string, unknown> | undefined;
    if (typeof rawDetail === "string") {
      // The common shape — every hub error except the two below.
      message = rawDetail;
    } else if (
      rawDetail &&
      typeof rawDetail === "object" &&
      typeof (rawDetail as { message?: unknown }).message === "string"
    ) {
      // Structured {code, message} shape (calendar creation 422/409).
      message = (rawDetail as { message: string }).message;
      const rawCode = (rawDetail as { code?: unknown }).code;
      code = typeof rawCode === "string" ? rawCode : undefined;
      detail = rawDetail as Record<string, unknown>;
    } else if (
      rawDetail &&
      typeof rawDetail === "object" &&
      typeof (rawDetail as { code?: unknown }).code === "string"
    ) {
      // {code, ...} WITHOUT a message (TASK-082: catalog_limit_exceeded carries
      // limit/count only). Keep the code and detail; the text is the status
      // text, never the raw code.
      code = (rawDetail as { code: string }).code;
      detail = rawDetail as Record<string, unknown>;
      message = res.statusText;
    } else {
      message = res.statusText;
    }
    // A save that would grow a list past its limit: say so in Portuguese.
    if (code === CATALOG_LIMIT_EXCEEDED_CODE) {
      message = catalogLimitErrorMessage(Number(detail?.limit));
    }
    throw new HubApiError(res.status, message, code, detail);
  }
  // 204 (e.g. disconnect on some deployments) has no body.
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// hubFetch — mints/reuses the hub token and calls the hub API. On a 401 it
// invalidates the cached token, mints ONCE fresh, and retries ONCE; a second
// 401 (or any other non-2xx, e.g. a 403 entitlement refusal) throws. Never loops.
export async function hubFetch<T>(
  session: Session,
  path: string,
  opts: RequestInit = {},
): Promise<T> {
  const token = await getHubToken(session);
  const res = await rawHubFetch(path, token, opts);
  if (res.status === 401) {
    invalidateHubToken(session);
    const fresh = await getHubToken(session);
    const retryRes = await rawHubFetch(path, fresh, opts);
    return parseHubResponse<T>(retryRes);
  }
  return parseHubResponse<T>(res);
}

// Re-export so callers can branch on the token-mint error without importing
// manage-api directly just for this.
export { ManageApiError };

// ---------------------------------------------------------------------------
// Wire types — mirror secretarIA's pydantic schemas (snake_case on the wire)
// ---------------------------------------------------------------------------

export type TimeWindowWire = { start: string; end: string }; // "HH:MM"

// Google Calendar integration mode (Onboarding & Multi-Professional follow-up).
// "per_professional" (default): each professional may connect their own Google
// account — unchanged single-professional-era behavior. "shared_account": the
// clinic connects ONE Google account and every professional gets a secondary
// calendar CREATED by the backend inside that account (see
// createProfessionalCalendar below). Switching modes is non-destructive on the
// backend — it only changes which flow is offered going forward.
export type GoogleCalendarMode = "per_professional" | "shared_account";

export type AppointmentTypeWire = {
  name: string;
  // The canonical clinic service this entry IS (secretarIA models/service.py).
  // Optional only because entries written before the catalog existed have none
  // and still resolve by normalized name — but everything this app writes from
  // now on carries it, and that link is what lets the backend answer "which
  // other doctor offers the same service?" when a patient rebooks a cancelled
  // consult (services/flow_router.py::rebooking_candidates).
  service_id: string | null;
  description: string | null;
  duration_min: number;
  is_active: boolean;
  sort_order: number;
  price: string | null;
  long_description: string | null;
  // Pre-visit instructions shown to the patient when booking this type (e.g.
  // fasting, documents to bring). Same shape on read and write.
  requirements: string[];
};

// Structured clinic address (Onboarding & Multi-Professional contract §10).
// Every field optional — the clinic may fill in only what it knows.
export type AddressWire = {
  line?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
};

// GET/PUT /tenants/me/config response (schemas/config.py::TenantConfigRead).
//
// `greeting_buttons` REMOVED (2026-08 round): the WhatsApp first-contact
// buttons are no longer clinic-editable text. secretarIA now ships a FIXED
// product-level set — [Agendar] [Gerenciar consulta] [Outro] since the
// trio-gerenciar round — routed server-side (Agendar/Gerenciar
// deterministically; Outro is the explicit LLM hand-off). GET no longer
// returns the field at all, and PUT silently ignores it if a caller still
// sends it (never persisted). See FIXED_GREETING_BUTTONS in
// configuracao/components/MessagesSection.tsx for the local, read-only
// display of this fixed set.
// The token `greeting_preview_template` uses to mark the clinic's slot —
// mirrors secretarIA's services/greeting_template.py::PREVIEW_PLACEHOLDER.
// This is the ONLY piece of the frame duplicated on this side, and it is one
// short literal rather than the copy itself, precisely so the two cannot
// diverge in any way a reader would fail to notice.
export const GREETING_PREVIEW_PLACEHOLDER = "{{descricao}}";

export type TenantConfigWire = {
  clinic_name: string;
  // The ONE clinic-authored slot in the first-contact WhatsApp greeting. The
  // greeting itself is a FIXED product frame now (secretarIA
  // services/greeting_template.py) that supplies the automated-assistant
  // disclosure, the "no medical advice here" line, the button guidance and the
  // emergency escape — `greeting_message` is gone from this wire entirely, the
  // same way `greeting_buttons` went before it.
  clinic_description: string | null;
  // DERIVED, read-only. The rendered frame for THIS clinic with the slot
  // replaced by `GREETING_PREVIEW_PLACEHOLDER`, so the hub can interpolate what
  // the clinic is typing and show a live preview. Served by the backend on
  // purpose: re-typing 800+ chars of frame copy here would guarantee the
  // preview and the message patients actually receive drift apart.
  greeting_preview_template: string;
  // DERIVED, read-only. How many characters of `clinic_description` still fit
  // for THIS clinic — it SHRINKS as `clinic_name` grows, because the whole
  // rendered greeting has to fit WhatsApp's 1024-char interactive body. Never
  // hardcode it here; a stale copy would let the UI accept a description the
  // server then rejects with a 422.
  clinic_description_max: number;
  returning_greeting_message: string | null; // capped at 1024 chars server-side
  // Ready-made message the secretary sends/uses right after a patient's
  // consult (send automation comes later; today it is stored + surfaced).
  post_consult_message: string | null;
  // Reference knowledge the AI consults to ANSWER patient questions after a
  // consult (recovery care, when to book the return visit, how exam results
  // are delivered) — not sent verbatim.
  post_consult_knowledge: string | null;
  language: string;
  timezone: string;
  google_calendar_id: string;
  appointment_duration_min: number;
  business_hours: Record<string, TimeWindowWire[]>;
  appointment_types: AppointmentTypeWire[];
  initial_flows: Record<string, unknown>;
  is_active: boolean;
  // True when a Google Calendar refresh token is stored for this tenant.
  calendar_connected: boolean;
  // Which Google Calendar integration flow this tenant uses — see
  // GoogleCalendarMode above. Defaults to "per_professional" server-side.
  google_calendar_mode: GoogleCalendarMode;
  // Structured clinic address (Feature 1) — null when never filled in.
  address: AddressWire | null;
  // `insurances` (free-text string[]) REMOVED here (TASK-008,
  // CHECKPOINT_convenio_catalogo.md §10.7): the clinic's accepted plans are no
  // longer a tenant-config field at all — they live in the catalog-backed
  // `insurance_mode`/`insurance-plans` endpoints below. Sending this key in a
  // PUT here is silently ignored by the backend (TenantConfigUpdate has no
  // `extra="forbid"`), so it is not merely unused, it is a dead field.
  // When true, secretarIA asks the patient about their convênio during booking.
  collect_insurance: boolean;
  // Pix deposit policy ("Sinal via Pix" section) — charges a partial deposit
  // via Asaas when the appointment is booked. The backend only actually
  // charges while the add-on is active on the plan; these fields stay
  // readable/writable regardless, so the policy can be prepared in advance.
  pix_deposit_enabled: boolean;
  pix_deposit_percent: number;
  pix_refund_window_hours: number;
  pix_retention_policy: "total" | "partial";
  pix_partial_refund_percent: number;
  pix_reschedule_limit: number;
  // Whether the tenant has a live Asaas (PSP) connection — READ-ONLY, derived
  // by the backend. The Asaas API key itself is provisioned by the Brain team
  // during onboarding and is never exposed to or editable from this form.
  asaas_connected: boolean;
};

// PUT /tenants/me/config body (schemas/config.py::TenantConfigUpdate) — every
// field optional, partial update (backend applies exclude_unset semantics).
export type TenantConfigUpdatePayload = Partial<{
  clinic_description: string | null;
  returning_greeting_message: string | null;
  post_consult_message: string | null;
  post_consult_knowledge: string | null;
  language: string;
  timezone: string;
  google_calendar_id: string;
  appointment_duration_min: number;
  business_hours: Record<string, TimeWindowWire[]>;
  appointment_types: AppointmentTypeWire[];
  initial_flows: Record<string, unknown>;
  is_active: boolean;
  address: AddressWire | null;
  collect_insurance: boolean;
  pix_deposit_enabled: boolean;
  pix_deposit_percent: number;
  pix_refund_window_hours: number;
  pix_retention_policy: "total" | "partial";
  pix_partial_refund_percent: number;
  pix_reschedule_limit: number;
  google_calendar_mode: GoogleCalendarMode;
  // asaas_connected is READ-ONLY (TenantConfigWire only) — intentionally
  // absent here; it can never be part of a PUT body.
}>;

// GET /tenants/me/calendar/events item (schemas/calendar.py::CalendarEventRead).
export type CalendarEventWire = {
  id: string;
  summary: string | null;
  start: string;
  end: string;
  /**
   * Local `Appointment.id`, or null when the Google event has no local row.
   * `id` is Google's event id and the write endpoints do not accept it — this
   * is the one the cancel/reschedule calls take.
   */
  appointment_id?: string | null;
};

// AppointmentStatus enum values (models/appointment.py::AppointmentStatus).
export type AppointmentStatusWire =
  | "scheduled"
  | "cancelled"
  | "rescheduled"
  | "confirmed"
  | "attended"
  | "no_show";

// AppointmentRead response shared by create/cancel/reschedule/block.
export type AppointmentWire = {
  id: string;
  tenant_id: string;
  patient_id: string | null;
  conversation_id?: string | null;
  google_event_id: string;
  google_event_link?: string | null;
  appointment_type?: string | null;
  start_at?: string | null;
  end_at?: string | null;
  phone: string | null;
  status: AppointmentStatusWire;
  created_at: string;
  updated_at: string;
};

export type AppointmentCreatePayload = {
  start: string; // ISO datetime
  end: string; // ISO datetime
  summary: string;
  description?: string;
  phone?: string | null;
  patient_id?: string | null;
};

export type BlockCreatePayload = {
  start: string;
  end: string;
  summary?: string;
  description?: string;
};

export type AppointmentCancelPayload = {
  confirm: boolean;
  /**
   * The doctor's REASON, not the message body. secretarIA renders it into the
   * standard "O médico X desmarcou a sua consulta!" text; omitted/blank simply
   * drops the justification line, and the patient is notified either way.
   */
  justification?: string | null;
  /**
   * Authorises the PAID template when the patient is outside the 24h window.
   * Defaults false server-side, so a client that does not know about the cost
   * cannot incur it.
   */
  notify_outside_window?: boolean;
};

export type AppointmentReschedulePayload = {
  new_start: string;
  new_end: string;
  custom_message?: string | null;
};

// ---------------------------------------------------------------------------
// Typed wrappers
// ---------------------------------------------------------------------------

// GET /tenants/me/config — current tenant config (never includes secrets).
export function getTenantConfig(session: Session): Promise<TenantConfigWire> {
  return hubFetch<TenantConfigWire>(session, "/tenants/me/config");
}

// PUT /tenants/me/config — partial update; only provided fields are applied.
//
// LEGACY for the Configuração screen: saving that screen means writing the
// tenant AND one professional, and doing it with this call plus a second one
// leaves a half-saved clinic when the second fails. Use
// updateHubConfiguration below; this stays exported as its fallback and for
// callers that genuinely only touch tenant-level fields.
export function updateTenantConfig(
  session: Session,
  patch: TenantConfigUpdatePayload,
): Promise<TenantConfigWire> {
  return hubFetch<TenantConfigWire>(session, "/tenants/me/config", {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

// ---------------------------------------------------------------------------
// Transactional configuration save (PUT /tenants/me/configuration)
// ---------------------------------------------------------------------------

// Body for the aggregate save. `professional_id` and `professional` travel as
// a pair — the backend rejects one without the other, since an id with no
// patch is a no-op that still looks like a write.
export type HubConfigurationUpdatePayload = {
  tenant?: TenantConfigUpdatePayload;
  professional_id?: string;
  professional?: ProfessionalConfigUpdatePayload;
};

// Both halves come back as the backend persisted them, built by the same
// readers the GETs use — so a caller can hydrate straight from this response
// and a later GET will agree with it.
export type HubConfigurationWire = {
  tenant: TenantConfigWire;
  professional: ProfessionalWire | null;
};

// PUT /tenants/me/configuration — saves the tenant config and (optionally) one
// professional's config in a SINGLE server-side transaction. Either both land
// or neither does; there is no state where the clinic's greeting changed but
// the professional's hours did not.
export function updateHubConfiguration(
  session: Session,
  body: HubConfigurationUpdatePayload,
): Promise<HubConfigurationWire> {
  return hubFetch<HubConfigurationWire>(session, "/tenants/me/configuration", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

/**
 * Does this error mean "the deployed backend predates the transactional
 * endpoint" — as opposed to "the save genuinely failed"?
 *
 * Only a 404/405 on the route itself qualifies. A 5xx, a timeout or a 422 are
 * REAL failures and must surface as failures: dressing them up as a version
 * mismatch would silently downgrade to the two-PUT path and reintroduce the
 * very half-save this endpoint exists to prevent.
 *
 * Exists solely for the rollout window, when a new frontend bundle can reach
 * an older API. Delete it once the backend is deployed everywhere.
 */
export function isLegacyBackend(error: unknown): boolean {
  return error instanceof HubApiError && (error.status === 404 || error.status === 405);
}

// GET /tenants/me/calendar/events?start=&end= — agenda read model for a window.
export function listCalendarEvents(
  session: Session,
  startIso: string,
  endIso: string,
): Promise<CalendarEventWire[]> {
  const qs = `?start=${encodeURIComponent(startIso)}&end=${encodeURIComponent(endIso)}`;
  return hubFetch<CalendarEventWire[]>(session, "/tenants/me/calendar/events" + qs);
}

// POST /tenants/me/calendar/appointments — create a consultation.
export function createAppointment(
  session: Session,
  payload: AppointmentCreatePayload,
): Promise<AppointmentWire> {
  return hubFetch<AppointmentWire>(session, "/tenants/me/calendar/appointments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// POST /tenants/me/calendar/blocks — block a slot, no patient notification.
export function createBlock(
  session: Session,
  payload: BlockCreatePayload,
): Promise<AppointmentWire> {
  return hubFetch<AppointmentWire>(session, "/tenants/me/calendar/blocks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * GET /tenants/me/calendar/appointments/{id}/cancel-preview
 *
 * What cancelling would COST, read before the doctor commits. Outside Meta's
 * 24h window WhatsApp accepts no free-form message and notifying means a
 * billed template — so the hub asks first instead of charging silently.
 */
export type CancelPreviewWire = {
  inside_window: boolean;
  professional_name: string | null;
  /** Empty when unconfigured — do not quote a price the server did not give. */
  template_cost_brl: string;
  cost_is_estimate: boolean;
  whatsapp_link: string | null;
};

export function getCancelPreview(
  session: Session,
  appointmentId: string,
): Promise<CancelPreviewWire> {
  return hubFetch<CancelPreviewWire>(
    session,
    `/tenants/me/calendar/appointments/${appointmentId}/cancel-preview`,
  );
}

// POST /tenants/me/calendar/appointments/{id}/cancel
export function cancelAppointment(
  session: Session,
  appointmentId: string,
  payload: AppointmentCancelPayload,
): Promise<AppointmentWire> {
  return hubFetch<AppointmentWire>(
    session,
    `/tenants/me/calendar/appointments/${appointmentId}/cancel`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}

// POST /tenants/me/calendar/appointments/{id}/reschedule
export function rescheduleAppointment(
  session: Session,
  appointmentId: string,
  payload: AppointmentReschedulePayload,
): Promise<AppointmentWire> {
  return hubFetch<AppointmentWire>(
    session,
    `/tenants/me/calendar/appointments/${appointmentId}/reschedule`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}

// GET /tenants/me/calendar/oauth/start — Google consent URL. The caller does
// a full-page redirect to it (window.location.assign), it does not fetch it.
export async function startCalendarOauth(session: Session): Promise<string> {
  const data = await hubFetch<{ authorization_url: string }>(
    session,
    "/tenants/me/calendar/oauth/start",
  );
  return data.authorization_url;
}

// POST /tenants/me/calendar/disconnect — forgets the Calendar refresh token
// and forces the tenant offline (is_active=False) on the backend.
export function disconnectCalendar(
  session: Session,
): Promise<{ status: string; is_active: boolean }> {
  return hubFetch<{ status: string; is_active: boolean }>(
    session,
    "/tenants/me/calendar/disconnect",
    { method: "POST" },
  );
}

// GET /tenants/me/calendar/health — do the stored Google credentials still
// WORK? Checked live against Google by secretarIA
// (services/tenant_config.py::calendar_credential_health).
//
// Every other Calendar flag this client reads is a PRESENCE flag:
// TenantConfigWire.calendar_connected, ProfessionalWire.has_calendar and
// calendar_source all say "a token is stored". A token Google has since expired
// or revoked is still stored, so all of them stay green while the bot cannot
// read or book a single slot — which is how a shared_account clinic sat on
// "Conectado", with no professional row able to do anything about it, while no
// patient could book (2026-09-12). This is the only read that tells them apart.
//
// Slower than the config GETs (one bounded Google call per credential), so it
// is its own request and never gates hydration. A 404/405 is a backend that
// predates the route (isLegacyBackend) and means "cannot tell", never "broken".
// Callers re-check the body before trusting it — a type is erased at runtime
// (configuracao/lib/calendar-health.ts::normalizeCalendarHealth).
export type CalendarCredentialStatus = "ok" | "disconnected" | "reconnect_required" | "unavailable";

export type CalendarHealthWire = {
  // The clinic's own Google account. "disconnected" = no token stored at all.
  clinic: CalendarCredentialStatus;
  // Only professionals whose OWN token was checked, which happens in
  // per_professional mode only. Absent = not checked (shared_account never
  // books with an own token), never "broken".
  professionals: {
    professional_id: string;
    status: Exclude<CalendarCredentialStatus, "disconnected">;
  }[];
};

export function getCalendarHealth(session: Session): Promise<CalendarHealthWire> {
  return hubFetch<CalendarHealthWire>(session, "/tenants/me/calendar/health");
}

// ---------------------------------------------------------------------------
// Professionals (Onboarding & Multi-Professional contract §10) — per-professional
// config/calendar, consumed by the Configuração page's "Profissionais" section
// and the per-professional Services/Availability/Google forms (Feature C3/C4).
// ---------------------------------------------------------------------------

// GET /tenants/me/professionals item — a key-for-key mirror of the backend's
// `ProfessionalListItem` (secretarIA/src/secretaria/schemas/professional.py),
// whose exact key set is pinned by `test_list_shape_is_whitelisted` over there.
//
// IT USED TO DECLARE `calendar_connected: boolean` AS REQUIRED, and the backend
// has never sent a key by that name — the honest one is `has_calendar`. Because
// TypeScript checks the declaration and not the payload, every read of it
// type-checked and evaluated to `undefined`, so /doctor/perfil showed "Agenda
// não conectada" (and offered to connect) for doctors whose agenda the backend
// considered available. That is why this type is now a literal mirror: invent a
// property here and nothing fails until a user sees it.
//
// The three-state config fields need care. `business_hours` /
// `appointment_types` are the professional's OWN stored value, flattened to
// `{}` / `[]` when they have none — which cannot, on its own, distinguish
// "inherits the clinic's config" from "has an empty config of their own".
// `*_inherited` answers that, and is OPTIONAL on purpose: it is absent when
// talking to a backend that predates it, and `undefined` must be handled as
// "this backend cannot tell me" rather than silently read as `false`.
export type ProfessionalWire = {
  id: string;
  name: string;
  google_calendar_id: string | null;
  is_active: boolean;
  created_at: string;
  specialty: string | null;
  about: string | null;
  context_doctor_message: string | null;
  business_hours: Record<string, TimeWindowWire[]>;
  appointment_types: AppointmentTypeWire[];
  has_calendar: boolean;
  // Whose Google credential covers this professional. Additive next to
  // `has_calendar` (invariant, enforced backend-side: has_calendar ===
  // calendar_source !== "none"), because "an agenda is available" and "THIS
  // doctor connected one" are different facts and one boolean cannot carry
  // both. Optional for the same deploy-order reason as the flags below.
  calendar_source?: ProfessionalCalendarSource;
  has_hours: boolean;
  has_services: boolean;
  complete: boolean;
  // Absent against an older backend — see the note above. `undefined` means
  // unknown, never `false`.
  business_hours_inherited?: boolean;
  appointment_types_inherited?: boolean;
};

// "professional" = this doctor's own connection; "tenant" = covered by the
// clinic's; "none" = nothing connected.
export type ProfessionalCalendarSource = "professional" | "tenant" | "none";

// THE runtime image of the type above, and the reason it exists: a TypeScript
// type is erased, so nothing at runtime — and nothing in a test — could ever
// notice that `calendar_connected` was declared here and never sent by the
// backend. `Record<keyof Required<ProfessionalWire>, true>` makes the compiler
// reject both halves of that drift: a key declared on the type but missing
// here, and a key here that the type does not declare.
//
// lib/__tests__/secretaria-hub.test.ts then checks this list against the
// backend's `ProfessionalListItem` key set (itself pinned by
// `test_list_shape_is_whitelisted` in secretarIA). Between the two, inventing a
// property fails at build or in CI instead of in front of a doctor.
const PROFESSIONAL_WIRE_KEY_MAP: Record<keyof Required<ProfessionalWire>, true> = {
  id: true,
  name: true,
  google_calendar_id: true,
  is_active: true,
  created_at: true,
  specialty: true,
  about: true,
  context_doctor_message: true,
  business_hours: true,
  appointment_types: true,
  has_calendar: true,
  calendar_source: true,
  has_hours: true,
  has_services: true,
  complete: true,
  business_hours_inherited: true,
  appointment_types_inherited: true,
};

export const PROFESSIONAL_WIRE_KEYS = Object.keys(
  PROFESSIONAL_WIRE_KEY_MAP,
) as (keyof Required<ProfessionalWire>)[];

/**
 * Light runtime check of one professional row against the contract above.
 * Returns the keys the payload is missing and the ones it carries that this
 * client does not know about — categorical output only, never a value, so the
 * result is safe to log.
 *
 * `missing` is not automatically a bug: the optional keys are absent on purpose
 * against a backend that predates them (see ProfessionalWire). It is the
 * REQUIRED ones going missing that means the two sides have drifted.
 */
export function inspectProfessionalWire(raw: unknown): {
  missing: string[];
  unexpected: string[];
} {
  const keys = new Set(Object.keys((raw ?? {}) as Record<string, unknown>));
  return {
    missing: PROFESSIONAL_WIRE_KEYS.filter((key) => !keys.has(key)),
    unexpected: [...keys].filter(
      (key) => !PROFESSIONAL_WIRE_KEYS.includes(key as keyof Required<ProfessionalWire>),
    ),
  };
}

// GET /tenants/me/professionals — list with per-professional completeness/
// calendar status, used to populate the Profissionais section and the
// professional selector chip row above Services/Availability.
export function getProfessionals(session: Session): Promise<ProfessionalWire[]> {
  return hubFetch<ProfessionalWire[]>(session, "/tenants/me/professionals");
}

// PUT /tenants/me/professionals/{id}/config body — every field optional,
// partial update (mirrors TenantConfigUpdatePayload's exclude_unset semantics).
//
// `business_hours` / `appointment_types` are THREE-STATE, and all three are
// reachable from here on purpose (backend: ProfessionalConfigUpdate):
//   omitted -> leave the stored value alone
//   null    -> stop having an own value; inherit the clinic's again
//   {} / [] -> an own override that is empty; inherit nothing
// `null` is spelled out in the type because omitting it is what forced this
// screen to send `{}` for an inheriting professional — which now means
// something entirely different from what it used to.
export type ProfessionalConfigUpdatePayload = Partial<{
  business_hours: Record<string, TimeWindowWire[]> | null;
  appointment_types: AppointmentTypeWire[] | null;
  specialty: string | null;
  about: string | null;
  context_doctor_message: string | null;
  google_calendar_id: string | null;
}>;

// PUT /tenants/me/professionals/{id}/config — saves one professional's hours,
// services, specialty/about/context, and calendar id. Professional-scoped
// requests are validated server-side to belong to the caller's tenant.
export function updateProfessionalConfig(
  session: Session,
  professionalId: string,
  patch: ProfessionalConfigUpdatePayload,
): Promise<ProfessionalWire> {
  return hubFetch<ProfessionalWire>(
    session,
    `/tenants/me/professionals/${professionalId}/config`,
    { method: "PUT", body: JSON.stringify(patch) },
  );
}

// GET /tenants/me/professionals/{id}/calendar/oauth/start — Google consent URL
// scoped to one professional (the OAuth `state` signs tenant_id AND
// professional_id so the callback routes the refresh token to
// professional_credentials instead of the tenant-level row).
export async function startProfessionalCalendarOauth(
  session: Session,
  professionalId: string,
): Promise<string> {
  const data = await hubFetch<{ authorization_url: string }>(
    session,
    `/tenants/me/professionals/${professionalId}/calendar/oauth/start`,
  );
  return data.authorization_url;
}

// POST /tenants/me/professionals/{id}/calendar/disconnect — forgets that
// professional's Calendar refresh token only (tenant-level connection, if any,
// is untouched).
export function disconnectProfessionalCalendar(
  session: Session,
  professionalId: string,
): Promise<{ status: string }> {
  return hubFetch<{ status: string }>(
    session,
    `/tenants/me/professionals/${professionalId}/calendar/disconnect`,
    { method: "POST" },
  );
}

// POST /tenants/me/professionals/{id}/calendar — "shared_account" mode only.
// Creates (idempotently — 200 either way, `created` tells the two cases apart)
// a secondary Google Calendar for this professional INSIDE the clinic's own
// connected Google account; the backend always uses the clinic's credentials
// for this call, never the professional's own. No body.
export type CreateProfessionalCalendarResult = {
  professional_id: string;
  google_calendar_id: string;
  created: boolean;
};

// Throws HubApiError with `.code`:
//   422 HUB_ERROR_CLINIC_CALENDAR_NOT_CONNECTED — the clinic hasn't connected
//     Google yet (point the caller at GoogleSection's connect flow).
//   409 HUB_ERROR_GOOGLE_RECONNECT_REQUIRED — the clinic's stored token
//     predates the calendar-creation scope, or Google has expired/revoked it
//     (point the caller at "Reconectar").
// Callers should branch on `.code`, not `.message` — the message is
// display-ready pt-BR copy from the backend, but the code is what's stable.
export function createProfessionalCalendar(
  session: Session,
  professionalId: string,
): Promise<CreateProfessionalCalendarResult> {
  return hubFetch<CreateProfessionalCalendarResult>(
    session,
    `/tenants/me/professionals/${professionalId}/calendar`,
    { method: "POST" },
  );
}

// ---------------------------------------------------------------------------
// MANAGE-API CALL SITE N/A — secretarIA hub: the clinic's SERVICE CATALOG.
//
// `services` is a real table on the secretarIA side, one row per service per
// clinic, with a stable id (secretarIA models/service.py). A professional does
// not own a copy of "Limpeza"; they reference the clinic's one row and add only
// what is genuinely theirs — price, duration, and whether they offer it.
//
// That indirection is what the product needs it for: when a doctor cancels and
// the patient wants to rebook, the backend asks "who else offers THIS service?"
// by id (services/service_catalog.py::professionals_offering), not by comparing
// strings — so "Limpeza" and "limpeza dental" cannot hide half the roster.
// ---------------------------------------------------------------------------

// GET /tenants/me/services row. Includes RETIRED rows (`is_active: false`) so
// the hub can show and un-retire them; the patient-facing surfaces filter them
// out themselves.
export type ServiceWire = {
  id: string;
  name: string;
  description: string | null;
  long_description: string | null;
  requirements: string[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
  // Ids of the ACTIVE professionals who currently offer this service. Drives
  // the "também oferecido por" line, and the warning shown before a rename or
  // a retirement — both of which change what those doctors offer, because they
  // all point at this one row.
  professional_ids: string[];
};

export type ServiceCreatePayload = {
  name: string;
  description?: string | null;
  long_description?: string | null;
  requirements?: string[];
  is_active?: boolean;
  sort_order?: number;
};

export type ServiceUpdatePayload = Partial<ServiceCreatePayload>;

// The clinic's whole catalog.
export function getServices(session: Session): Promise<ServiceWire[]> {
  return hubFetch<ServiceWire[]>(session, "/tenants/me/services");
}

// Create one canonical service.
//
// Throws HubApiError with `.code`:
//   409 HUB_ERROR_SERVICE_ALREADY_EXISTS — the same service under another
//     spelling. `detail.service` is the existing row: use it, do not retry.
//   409 HUB_ERROR_SIMILAR_SERVICE_EXISTS — a near-miss ("Limpeza" when
//     "Limpeza Dental" exists). `detail.similar` lists the names. This is the
//     ONLY one `force` overrides, and overriding it is a deliberate "no, these
//     really are two different services".
export function createService(
  session: Session,
  payload: ServiceCreatePayload,
  opts: { force?: boolean } = {},
): Promise<ServiceWire> {
  const qs = opts.force ? "?force=true" : "";
  return hubFetch<ServiceWire>(session, "/tenants/me/services" + qs, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Rename, edit the copy, or retire one service.
//
// A rename here renames it for EVERY professional at once — nobody stores the
// name. Warn with `professional_ids` before calling this.
export function updateService(
  session: Session,
  serviceId: string,
  payload: ServiceUpdatePayload,
): Promise<ServiceWire> {
  return hubFetch<ServiceWire>(session, `/tenants/me/services/${serviceId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// POST /tenants/me/professionals/calendars — the BULK counterpart of
// createProfessionalCalendar above: one dedicated Google Calendar for every
// active professional that has none yet, inside the clinic's connected
// account.
//
// This is what makes "Conta única da clínica" mean something. Choosing that
// mode is one decision about the whole clinic, so the hub calls this right
// after the save that sets it, instead of leaving one button per doctor to
// find. Idempotent: a doctor who already has a calendar is counted under
// `already` and never sent to Google twice, so retrying is always safe.
export type ProfessionalCalendarBulkItem = {
  professional_id: string;
  name: string;
  google_calendar_id: string | null;
  created: boolean;
  // Per-row failure code (e.g. "calendar_unavailable") when OTHER rows
  // succeeded. Null on success.
  error: string | null;
};

export type ProfessionalCalendarBulkResult = {
  created: number;
  already: number;
  failed: number;
  items: ProfessionalCalendarBulkItem[];
};

// Throws HubApiError with the same two whole-clinic `.code`s as the singular
// call (`clinic_calendar_not_connected` 422, `google_reconnect_required` 409).
// A failure that affects only SOME professionals is not an exception — it
// comes back as `failed` plus per-row `error`s, because the calendars that did
// get created are already real.
export function createProfessionalCalendars(
  session: Session,
): Promise<ProfessionalCalendarBulkResult> {
  return hubFetch<ProfessionalCalendarBulkResult>(
    session,
    "/tenants/me/professionals/calendars",
    { method: "POST" },
  );
}

// ---------------------------------------------------------------------------
// Insurance (convênio) — catalog + acceptance modes (TASK-008).
//
// Consumes secretarIA's api/hub/insurance.py, contract §10.5 of
// docs/CHECKPOINT_convenio_catalogo.md. Replaces the free-text
// `TenantConfigWire.insurances` field removed above: the clinic's accepted
// plans, its acceptance mode, and each professional's own subset now live on
// their own dedicated endpoints, saved immediately (like the service
// catalog's createService/updateService above), never batched into the big
// `PUT /tenants/me/config` this file already exposes.
// ---------------------------------------------------------------------------

// Tenant-wide policy for how convênio acceptance is decided. `null` = the
// clinic has not chosen yet — every convênio UI stays hidden until it does
// (SPEC §2, "sem modo padrão silencioso").
//   "shared"                 — one list of plans, shared by every professional.
//   "clinic_with_exceptions" — the clinic's list is the ceiling; a professional
//                               may narrow it for themselves.
//   "independent"            — each professional keeps their own list, picked
//                               from the whole global catalog.
export type InsuranceMode = "shared" | "clinic_with_exceptions" | "independent";

export function getInsuranceMode(session: Session): Promise<{ mode: InsuranceMode | null }> {
  return hubFetch<{ mode: InsuranceMode | null }>(session, "/tenants/me/insurance-mode");
}

export function setInsuranceMode(
  session: Session,
  mode: InsuranceMode,
): Promise<{ mode: InsuranceMode | null }> {
  return hubFetch<{ mode: InsuranceMode | null }>(session, "/tenants/me/insurance-mode", {
    method: "PUT",
    body: JSON.stringify({ mode }),
  });
}

// GET /tenants/me/insurance-catalog — the GLOBAL catalog, shared by every
// tenant (grows only through the admin endpoints below, never per-clinic).
export type InsuranceCatalogEntryWire = {
  id: string;
  slug: string;
  name: string;
  mechanism: string;
  note: string | null;
};

export function getInsuranceCatalog(session: Session): Promise<InsuranceCatalogEntryWire[]> {
  return hubFetch<InsuranceCatalogEntryWire[]>(session, "/tenants/me/insurance-catalog");
}

// One row of a clinic's (or, in `independent` mode, a professional's) enabled
// convênio list — catalog-backed (`catalog_id` set, `is_custom: false`) or the
// clinic/professional's own "Outro" (`catalog_id: null`, `is_custom: true`,
// `custom_payment_note` set).
export type InsurancePlanWire = {
  id: string;
  catalog_id: string | null;
  name: string;
  is_custom: boolean;
  custom_payment_note: string | null;
  charge_deposit: boolean;
};

// GET /tenants/me/insurance-plans — the clinic's own enabled list (catalog +
// custom). Meaningless in `independent` mode (nothing here backs any
// professional's list there) but the endpoint itself is not mode-gated.
export function getInsurancePlans(session: Session): Promise<InsurancePlanWire[]> {
  return hubFetch<InsurancePlanWire[]>(session, "/tenants/me/insurance-plans");
}

// PUT /tenants/me/insurance-plans — REPLACES the whole catalog-linked subset
// (≤50 rows). Never touches the clinic's "Outro" rows — those are created and
// left alone (no delete endpoint yet, CHECKPOINT §10.8.4). Response mirrors
// GET, i.e. it still includes the untouched custom rows.
export function putInsurancePlans(
  session: Session,
  plans: { catalog_id: string; charge_deposit?: boolean }[],
): Promise<InsurancePlanWire[]> {
  return hubFetch<InsurancePlanWire[]>(session, "/tenants/me/insurance-plans", {
    method: "PUT",
    body: JSON.stringify({ plans }),
  });
}

// POST /tenants/me/insurance-plans/custom — the clinic's "Outro" convênio:
// a name + an explanation of how payment works for it, shown to the patient
// at booking confirmation (and again with the Pix deposit request, when
// `charge_deposit` is true). 409 `insurance_mode_not_applicable` if the
// clinic is in `independent` mode or has not chosen one yet — callers must
// not offer this button in those states.
export function createTenantCustomInsurancePlan(
  session: Session,
  payload: { custom_name: string; custom_payment_note: string; charge_deposit?: boolean },
): Promise<InsurancePlanWire> {
  return hubFetch<InsurancePlanWire>(session, "/tenants/me/insurance-plans/custom", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// PATCH /tenants/me/insurance-plans/{id} — toggles "Cobrar sinal (Pix)" for
// ONE row (catalog-backed or custom). The only per-row write this contract
// offers; there is no equivalent for a PROFESSIONAL's own plan in
// `independent` mode (set once at creation, via the custom-plan POST below —
// see ProfessionalInsuranceSection for why catalog-direct picks in that mode
// keep the server default instead of exposing a toggle nothing can persist).
export function patchInsurancePlanDeposit(
  session: Session,
  planId: string,
  chargeDeposit: boolean,
): Promise<InsurancePlanWire> {
  return hubFetch<InsurancePlanWire>(session, `/tenants/me/insurance-plans/${planId}`, {
    method: "PATCH",
    body: JSON.stringify({ charge_deposit: chargeDeposit }),
  });
}

// GET .../professionals/{id}/insurance-plans response. `selectable`'s shape
// (and what `id` in `accepted_plan_ids` means) depends on `mode`:
//   "clinic_with_exceptions" — selectable = the clinic's own plans (`id` is
//     tenant_insurance_plans.id); `inherits_clinic: true` means this
//     professional never customised, and `accepted_plan_ids` already lists
//     every selectable id (SPEC §2 — inherit ALL, never none by omission).
//   "independent"            — selectable = the whole global catalog (each
//     catalog row's own `id`/`catalog_id`, `is_custom: false`) PLUS this
//     professional's own "Outro" rows (`is_custom: true`, a real row id, no
//     `catalog_id`). `accepted_plan_ids` mixes catalog ids and custom row ids.
//     `inherits_clinic` is always false.
// `mode: null` means the backend answered before the tenant chose one — the
// caller should treat this exactly like the 409 case (no section to show).
export type ProfessionalInsuranceWire = {
  professional_id: string;
  mode: InsuranceMode | null;
  selectable: InsurancePlanWire[];
  accepted_plan_ids: string[];
  inherits_clinic: boolean;
};

// Thrown by both professional insurance-plans calls when the tenant's mode is
// "shared" or unset — there is no per-professional section to show in that
// state, so a caller catching this should render nothing rather than an error.
export const HUB_ERROR_INSURANCE_MODE_NOT_APPLICABLE = "insurance_mode_not_applicable";

export function getProfessionalInsurancePlans(
  session: Session,
  professionalId: string,
): Promise<ProfessionalInsuranceWire> {
  return hubFetch<ProfessionalInsuranceWire>(session, `/tenants/me/professionals/${professionalId}/insurance-plans`);
}

// PUT .../professionals/{id}/insurance-plans — pass EXACTLY the field that
// matches the tenant's current mode (the other throws 422
// `wrong_field_for_mode`): `plan_ids` for `clinic_with_exceptions`,
// `catalog_ids` for `independent`.
export type ProfessionalInsuranceUpdatePayload =
  | { plan_ids: string[] }
  | { catalog_ids: string[] };

export function putProfessionalInsurancePlans(
  session: Session,
  professionalId: string,
  body: ProfessionalInsuranceUpdatePayload,
): Promise<ProfessionalInsuranceWire> {
  return hubFetch<ProfessionalInsuranceWire>(session, `/tenants/me/professionals/${professionalId}/insurance-plans`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

// POST .../professionals/{id}/insurance-plans/custom — a professional's own
// "Outro", `independent` mode only (409 otherwise). Same shape/semantics as
// the tenant's custom-plan endpoint above, scoped to this professional.
export function createProfessionalCustomInsurancePlan(
  session: Session,
  professionalId: string,
  payload: { custom_name: string; custom_payment_note: string; charge_deposit?: boolean },
): Promise<InsurancePlanWire> {
  return hubFetch<InsurancePlanWire>(
    session,
    `/tenants/me/professionals/${professionalId}/insurance-plans/custom`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}
