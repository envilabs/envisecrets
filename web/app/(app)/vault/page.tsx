import type { Metadata } from "next";
import { CreditCard, Download, KeyRound, LockKeyhole, Monitor, Server, Smartphone, TabletSmartphone, Wallet } from "lucide-react";
import ProductPage, { Bar, Cards, HeroWindow, Line, Lines } from "@/components/landing/product-page";
import { VaultWindow } from "@/components/landing/product-windows";
import SiteBadge from "@/components/landing/site-badge";
import { DOCS_URL, VAULT_GITHUB_URL, VAULT_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Envi Vault: passwords only you can open",
  description: "A free, open-source place for passwords, cards, notes, contacts and recovery phrases, locked on your device.",
  alternates: { canonical: "https://envisecrets.com/vault" },
};

export default function VaultPage() {
  return <ProductPage
    id="vault"
    headline={["Passwords", "only you", "can open"]}
    lede="Vault keeps your logins, cards, notes, contacts and recovery phrases. Your device locks them before they go anywhere."
    second={{ label: "Put it on your devices", href: "#devices" }}
    note="Free while in beta. No outside security audit yet."
    picture={<HeroWindow><VaultWindow /></HeroWindow>}
    tour={{
      title: "Everything you sign in with, in one place",
      steps: [
        { title: "Keep more than passwords", text: "Cards, private notes, contacts and the words behind a crypto wallet each get a form of their own. Search finds them all, and one tap copies what you need.",
          picture: <><Bar icon={<KeyRound />}>Your Vault</Bar>
            <Line icon={<SiteBadge name="GitHub" />} name="GitHub" detail="ada@example.com" value="••••••••••" tone="masked" />
            <Line icon={<CreditCard />} name="Visa" detail="Ends in 4242" value="••• ••••" tone="masked" />
            <Line icon={<Wallet />} name="Savings wallet" detail="12 words" value="••••••••••" tone="masked" /></> },
        { title: "Locked before it leaves", text: "Your device locks each item, and our servers only pass the locked copy to your other devices. Your master password never reaches us, and signing in to Envi doesn’t open your Vault.",
          picture: <><Bar icon={<LockKeyhole />}>One login, twice</Bar>
            <Line icon={<Monitor />} name="On your device" detail="GitHub, ada@example.com" value="Readable" />
            <Line icon={<Server />} name="On our servers" detail="9fK2vQ7xLr0ZtB4m" value="Locked" tone="good" /></> },
        { title: "Leave your old app in a minute", text: "Choose the export file of your browser or password manager. Vault reads it on your device and shows what it found before it adds anything. You can leave again just as easily.",
          picture: <><Bar icon={<Download />}>Import from 1Password</Bar>
            <Line name="Logins" value="214" /><Line name="Notes" value="12" /><Line name="Cards" value="3" />
            <div className="tour-command">Add 229 items</div></> },
      ],
    }}
    points={{
      title: "Built for the day something goes wrong",
      items: [
        { title: "A stolen database helps nobody", text: "It holds locked boxes, and nothing in it that could be used to guess your master password." },
        { title: "Recovery phrases get a second lock", text: "Vault asks for your master password each time you look at one, even when it is already open." },
        { title: "Our website is watched", text: "Every release is signed. A job outside our servers compares the live site with it each hour." },
      ],
      more: { label: "How Vault keeps things safe", href: `${DOCS_URL}/vault/security` },
    }}
    setup={{
      id: "devices", title: "Put it on every device", text: "Vault runs in the browser you have. Add it to your home screen or dock and it opens like an app, without a connection too.",
      content: <Cards items={[
        { icon: <Smartphone aria-hidden="true" />, title: "iPhone", text: "Open Vault in Safari, tap Share, then Add to Home Screen. Sign in from there." },
        { icon: <TabletSmartphone aria-hidden="true" />, title: "Android", text: "Open Vault in Chrome, go to its settings and press Add." },
        { icon: <Monitor aria-hidden="true" />, title: "Computer", text: "Use it in any current browser, or install it from the address bar for a window of its own." },
      ]} />,
      more: [{ label: "Installation guide", href: `${DOCS_URL}/vault/install` }, { label: "Import from another app", href: `${DOCS_URL}/vault/move` }],
    }}
    cost={{
      title: "What does it cost?",
      options: [
        { name: "Envi Vault", price: "Free", text: "All of it, while it’s in beta. You only need an Envi account.", list: <Lines items={["Every kind of item", "Sync between all your devices", "Import, locked backups and export"]} />, action: { label: "Open Vault", href: VAULT_URL } },
        { name: "The code", price: "Open", text: "Read it, build it, and compare it with what we publish.", list: <Lines items={["MIT license", "Anyone can check a release", "Nobody outside Envi has audited it yet"]} />, action: { label: "View the code", href: VAULT_GITHUB_URL }, more: { label: "What isn’t perfect", href: "/security" } },
      ],
    }}
  />;
}
