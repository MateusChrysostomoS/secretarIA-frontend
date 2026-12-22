"use client";

// /configuracao — retired (TASK-131). The clinic is configured in the Portal
// ("Contexto"); this address stays only because old links still use it: bookmarks,
// and brain-frontend's lib/secretaria-app.ts (`#gcal`, `?secao=prof`). Those
// section hints are dropped on purpose: the Portal owns its own sections.
//
// The redirect runs in the browser, not in nginx.conf: the Portal address is a
// build-time variable, and nginx.conf is a static file that cannot read it.

import { useEffect } from "react";

import { PLATFORM_LOGIN_HREF } from "@/lib/platform-links";
import "../app/dashboard-shell.css";

export default function ConfiguracaoMovedPage() {
  useEffect(() => {
    window.location.replace(PLATFORM_LOGIN_HREF);
  }, []);

  return (
    <main className="dash-main">
      <section className="panel">
        <h1 className="panel-title" style={{ fontSize: 30 }}>
          A configuração agora fica no Portal
        </h1>
        <p className="muted" style={{ marginBottom: 18, maxWidth: "60ch" }}>
          Estamos levando você até lá. Se a página não abrir sozinha, use o link abaixo.
        </p>
        <a href={PLATFORM_LOGIN_HREF} className="btn btn--primary btn--sm">
          Ir para o Portal
        </a>
      </section>
    </main>
  );
}
