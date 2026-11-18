// TASK-085 R U1 (owner decision D-R12, 2026-11-18): a convênio never exempts the sinal. With
// the clinic's sinal on, every consultation pays it, whatever the convênio. So /configuracao
// no longer offers "Cobrar sinal (Pix)" per convênio (clinic rows, "Outro" rows, the "Outro"
// form, a professional's own "Outro"), never calls the old PATCH toggle, and never sends the
// flag; it says once, in plain words, what happens instead — the same sentence as the
// Brain-Message-Frontend Contexto screen.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import * as hub from "@/lib/secretaria-hub";
import { INSURANCE_DEPOSIT_NOTE, catalogPlansBody } from "../InsuranceSection";

const here = path.resolve(__dirname, "..");
const source = (file: string) => readFileSync(path.join(here, file), "utf8");

const row = (id: string, catalogId: string | null, isCustom = false) => ({
  id,
  catalog_id: catalogId,
  name: id,
  is_custom: isCustom,
  custom_payment_note: null,
});

describe("/configuracao convênios: no sinal switch (D-R12)", () => {
  it("tells the clinic once, in plain words, that the convênio does not change the sinal", () => {
    expect(INSURANCE_DEPOSIT_NOTE).toBe(
      "Com o sinal (Pix) ligado, toda consulta paga o sinal, com qualquer convênio ou particular.",
    );
    expect(source("InsuranceSection.tsx")).toContain("{INSURANCE_DEPOSIT_NOTE}");
  });

  it("saving the clinic's plans sends catalog ids only, never the flag, never an Outro row", () => {
    const plans = [row("r1", "cat-unimed"), row("r2", null, true), row("r3", "cat-amil")];
    expect(catalogPlansBody(plans, "cat-bradesco", true)).toEqual([
      { catalog_id: "cat-unimed" },
      { catalog_id: "cat-amil" },
      { catalog_id: "cat-bradesco" },
    ]);
    expect(catalogPlansBody(plans, "cat-amil", false)).toEqual([{ catalog_id: "cat-unimed" }]);
  });

  it("the old PATCH toggle call is gone from the hub client", () => {
    expect("patchInsurancePlanDeposit" in hub).toBe(false);
  });

  it.each(["InsuranceSection.tsx", "ProfessionalInsuranceSection.tsx"])(
    "%s has no 'Cobrar sinal' switch and never reads or sends charge_deposit",
    (file) => {
      const text = source(file);
      expect(text).not.toContain("Cobrar sinal");
      expect(text).not.toContain("charge_deposit");
      expect(text).not.toContain("patchInsurancePlanDeposit");
      expect(text).not.toContain("otherDeposit");
    },
  );
});
