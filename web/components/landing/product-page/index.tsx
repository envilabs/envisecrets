import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import CookieConsent from "@/components/cookie-consent";
import ScrollStory from "@/components/landing/scroll-story";
import Strands from "@/components/landing/strands";
import PingbackWidget from "@/components/pingback-widget";
import ProductMark from "@/components/product-mark";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { productOf, type ProductId } from "@/lib/products";
import "@/app/(app)/envi.css";
import "./story.css";
import "./product-page.css";

type Action = { label: string; href: string };
type Step = { id?: string; title: string; text: string; picture: ReactNode };
type Props = {
  id: ProductId;
  /** Three short lines. The first one is on ember. */
  headline: [string, string, string?];
  lede: string;
  second: Action;
  note?: string;
  picture: ReactNode;
  tour: { title: string; steps: Step[] };
  points: { title: string; items: { title: string; text: string }[]; more: Action };
  setup: { id: string; title: string; text: string; content: ReactNode; more?: Action[] };
  cost: { title: string; options: { name: string; price: string; text: string; list: ReactNode; action: Action; more?: Action }[] };
};

/** One landing page for every product. The words and pictures change, the order and the look don't. */
export default function ProductPage({ id, headline: [first, ...lines], lede, second, note, picture, tour, points, setup, cost }: Props) {
  const { name, start } = productOf(id);
  return <div className="site-page product-page">
    <SiteHeader current={id} />
    <main id="main" tabIndex={-1}>
      <section className="lp-hero home-hero">
        <div className="lp-hero-text">
          <p className="product-name"><ProductMark id={id} />{name}</p>
          <h1 className="lp-rotator"><span><mark className="hl">{first}</mark>{lines.filter(Boolean).map((line) => <span className="line" key={line}>{line}</span>)}</span></h1>
          <p className="lp-lede">{lede}</p>
          <div className="lp-hero-actions">
            <a className="button accent large" href={start.href}>{start.label}</a>
            <a className="button secondary large" href={second.href}>{second.label}</a>
          </div>
          {note && <p className="product-note">{note}</p>}
        </div>
        {picture}
      </section>

      <ScrollStory>
        <section className="tour">
          <h2 data-reveal>{tour.title}</h2>
          {tour.steps.map((step) => <article className="tour-step" key={step.title} id={step.id} tabIndex={step.id ? -1 : undefined}>
            <div data-reveal><h3>{step.title}</h3><p>{step.text}</p></div>
            <div className="tour-window" data-reveal aria-hidden="true">{step.picture}</div>
          </article>)}
        </section>

        <section className="protection">
          <h2 data-reveal>{points.title}</h2>
          <ul data-reveal>{points.items.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}</ul>
          <a className="story-link" href={points.more.href}>{points.more.label} <ArrowRight /></a>
        </section>

        <section className="setup" id={setup.id} tabIndex={-1}>
          <div className="story-heading" data-reveal><h2>{setup.title}</h2><p>{setup.text}</p></div>
          <div data-reveal>{setup.content}</div>
          {setup.more && <div className="setup-links">{setup.more.map((m) => <a className="story-link" key={m.label} href={m.href}>{m.label}</a>)}</div>}
        </section>

        <section className="hosting" id="pricing" tabIndex={-1}>
          <h2 data-reveal>{cost.title}</h2>
          <div className="hosting-options" data-reveal>{cost.options.map((o) => <div key={o.name}>
            <h3>{o.name}</h3><strong>{o.price}</strong><p>{o.text}</p>
            {o.list}
            <a className="button secondary large" href={o.action.href}>{o.action.label}</a>
            {o.more && <a className="story-link" href={o.more.href}>{o.more.label}</a>}
          </div>)}</div>
        </section>

        <section className="product-last ember-panel">
          <ProductMark id={id} plain />
          <h2>{start.label}</h2>
          <p>One Envi account opens all four products. <Link href="/">See the others</Link>.</p>
          <a className="button primary large" href={start.href}>{start.label}</a>
        </section>
      </ScrollStory>
    </main>
    <SiteFooter />
    <CookieConsent />
    <PingbackWidget />
  </div>;
}

/** A product window in the hero, on the ember strands. */
export const HeroWindow = ({ children }: { children: ReactNode }) => <div className="dp-stage" aria-hidden="true"><Strands /><div className="hero-window">{children}</div></div>;

/** The small windows beside each step. */
export const Bar = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => <div className="tour-bar">{icon}{children}</div>;
export const Line = ({ icon, name, detail, value, tone }: { icon?: ReactNode; name: ReactNode; detail?: string; value?: ReactNode; tone?: "masked" | "good" }) => (
  <div className="tour-line">{icon}<span className="tour-task">{name}{detail && <small>{detail}</small>}</span>{value !== undefined && <span className={`tour-state ${tone ?? ""}`}>{value}</span>}</div>
);
export const Cards = ({ items }: { items: { icon: ReactNode; title: string; text: ReactNode }[] }) => (
  <ul className="setup-cards">{items.map((item) => <li key={item.title}>{item.icon}<h3>{item.title}</h3><p>{item.text}</p></li>)}</ul>
);
export const Lines = ({ items }: { items: string[] }) => <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
