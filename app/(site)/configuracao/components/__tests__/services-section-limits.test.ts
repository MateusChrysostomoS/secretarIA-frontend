// The clinic's service counter counts ACTIVE services only (TASK-082 review finding 3): retired
// rows stay in the catalogue but the server's limit (120) ignores them, so the screen must too.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ServicesSection } from "../ServicesSection";
import type { CatalogService } from "../../lib/types";

const service = (n: number, active: boolean): CatalogService => ({
  id: `svc-${n}`,
  name: `Servico ${n}`,
  description: "",
  longDescription: "",
  requirements: [],
  active,
  sortOrder: n,
  professionalIds: [],
});

function render(catalog: CatalogService[]): string {
  return renderToStaticMarkup(
    createElement(ServicesSection, {
      services: [],
      setServices: () => {},
      catalog,
      defaultDuration: 30,
      roster: null,
      selectedProfessionalId: "p1",
      onEditCatalogService: () => {},
      readOnly: false,
    }),
  );
}

describe("ServicesSection clinic counter", () => {
  it("counts 100 active + 25 retired services as 100/120 and keeps 'Criar serviço' free", () => {
    const catalog = [
      ...Array.from({ length: 100 }, (_, i) => service(i + 1, true)),
      ...Array.from({ length: 25 }, (_, i) => service(101 + i, false)),
    ];
    const html = render(catalog);
    expect(html).toContain("100/120");
    expect(html).not.toContain("125/120");
    expect(html).not.toContain('role="status"'); // no over-limit warning
    const button = html.match(/<button[^>]*>(?:(?!<\/button>)[\s\S])*Criar serviço novo no catálogo/)?.[0] ?? "";
    expect(button).not.toBe("");
    expect(button).not.toContain("disabled");
  });
});
