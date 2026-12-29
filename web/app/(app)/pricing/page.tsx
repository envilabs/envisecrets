import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import CookieConsent from "@/components/cookie-consent";
import PingbackWidget from "@/components/pingback-widget";
import ProductMark from "@/components/product-mark";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PRODUCTS, type ProductId } from "@/lib/products";
import { AUTHENTICATOR_URL, CLOUD_URL, SEND_URL, VAULT_URL } from "@/lib/site";
import "../envi.css";
import "./pricing.css";

export const metadata: Metadata = {
  title: "Pricing · Envi",
  description: "Vault, Authenticator and Send are free. Secrets is free for one person, and $4 a month for a whole team.",
  alternates: { canonical: "https://envisecrets.com/pricing" },
};

const FREE: Record<Exclude<ProductId, "secrets">, { note: string; get: string[]; action: ReactNode }> = {
  vault: { note: "Free while in beta", get: ["Every kind of item", "Sync between your devices", "Import and backup"], action: <a className="button secondary large" href={VAULT_URL}>Open Vault</a> },
  authenticator: { note: "Free", get: ["Computers, Android and any browser", "Locked sync, if you want it", "Import from other apps"], action: <a className="button secondary large" href={AUTHENTICATOR_URL}>Open Authenticator</a> },
  send: { note: "Free while in beta", get: ["20 sends a day", "Files up to 25 MB", "500 MB stored at once"], action: <a className="button secondary large" href={SEND_URL}>Open Send</a> },
};

const PLANS = [
  { name: "Individual", price: "$0", each: "", get: ["One person", "3 agents", "Unlimited projects"] },
  { name: "PayGo", price: "$0.40", each: "a month for each extra person", get: ["Pay for the people you add", "Unlimited agents"] },
  { name: "Team", price: "$4", each: "a month for the whole team", get: ["Unlimited people and agents", "First month free"] },
  { name: "Your own server", price: "$0", each: "", get: ["Unlimited people and agents", "Your data stays with you", "You run it and back it up"] },
];

export default function PricingPage() {
  return <div className="envi-page">
    <SiteHeader />
    <main id="main" tabIndex={-1}>
      <section className="price-top">
        <h1>Free for you. <mark className="hl">$4 a month</mark> for your team</h1>
        <p>Three of our products cost nothing. Secrets costs money only when you share it with a team on Envi Cloud.</p>
      </section>

      <section className="price-secrets">
        <p className="which"><ProductMark id="secrets" /><strong>Secrets</strong>API keys for your team and your agents</p>
        <ul>{PLANS.map((plan) => <li key={plan.name}>
          <h2>{plan.name}</h2>
          <p className="price"><strong>{plan.price}</strong>{plan.each}</p>
          <ul>{plan.get.map((line) => <li key={line}>{line}</li>)}</ul>
        </li>)}</ul>
        <div className="actions">
          <a className="button primary large" href={`${CLOUD_URL}/auth`}>Start with Secrets</a>
          <Link className="button secondary large" href="/secrets#pricing">Run it yourself</Link>
        </div>
      </section>

      <section className="price-free">
        {PRODUCTS.filter((p) => p.id !== "secrets").map((p) => {
          const { note, get, action } = FREE[p.id as Exclude<ProductId, "secrets">];
          return <article key={p.id}>
            <ProductMark id={p.id} />
            <h2>{p.name}</h2>
            <p>{note}</p>
            <ul>{get.map((line) => <li key={line}>{line}</li>)}</ul>
            {action}
          </article>;
        })}
      </section>

      <section className="price-asked">
        <h2>Good to know</h2>
        <dl>
          <div><dt>Do I need a card to start?</dt><dd>No. Team’s free first month doesn’t need one either. PayGo asks for a card before you add someone.</dd></div>
          <div><dt>Can I stop at any time?</dt><dd>Yes, on the Billing page. Team stays on until the end of the month you’ve paid for.</dd></div>
          <div><dt>What happens after the beta?</dt><dd>We plan a paid Vault for businesses. Your own Vault stays free, and we’ll tell you before anything else changes.</dd></div>
          <div><dt>Do you sell data instead?</dt><dd>No. There are no ads or analytics, and most of what you keep here we can’t read. See <Link href="/privacy">Privacy</Link>.</dd></div>
        </dl>
      </section>
    </main>
    <SiteFooter />
    <CookieConsent />
    <PingbackWidget />
  </div>;
}
