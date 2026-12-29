import type { Metadata } from "next";
import Link from "next/link";
import CookieConsent from "@/components/cookie-consent";
import LockScene from "@/components/landing/lock-scene";
import PingbackWidget from "@/components/pingback-widget";
import ProductMark from "@/components/product-mark";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PRODUCTS, type ProductId } from "@/lib/products";
import { AUTHENTICATOR_GITHUB_URL, DOCS_URL, ORG_URL, SEND_GITHUB_URL, VAULT_GITHUB_URL } from "@/lib/site";
import "../envi.css";
import "./security.css";

export const metadata: Metadata = {
  title: "Security · Envi",
  description: "Where each Envi product is unlocked, what we could see, what we can’t stop, and how to report a problem.",
  alternates: { canonical: "https://envisecrets.com/security" },
};

const HOW: Record<ProductId, { where: string; text: string }> = {
  vault: { where: "Unlocked on your devices only", text: "We hold a locked copy. Nothing in our database helps anyone guess your master password." },
  authenticator: { where: "Unlocked on your devices only", text: "Codes sync as a locked copy, if you want sync at all. In the computer app you can leave it off." },
  send: { where: "Unlocked in two browsers", text: "The sender’s and the recipient’s. The key is in the part of the link that never reaches a server." },
  secrets: { where: "Unlocked on our server, while it answers", text: "Build servers and agents need keys while you sleep, so our server has to open them. On your own server, we have nothing." },
};

export default function SecurityPage() {
  return <div className="envi-page">
    <SiteHeader />
    <main id="main" tabIndex={-1}>
      <section className="split safe-top">
        <div className="words">
          <h1>What we can see, and what we <mark className="hl">can’t</mark></h1>
          <p>Every company says it’s secure. Here is what that means for each Envi product, including the parts that aren’t perfect.</p>
        </div>
        <LockScene />
      </section>

      <section className="safe-how">
        <h2>Where your things are unlocked</h2>
        <ul>{PRODUCTS.map((p) => <li key={p.id}>
          <ProductMark id={p.id} />
          <div><h3>{p.name}</h3><strong>{HOW[p.id].where}</strong></div>
          <div><p>{HOW[p.id].text}</p><a href={`${DOCS_URL}${p.href}/security`}>How {p.name} works</a></div>
        </li>)}</ul>
      </section>

      <section className="night">
        <h2>What about quantum computers?</h2>
        <div className="safe-two">
          <p>Someone could record locked data today and open it when quantum computers are good enough. Secrets seals each person’s keys with X-Wing, which joins today’s public-key encryption with ML-KEM, made for that threat.</p>
          <p>Vault and Send lock your things with 256-bit keys and no public-key encryption at all, so there’s nothing there for a quantum computer to break. Our <a href="https://github.com/envilabs/crypto">crypto library</a> is open, with a course that explains it.</p>
        </div>
      </section>

      <section className="sight">
        <h2>What isn’t perfect</h2>
        <dl>
          <div><dt>No outside audit yet</dt><dd>Nobody outside Envi has reviewed our security so far. We’ll publish the result when someone has.</dd></div>
          <div><dt>Websites can change</dt><dd>A web app’s code comes from us each time. If someone took over our server, they could send bad code. Vault’s releases are signed and compared with the live site every hour.</dd></div>
          <div><dt>Your own device</dt><dd>A bad program or browser extension can read what you can read. No password manager can stop that.</dd></div>
        </dl>
      </section>

      <section className="split">
        <div className="words">
          <h2>Read the code</h2>
          <p>Vault, Authenticator, Send and Secrets are open source. Only the sign-in service is private for now.</p>
        </div>
        <ul className="safe-code">
          <li><a href={VAULT_GITHUB_URL}><ProductMark id="vault" />Vault</a></li>
          <li><a href={AUTHENTICATOR_GITHUB_URL}><ProductMark id="authenticator" />Authenticator</a></li>
          <li><a href={SEND_GITHUB_URL}><ProductMark id="send" />Send</a></li>
          <li><a href={`${ORG_URL}/envisecrets`}><ProductMark id="secrets" />Secrets</a></li>
        </ul>
      </section>

      <section className="last ember-panel" id="report">
        <h2>Found a problem?</h2>
        <p>Please tell us privately first. On GitHub, open the product’s Security tab and choose Report a vulnerability. Use made-up data, never someone else’s.</p>
        <div className="actions"><a className="button primary large" href={`${ORG_URL}/envisecrets/security/advisories/new`}>Report privately</a><Link className="button secondary large" href="/support">Other questions</Link></div>
      </section>
    </main>
    <SiteFooter />
    <CookieConsent />
    <PingbackWidget />
  </div>;
}
