import { describe, expect, it } from "vitest";
import {
  CATALOG_LIMIT_EXCEEDED_CODE,
  INSURANCE_PLANS_PER_CLINIC,
  SERVICES_PER_CLINIC,
  SERVICES_PER_PROFESSIONAL,
  catalogLimitErrorMessage,
  catalogLimitStatus,
} from "../whatsapp-limits";

// Count limits (TASK-082 / CONTRACT §e): 40 services per doctor, 120 per clinic,
// 60 convênios per clinic. "No growth past the limit": a clinic already above a
// limit keeps editing and removing, it just cannot add.

describe("catalog count limits", () => {
  it("mirrors the server numbers", () => {
    expect(SERVICES_PER_PROFESSIONAL).toBe(40);
    expect(SERVICES_PER_CLINIC).toBe(120);
    expect(INSURANCE_PLANS_PER_CLINIC).toBe(60);
    expect(CATALOG_LIMIT_EXCEEDED_CODE).toBe("catalog_limit_exceeded");
  });

  it("under the limit: counter only, no warning, adding allowed", () => {
    const s = catalogLimitStatus("professionalServices", 34);
    expect(s.counter).toBe("34/40");
    expect(s.state).toBe("ok");
    expect(s.canAdd).toBe(true);
    expect(s.warning).toBeNull();
  });

  it("one below the limit still allows adding and says nothing", () => {
    const s = catalogLimitStatus("clinicServices", 119);
    expect(s.canAdd).toBe(true);
    expect(s.warning).toBeNull();
  });

  it("exactly at the limit: warning in words, adding blocked", () => {
    const s = catalogLimitStatus("insurancePlans", 60);
    expect(s.counter).toBe("60/60");
    expect(s.state).toBe("at-limit");
    expect(s.canAdd).toBe(false);
    expect(s.warning).toMatch(/limite de 60 convênios/i);
  });

  it("above the limit (older data): warning names the excess, adding blocked, nothing else locked", () => {
    const s = catalogLimitStatus("professionalServices", 45);
    expect(s.counter).toBe("45/40");
    expect(s.state).toBe("over");
    expect(s.canAdd).toBe(false);
    expect(s.warning).toMatch(/45/);
    expect(s.warning).toMatch(/remover|editar/i);
  });

  it("a zero or negative count never breaks the counter", () => {
    expect(catalogLimitStatus("clinicServices", 0).counter).toBe("0/120");
    expect(catalogLimitStatus("clinicServices", -3).counter).toBe("0/120");
  });

  it("turns the server's 422 limit into Portuguese, never the raw code", () => {
    for (const limit of [40, 120, 60]) {
      const msg = catalogLimitErrorMessage(limit);
      expect(msg).toContain(String(limit));
      expect(msg).not.toContain("catalog_limit_exceeded");
    }
    expect(catalogLimitErrorMessage(40)).toMatch(/profissional/i);
    expect(catalogLimitErrorMessage(120)).toMatch(/clínica/i);
    expect(catalogLimitErrorMessage(60)).toMatch(/convênios/i);
  });

  it("an unknown limit still gives a safe Portuguese sentence", () => {
    expect(catalogLimitErrorMessage(7)).toMatch(/limite/i);
    expect(catalogLimitErrorMessage(undefined)).toMatch(/limite/i);
  });
});
