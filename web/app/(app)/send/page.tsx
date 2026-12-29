import type { Metadata } from "next";
import { Check, FileText, KeyRound, Mail, ScrollText, Type } from "lucide-react";
import { GitHubMark } from "../auth/oauth-buttons";
import CookieConsent from "@/components/cookie-consent";
import LinkScene from "@/components/landing/link-scene";
import { SendWindow } from "@/components/landing/product-windows";
import Strands from "@/components/landing/strands";
import PingbackWidget from "@/components/pingback-widget";
import ProductMark from "@/components/product-mark";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { DOCS_URL, SEND_GITHUB_URL, SEND_URL } from "@/lib/site";
import "../envi.css";
import "./send.css";

export const metadata: Metadata = {
  title: "Envi Send: share a password without leaving it in the chat",
  description: "Turn a login, an .env file or a document into a link that only the right person can open. Locked in your browser, free and open source.",
  alternates: { canonical: "https://envisecrets.com/send" },
};

const KINDS = [
  { icon: KeyRound, name: "Logins", text: "Website, username and password, each with its own copy button. The password stays covered." },
  { icon: ScrollText, name: ".env files", text: "They see the names, and uncover one value at a time. Or download the whole file." },
  { icon: FileText, name: "Files", text: "A contract, a key file, a scan of your passport. Up to 25 MB." },
  { icon: Type, name: "Text", text: "Anything else you’d rather not leave in a chat." },
];

export default function SendPage() {
  return <div className="envi-page">
    <SiteHeader current="send" />
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <h1>Share a password without <mark className="hl">leaving it</mark> in the chat</h1>
        <div className="intro">
          <p>Envi Send turns it into a link. Only the people you choose can open it, and it stops working when you say.</p>
          <div className="get-buttons">
            <a className="button primary large" href={SEND_URL}>Send something</a>
            <a className="button secondary large" href={`${DOCS_URL}/send`}>How it works</a>
          </div>
          <p className="soon">Free while in beta. No outside security audit yet</p>
        </div>
        <div className="stage solo" aria-hidden="true"><Strands /><div className="stage-window front"><SendWindow /></div></div>
      </section>

      <section className="split flip">
        <div className="words">
          <h2>The link carries the key. We never get it</h2>
          <p>Your browser locks what you send before it leaves. The key goes in the part of the link after the #, which browsers don’t send to any server.</p>
          <p>So we keep a box we can’t open, and hand it to the person with the link.</p>
        </div>
        <LinkScene />
      </section>

      <section className="night">
        <div className="codes-story" aria-hidden="true">
          <div><Mail /><span><b>Your Envi Send code</b><small>to ben@example.com</small></span></div>
          <ol>{[..."418205"].map((digit, i) => <li key={i}>{digit}</li>)}</ol>
          <p><Check />Opened once. This link is finished.</p>
        </div>
        <div className="pair">
          <h2>A forwarded link isn’t enough</h2>
          <p>The person you chose confirms their email with a code before anything opens. Anyone else with the link sees the same page and gets nothing, not even who it was for.</p>
          <p>By default each person can open it once. You see who did and when.</p>
        </div>
      </section>

      <section className="kinds">
        <h2>Made for what you send at work</h2>
        <ul>{KINDS.map(({ icon: Icon, name, text }) => <li key={name}><Icon aria-hidden="true" /><h3>{name}</h3><p>{text}</p></li>)}</ul>
      </section>

      <section className="sight">
        <h2>What a link can’t promise</h2>
        <dl>
          <div><dt>It can’t unsee</dt><dd>Someone who has opened it can keep a copy. Cancelling only stops the next person. If it matters, change the password too.</dd></div>
          <div><dt>We can’t scan it</dt><dd>A locked file is locked for us too, so we can’t check it for viruses. The page says so before a download.</dd></div>
          <div><dt>We know who, not what</dt><dd>We see your email, theirs, the name you give it, its size and the times. We don’t see what’s inside.</dd></div>
        </dl>
      </section>

      <section className="last ember-panel">
        <span className="last-mark"><ProductMark id="send" plain /></span>
        <h2>Free and open source</h2>
        <p>You need an Envi account. The people you send to don’t. Read <a href={`${DOCS_URL}/send/security`}>how it keeps things safe</a>.</p>
        <div className="actions"><a className="button primary large" href={SEND_URL}>Send something</a><a className="button secondary large" href={SEND_GITHUB_URL}><GitHubMark />View the code</a></div>
      </section>
    </main>
    <SiteFooter />
    <CookieConsent />
    <PingbackWidget />
  </div>;
}
