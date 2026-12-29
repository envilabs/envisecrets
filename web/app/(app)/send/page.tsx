import type { Metadata } from "next";
import { ClipboardCheck, History, KeyRound, Link2, LockKeyhole, Mail, Users } from "lucide-react";
import ProductPage, { Bar, Cards, HeroWindow, Line, Lines } from "@/components/landing/product-page";
import { SendWindow } from "@/components/landing/product-windows";
import { DOCS_URL, SEND_GITHUB_URL, SEND_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Envi Send: share a password without leaving it in the chat",
  description: "Turn a login, a note or a document into a link that only the right person can open. Locked in your browser, free and open source.",
  alternates: { canonical: "https://envisecrets.com/send" },
};

export default function SendPage() {
  return <ProductPage
    id="send"
    headline={["Share a secret", "without leaving", "it in the chat"]}
    lede="Send turns a login, a note or a document into a link. Only the people you choose can open it, and it stops working when you say."
    second={{ label: "See how it opens", href: "#opening" }}
    note="Free while in beta. No outside security audit yet."
    picture={<HeroWindow><SendWindow /></HeroWindow>}
    tour={{
      title: "Sent, opened once, gone",
      steps: [
        { title: "Lock it in your browser", text: "Type a login, paste a note, or drop a file of up to 25 MB. Your browser locks it before anything is uploaded.",
          picture: <><Bar icon={<KeyRound />}>Birch hosting</Bar>
            <Line name="Website" value="birch.example" /><Line name="Username" value="ben" /><Line name="Password" value="••••••••••" tone="masked" />
            <div className="tour-command"><LockKeyhole />Lock it and make a link</div></> },
        { title: "Choose who opens it", text: "Add their email addresses, say how often each person can open it, and when it ends. Someone who gets the link from them can’t open it.",
          picture: <><Bar icon={<Users />}>Who can open it</Bar>
            <Line name="ben@example.com" value="Once" /><Line name="cleo@example.com" value="Once" /><Line name="Stops working" value="in 24 hours" /></> },
        { title: "See when it’s opened", text: "Your list shows who opened what and when, and we email you too. Sent it to the wrong chat? Replace the link, and the old one stops at once.",
          picture: <><Bar icon={<History />}>What happened</Bar>
            <Line name="ben@example.com" detail="2 minutes ago" value="Opened" tone="good" /><Line name="A code was emailed" detail="3 minutes ago" /><Line name="You replaced the link" detail="10 minutes ago" /></> },
      ],
    }}
    points={{
      title: "The link carries the key. We never get it",
      items: [
        { title: "The end of the link stays with you", text: "Browsers don’t send the part after the # to any server. The key is there, so we keep a box we can’t open." },
        { title: "A forwarded link isn’t enough", text: "People confirm their email with a code. Anyone else sees the same page, and can’t even find out who it was for." },
        { title: "Once means once", text: "Twenty tabs that press Reveal together still count as one open. Link previews in a chat don’t use it up." },
      ],
      more: { label: "How Send keeps things safe", href: `${DOCS_URL}/send/security` },
    }}
    setup={{
      id: "opening", title: "Easy for the person you send it to", text: "They don’t need an account or an app. Opening a link takes them less than a minute.",
      content: <Cards items={[
        { icon: <Link2 aria-hidden="true" />, title: "They open the link", text: "They type the email address you sent it to." },
        { icon: <Mail aria-hidden="true" />, title: "They get a code", text: "Six digits, by email. It works for ten minutes." },
        { icon: <KeyRound aria-hidden="true" />, title: "They press Reveal", text: "It opens in their browser. Passwords stay covered until they ask." },
        { icon: <ClipboardCheck aria-hidden="true" />, title: "They keep it safe", text: "Copy it, download it, or save it straight to Envi Vault." },
      ]} />,
      more: [{ label: "Read the guide", href: `${DOCS_URL}/send` }],
    }}
    cost={{
      title: "What does it cost?",
      options: [
        { name: "Envi Send", price: "Free", text: "While it’s in beta. You need an Envi account, the people you send to don’t.", list: <Lines items={["20 sends a day", "Files of up to 25 MB, 500 MB at once", "Up to 20 people for each send"]} />, action: { label: "Send something", href: SEND_URL } },
        { name: "The code", price: "Open", text: "See for yourself what reaches our servers and what doesn’t.", list: <Lines items={["MIT license", "Uses our open crypto library", "Nobody outside Envi has audited it yet"]} />, action: { label: "View the code", href: SEND_GITHUB_URL }, more: { label: "What isn’t perfect", href: "/security" } },
      ],
    }}
  />;
}
