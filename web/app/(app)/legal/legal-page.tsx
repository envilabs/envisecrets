import type { ReactNode } from "react";
import Link from "next/link";
import CookieConsent from "@/components/cookie-consent";
import PingbackWidget from "@/components/pingback-widget";
import { longDate, SiteFooter, SiteHeader } from "@/components/site-chrome";
import styles from "./legal.module.css";

export const supportUrl = "https://github.com/shellhaki/envi/issues";

/** `updated` is the day the words last changed, as YYYY-MM-DD. */
export default function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="site-page">
      <SiteHeader />
      <main id="main" tabIndex={-1} className={styles.content}>
        <nav aria-label="Policies">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/security">Security</Link>
          <Link href="/eula">Vercel integration</Link>
        </nav>
        <h1>{title}</h1>
        {updated && <p>Last changed on {longDate(updated)}.</p>}
        {children}
      </main>
      <SiteFooter />
      <CookieConsent />
      <PingbackWidget />
    </div>
  );
}
