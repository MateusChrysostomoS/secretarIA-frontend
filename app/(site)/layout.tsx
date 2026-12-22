// SiteLayout — wraps every signed-in route: the home (/inicio), the agenda
// (/agenda) and the WhatsApp connection flow (/app/onboarding), plus the retired
// /configuracao address, which only redirects to the Portal (TASK-131). Signup,
// the Stripe return pages, the subscription restart, the team invite and the
// Google Calendar return live elsewhere (the Brain and the Portal); this site's
// copies were removed in TASK-093.
// The brand design system is imported here so it is route-scoped to these pages
// only (Next.js code-splits CSS per segment) and never mixes with the ported
// PreCheck CSS used by the public entry screen in the (auth) group.
import "./brand-ds.css";
import "./brand-pages.css";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
