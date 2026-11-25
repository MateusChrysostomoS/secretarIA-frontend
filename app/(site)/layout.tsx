// SiteLayout — wraps every signed-in route: the agenda (/agenda), the clinic
// configuration (/configuracao), the WhatsApp connection flow (/app/onboarding)
// and the Google Calendar callback (/calendar/connected). Signup, the Stripe
// return pages, the subscription restart and the team invite live on the Brain
// (brain-frontend); this site's copies were removed in TASK-093.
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
