import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "../legal/legal-page";

export const metadata: Metadata = {
  title: "Terms · Envi",
  description: "What you can expect from Envi, and what we expect from you.",
  alternates: { canonical: "https://envisecrets.com/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms" updated="2026-12-29">
      <p>These terms are between you and the operator of Envi. They cover Envi accounts, Vault, Authenticator, Send, and Secrets on Envi Cloud. By using them you agree to these terms. If you use Envi for a company, you agree for it, and you must be allowed to.</p>

      <h2>Your account</h2>
      <p>Use an email address that is yours, and keep your password to yourself. You’re responsible for what happens in your account. Tell us quickly if someone else gets in. You must be old enough to make a contract where you live.</p>

      <h2>Only you can open some things</h2>
      <p>Vault, synced Authenticator codes and Send are locked with keys we don’t have. If you lose your master password, your recovery key and your devices, <strong>we can’t get your data back</strong>. Save your recovery key, and keep a backup of anything you can’t lose.</p>

      <h2>What is yours stays yours</h2>
      <p>What you store or send belongs to you. You let us store it, move it and show it to the people you choose, only to run the product. How we handle it is in <Link href="/privacy">Privacy</Link>.</p>

      <h2>What you can’t do</h2>
      <ul>
        <li>Break the law, or send something you have no right to share.</li>
        <li>Use Send for phishing, malware or spam, or to pretend to be someone else.</li>
        <li>Try to get into other people’s accounts or data, or get around our limits.</li>
        <li>Overload our servers on purpose.</li>
      </ul>
      <p>Looking for weaknesses in your own account is welcome. <Link href="/security#report">Tell us what you find</Link> before you tell others.</p>

      <h2>Betas</h2>
      <p>Vault and Send are betas. They can have mistakes, and they can change. We say on their pages that nobody outside Envi has audited them yet. Don’t make them the only place for something you can’t replace.</p>

      <h2>Paid plans</h2>
      <p>Prices are on the <Link href="/pricing">pricing page</Link>. Paid plans of Secrets renew each month until you stop them on the Billing page, and stay on until the end of the month you’ve paid for. If a payment fails, we try again and tell you. If we raise a price, we tell you before you pay it.</p>

      <h2>Open source and your own server</h2>
      <p>The code of Vault, Authenticator, Send and Secrets has its own open-source license, in each repository. These terms don’t limit that license, and they don’t apply to Secrets on your own server. You run and back up that server yourself.</p>

      <h2>Ending it</h2>
      <p>You can stop at any time and ask us to delete your account. We can close an account, or turn off a send, that breaks these terms or puts others at risk. Unless it’s urgent, we tell you first and give you time to take your data with you. If we ever stop a product, we’ll do the same.</p>

      <h2>What we promise, and what we can’t</h2>
      <p>We work to keep Envi safe and running, but we can’t promise that it always works or never has a mistake. As far as the law allows, Envi comes “as is”, without other warranties. We aren’t liable for indirect losses, such as lost profit or lost data, and our total liability is limited to what you paid us in the 12 months before. Some laws don’t allow such limits. Then they don’t apply to you, and you keep every right the law gives you.</p>

      <h2>Changes</h2>
      <p>If we change these terms in a way that matters, we email you at least 30 days before. If you don’t agree, you can stop using Envi before then.</p>

      <h2>Other terms</h2>
      <p>The integration for Vercel has <Link href="/eula">its own agreement</Link>. For questions, see <Link href="/support">Support</Link>.</p>
    </LegalPage>
  );
}
