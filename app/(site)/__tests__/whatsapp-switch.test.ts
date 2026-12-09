// TASK-117: lib/whatsapp-flag.ts hides every WhatsApp screen without deleting it.
// Both states are rendered here: off (production today) shows no WhatsApp feature,
// on brings the previous screens back.
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const flag = vi.hoisted(() => ({ on: false }));
vi.mock("@/lib/whatsapp-flag", () => ({
  get WHATSAPP_ENABLED() {
    return flag.on;
  },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {} }) }));

beforeEach(() => {
  flag.on = false;
  vi.resetModules();
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const render = (component: ComponentType<any>, props: object) =>
  renderToStaticMarkup(createElement(component, props));

const noop = () => {};
const days = [{ iso: "2026-12-09", today: true }];
const appt = {
  id: "a1",
  patient: "Maria Souza",
  phone: "+55 11 99999-9999",
  date: "2026-12-09",
  day: 2,
  start: 540,
  dur: 50,
  type: "Consulta",
  status: "agendado",
  anamnese: "pendente",
};
const outsideWindow = {
  inside_window: false,
  professional_name: "Ana",
  template_cost_brl: "R$ 0,40",
  cost_is_estimate: false,
  whatsapp_link: "https://wa.me/5511999999999",
};

describe("agenda", () => {
  const newAppt = async () =>
    render((await import("../agenda/modals")).NewApptModal, {
      onClose: noop,
      onCreate: noop,
      days,
      clinicName: "Vale Verde",
    });
  const cancel = async () =>
    render((await import("../agenda/modals")).CancelModal, {
      appt,
      onClose: noop,
      onConfirm: noop,
      preview: outsideWindow,
    });
  const reschedule = async () =>
    render((await import("../agenda/modals")).RescheduleModal, {
      appt,
      onClose: noop,
      onConfirm: noop,
      days,
      clinicName: "Vale Verde",
    });
  const drawer = async () =>
    render((await import("../agenda/drawer")).Drawer, { appt, onClose: noop, onCancel: noop });

  it("off: nothing offers or mentions WhatsApp", async () => {
    for (const html of [await newAppt(), await cancel(), await reschedule(), await drawer()]) {
      expect(html).not.toMatch(/whatsapp|wa\.me/i);
    }
    expect(await newAppt()).not.toContain('role="switch"');
    expect(await newAppt()).not.toContain("<textarea");
    expect(await cancel()).not.toContain('type="checkbox"');
    expect(await cancel()).toContain("chat da clínica");
    expect(await reschedule()).not.toContain("avisar");
  });

  it("on: the previous screens are back", async () => {
    flag.on = true;
    const created = await newAppt();
    expect(created).toContain("Telefone (WhatsApp)");
    expect(created).toContain("Enviar confirmação no WhatsApp");
    expect(created).toContain("Agendar e confirmar");
    const cancelled = await cancel();
    expect(cancelled).toContain('type="checkbox"');
    expect(cancelled).toContain("https://wa.me/5511999999999");
    expect(cancelled).toContain("Cancelar sem avisar");
    expect(await reschedule()).toContain("Remarcar e avisar");
    expect(await drawer()).toContain("via secretarIA · WhatsApp");
    expect(await drawer()).toContain("pelo WhatsApp ou Google Calendar");
  });

  it("claims the patient was told only for a notice the Portal chat delivered", async () => {
    const { portalNoticeMessage } = await import("../agenda/lib/cancel-notice");
    for (const code of ["portal_chat", "portal_chat_email"]) {
      expect(portalNoticeMessage(code)).toMatchObject({ icon: "check" });
    }
    for (const code of ["whatsapp_queued", "whatsapp_outside_window", "no_channel", "notice_failed"]) {
      expect(portalNoticeMessage(code).msg).toContain("NÃO foi avisado");
    }
    expect(portalNoticeMessage(undefined).msg).toBe("Consulta cancelada.");
  });
});

describe("configuration", () => {
  const messages = async () =>
    render((await import("../configuracao/components/MessagesSection")).MessagesSection, {
      v: {
        clinicDescription: "",
        clinicDescriptionMax: 200,
        greetingPreviewTemplate: "",
        returningGreetingMessage: "",
        language: "pt-BR",
      },
      set: noop,
    });
  const context = async () =>
    render((await import("../configuracao/components/ContextSection")).ContextSection, {
      v: {
        clinicName: "Vale Verde",
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
        zip: "",
        collectInsurance: false,
      },
      set: noop,
      session: null,
      insuranceMode: { mode: null, loading: false },
    });

  it("off: the sections talk about the clinic chat only", async () => {
    expect(await messages()).not.toMatch(/whatsapp/i);
    expect(await context()).not.toMatch(/whatsapp/i);
    expect(await context()).toContain("no chat da clínica");
  });

  it("on: the previous text is back", async () => {
    flag.on = true;
    expect(await messages()).toContain("se comporta no WhatsApp");
    expect(await context()).toContain("é definido na ativação do WhatsApp");
    expect(await context()).toContain("respostas do WhatsApp");
  });

  it("limit warnings keep the same limit with or without the channel name", async () => {
    const off = await import("@/lib/whatsapp-limits");
    const offTexts = [
      off.PROFESSIONAL_NAME_TIP,
      off.PROFESSIONAL_NAME_LIMIT_MESSAGE,
      off.SERVICE_NAME_TIP,
      off.SERVICE_NAME_LIMIT_MESSAGE,
      off.INSURANCES_TIP,
      off.insurancesError(["x".repeat(30)]) ?? "",
    ];
    for (const text of offTexts) {
      expect(text).not.toMatch(/whatsapp/i);
      expect(text).toContain("24");
    }
    flag.on = true;
    vi.resetModules();
    const on = await import("@/lib/whatsapp-limits");
    expect(on.PROFESSIONAL_NAME_TIP).toContain("O WhatsApp mostra no máximo 24");
    expect(on.insurancesError(["x".repeat(30)])).toContain("o WhatsApp corta");
  });
});

describe("activation screens", () => {
  it("off: no banner and no activation screen", async () => {
    const { OnboardingBanner } = await import("../_components/OnboardingBanner");
    expect(OnboardingBanner({ session: null })).toBeNull();
    const html = render((await import("../app/onboarding/page")).default, {});
    expect(html).toContain("WhatsApp em breve");
    expect(html).toContain('href="/agenda"');
  });

  it("on: both are mounted again", async () => {
    flag.on = true;
    const { OnboardingBanner } = await import("../_components/OnboardingBanner");
    expect(OnboardingBanner({ session: null })).not.toBeNull();
    const Page = (await import("../app/onboarding/page")).default;
    // The activation screen is session-guarded: nothing is rendered before the session.
    expect(render(Page, {})).not.toContain("WhatsApp em breve");
  });
});

// A new WhatsApp sentence in a signed-in or sign-in screen must go through the switch.
describe("source guard", () => {
  const root = process.cwd();
  const walk = (dir: string): string[] =>
    readdirSync(path.join(root, dir)).flatMap((entry) => {
      const rel = `${dir}/${entry}`;
      if (entry === "__tests__") return [];
      if (statSync(path.join(root, rel)).isDirectory()) return walk(rel);
      return /\.tsx?$/.test(entry) ? [rel] : [];
    });
  const code = (rel: string) =>
    readFileSync(path.join(root, rel), "utf8")
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/^import .*$/gm, "");
  // Only reachable through a gated parent.
  const GATED_BY_PARENT = [
    "app/(site)/app/onboarding/_components/ActivateButton.tsx",
    "app/(site)/app/onboarding/lib/attempt-error.ts",
    "app/(site)/app/onboarding/lib/meta-embedded-signup.ts",
  ];

  it("every file that names WhatsApp reads the switch", () => {
    const offenders = [...walk("app/(site)"), ...walk("app/(auth)")].filter(
      (rel) =>
        !GATED_BY_PARENT.includes(rel) &&
        /WhatsApp(?![A-Za-z_])/.test(code(rel)) &&
        !code(rel).includes("WHATSAPP_ENABLED"),
    );
    expect(offenders).toEqual([]);
  });
});
