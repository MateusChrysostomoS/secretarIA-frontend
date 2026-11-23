"use client";

// /configuracao — retired (TASK-092, 2026-11-23). The clinic is configured in the
// Portal ("Contexto"); this site only serves the landing page and the way into
// the Portal. The old screen is gone, but the URL is bookmarked and was linked
// from emails/checkout, so it stays as a one-file stub that sends the visitor on.
//
// WHY IN THE BROWSER AND NOT IN nginx.conf: this is a static export, and the
// Portal address is a BUILD-TIME variable (NEXT_PUBLIC_PLATFORM_LOGIN_URL, baked
// into PLATFORM_LOGIN_HREF). nginx.conf is a static file with no access to it.
//
// `?secao=` (the old section deep-link) is deliberately ignored: the Portal owns
// the sections now, and PLATFORM_LOGIN_HREF is the only door this site knows.
// The visible link is the fallback for no-script / a slow redirect.

import { useEffect } from "react";
import Link from "next/link";
import { BrandGlyph } from "../_components/BrandGlyph";
import { PLATFORM_LOGIN_HREF } from "@/lib/platform-links";
import "../checkout/checkout.css";

export default function ConfiguracaoMovedPage() {
  useEffect(() => {
    // replace(), not assign(): the Back button must not bounce straight back here.
    window.location.replace(PLATFORM_LOGIN_HREF);
  }, []);

  return (
    <>
      <header className="container" style={{ padding: "24px 0" }}>
        <Link href="/" className="brand-mark" aria-label="Brain — início">
          <BrandGlyph size={32} />
          <span className="wordmark">Brain</span>
        </Link>
      </header>
      <main className="checkout-shell">
        <div className="card checkout-card">
          <h1 className="h-sec" style={{ fontSize: 22 }}>
            A configuração mudou de lugar
          </h1>
          <p className="muted mt-s" aria-live="polite">
            Agora a clínica é configurada no Portal. Estamos levando você até lá…
          </p>
          <div className="checkout-actions">
            <a href={PLATFORM_LOGIN_HREF} className="btn btn--primary">
              Ir para o Portal
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
