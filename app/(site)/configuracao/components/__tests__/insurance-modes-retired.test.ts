// TASK-086 T9 review I4: the API now answers 422 (`invalid_insurance_mode`) when a clinic picks
// the third convênio mode "clinic_with_exceptions" (retired by the owner on 2026-11-16; the matrix
// replaces it). /configuracao must therefore stop OFFERING it — but keep READING it, because a
// clinic can still carry the value until the data migration runs.
import { describe, expect, it } from "vitest";

import { MODE_OPTIONS } from "../InsuranceSection";

describe("/configuracao convênios: the retired third mode (T9 I4)", () => {
  it("offers only the two selectable modes, in the same order as the Portal", () => {
    expect(MODE_OPTIONS.map((o) => o.value)).toEqual(["shared", "independent"]);
  });

  it("never shows the retired mode's label as a choice", () => {
    expect(MODE_OPTIONS.map((o) => o.label)).not.toContain("Clínica com exceção");
  });
});
