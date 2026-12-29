import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Check } from "@/components/icons";
import CookieConsent from "@/components/cookie-consent";
import LinkScene from "@/components/landing/link-scene";
import LiveCode from "@/components/landing/live-code";
import LockScene from "@/components/landing/lock-scene";
import OldLinks from "@/components/landing/old-links";
import ProductStage from "@/components/landing/product-stage";
import { ApprovalCard, AuthenticatorWindow, SecretsWindow, SendWindow, VaultWindow } from "@/components/landing/product-windows";
import SiteBadge from "@/components/landing/site-badge";
import Strands from "@/components/landing/strands";
import PingbackWidget from "@/components/pingback-widget";
import ProductMark from "@/components/product-mark";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PRODUCTS, type ProductId } from "@/lib/products";
import { isSelfHosted } from "@/lib/self-hosted";
import { SIGN_UP_URL } from "@/lib/site";
import "./envi.css";

// Whether this is a self-hosted instance is only known when the page is asked for.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Envi: one safe place for your passwords, codes and keys",
  description: "Envi Vault for passwords, Authenticator for sign-in codes, Send for sharing them safely and Secrets for API keys.",
  alternates: { canonical: "https://envisecrets.com" },
};

const CHAPTERS: Record<ProductId, { title: string; text: string; sight: ReactNode; scene: ReactNode }> = {
  vault: {
    title: "Passwords only you can open",
    text: "Envi Vault keeps your logins, cards, notes, contacts and recovery phrases. Your device locks them before they sync.",
    sight: "Your device locks everything before it syncs, and we can’t open it. Your master password never leaves your device.",
    scene: <LockScene />,
  },
  authenticator: {
    title: "Sign-in codes on the computer you’re using",
    text: "Envi Authenticator puts the code in the page for you, so your phone stays in your pocket. On your Mac, or in any browser.",
    sight: "Your device locks your codes before they sync, and we can’t open them. On a Mac you can leave sync off.",
    scene: <div className="scene code-panel" aria-hidden="true"><span className="code-site"><SiteBadge name="GitHub" /><b>GitHub</b>ada@example.com</span><LiveCode /></div>,
  },
  send: {
    title: "Share a password without leaving it in the chat",
    text: "Envi Send turns a login, a note or a document into a link. Only the people you choose can open it, and it stops working when you say.",
    sight: "Your browser locks it, and the key travels in the part of the link that never reaches us. We see who it’s for, not what it is.",
    scene: <LinkScene />,
  },
  secrets: {
    title: "Your agent asks before it uses a key",
    text: "Envi Secrets holds the API keys your team and your coding agents need. You allow a task once, always allow it, or deny it.",
    sight: <>Values are encrypted in our database. Our server opens one only while it answers a person, token or agent with access. To keep them off our servers, <Link href="/secrets#pricing">run Envi on your own</Link>.</>,
    scene: <div className="scene ember-panel" aria-hidden="true">
      <div className="shell">
        <p><i>$</i> envi run -- npm run emails</p>
        <p className="shell-wait">Waiting for approval</p>
        <p className="shell-done"><Check />Approved. 1 secret added to this run.</p>
      </div>
      <ApprovalCard agent="coder" command="npm run emails" secret="RESEND_API_KEY" site="api.resend.com" />
    </div>,
  },
};

export default async function Home() {
  // A self-hosted instance has no public pages: its home is the dashboard.
  if (await isSelfHosted()) redirect("/dashboard");

  return <div className="envi-page">
    <OldLinks />
    <SiteHeader />
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <h1><mark className="hl">One safe place</mark> for your passwords, codes and keys</h1>
        <p className="concept">Envi looks after everything you, your team and your AI agents use to sign in. Take one product, or all of them.</p>
        <ProductStage windows={{ secrets: <SecretsWindow />, authenticator: <AuthenticatorWindow />, vault: <VaultWindow />, send: <SendWindow /> }}>
          <Strands />
        </ProductStage>
      </section>

      {/* Every product gets the same space: one heading, one paragraph, one button and one scene. */}
      {PRODUCTS.map((p, i) => {
        const { title, text, scene } = CHAPTERS[p.id];
        return <section key={p.id} className={i % 2 ? "split flip" : "split"}>
          <div className="words">
            <p className="which"><ProductMark id={p.id} /><strong>{p.name}</strong>{p.live ? "Available now" : "Coming soon"}</p>
            <h2>{title}</h2>
            <p>{text}</p>
            <div className="actions"><a className="button accent large" href={p.start.href}>{p.start.label}</a><Link className="button secondary large" href={p.href}>About {p.name}</Link></div>
          </div>
          {scene}
        </section>;
      })}

      <section className="sight">
        <h2>What Envi can see</h2>
        <dl>
          {PRODUCTS.map((p) => <div key={p.id}><dt><ProductMark id={p.id} />{p.name}</dt><dd>{CHAPTERS[p.id].sight}</dd></div>)}
        </dl>
      </section>

      <section className="last ember-panel">
        <h2>One Envi account for everything</h2>
        <p>Sign in once, then open any of them. Signing in alone never opens your Vault.</p>
        <div className="actions"><a className="button primary large" href={SIGN_UP_URL}>Create your account</a></div>
      </section>
    </main>
    <SiteFooter />
    <CookieConsent />
    <PingbackWidget />
  </div>;
}
