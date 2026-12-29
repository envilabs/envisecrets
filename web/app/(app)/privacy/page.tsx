import type { Metadata } from "next";
import LegalPage, { supportUrl } from "../legal/legal-page";
import styles from "../legal/legal.module.css";

export const metadata: Metadata = {
  title: "Privacy · Envi",
  description: "What Envi can see, what it can’t, who helps us run it, and how to have your data deleted.",
  alternates: { canonical: "https://envisecrets.com/privacy" },
};

const SEES = [
  ["Your account", "Email, username, picture. If you sign in with GitHub, the id of your GitHub account", "Your password"],
  ["Vault", "How many items you have, roughly how large they are, when they change", "The items, their names and sites, your master password"],
  ["Authenticator", "The same, if you turn on sync. Nothing if you don’t", "Your codes and the sites they are for"],
  ["Send", "Your recipients’ emails, the name you give a send, its kind, rough size and times", "What you send, a file’s name, the full link"],
  ["Secrets on Envi Cloud", "Names of keys, projects and people, who read what and when. Values are encrypted in our database, but our server opens them while it answers someone with access", "Your recovery key"],
  ["Secrets on your own server", "Nothing", "All of it"],
];

const HELPERS = [
  ["Cloudflare", "Runs our websites and servers, and stores accounts, locked items and locked files"],
  ["Neon", "Stores the databases of Secrets and Send"],
  ["Resend", "Delivers our emails: codes, invitations and notices"],
  ["Paystack", "Takes card payments. We get the card’s brand and last four digits, never the number"],
  ["Pingback", "The support chat on our public pages. Never inside the apps"],
  ["GitHub", "Only if you choose to sign in with it"],
  ["Vercel", "Only if you connect it to Secrets"],
];

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated="2026-12-29">
      <p>We make products for things people keep secret, so we try to know as little as possible. There are no ads, no analytics and no tracking on any Envi product, and we don’t sell data. In this text, “we” is the operator of Envi.</p>

      <h2>What we can and can’t see</h2>
      <div className={styles.wide}><table>
        <thead><tr><th scope="col">Where</th><th scope="col">We can see</th><th scope="col">We can’t see</th></tr></thead>
        <tbody>{SEES.map(([where, can, cannot]) => <tr key={where}><th scope="row">{where}</th><td>{can}</td><td>{cannot}</td></tr>)}</tbody>
      </table></div>
      <p>Like any website, we also get your internet address and what kind of browser you use. We keep them with sign-ins, so that we can spot someone who isn’t you.</p>

      <h2>Why we use it</h2>
      <p>To run the product you asked for, to keep accounts safe, to send emails you need, such as codes, and to take payment for paid plans. We count totals, such as how many accounts there are, without whose. We don’t use your data to train AI.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Your account and what you store: until you delete it or ask us to.</li>
        <li>The record of sign-ins: one year. Internet addresses in it: 90 days.</li>
        <li>Items you delete in Vault: 30 days in the trash, then gone.</li>
        <li>What you send with Send: gone minutes after it ends. The record of who and when: 30 days more.</li>
        <li>Payment records: as long as the law asks us to.</li>
      </ul>
      <p>Backups that our hosting companies make can hold deleted data for a while longer.</p>

      <h2>Who helps us</h2>
      <p>These companies handle data for us, and only for the job named here. Some are outside your country.</p>
      <div className={styles.wide}><table>
        <thead><tr><th scope="col">Company</th><th scope="col">What it does for us</th></tr></thead>
        <tbody>{HELPERS.map(([name, job]) => <tr key={name}><th scope="row">{name}</th><td>{job}</td></tr>)}</tbody>
      </table></div>
      <p>We may also have to give data to the authorities when a law requires it. Where your items are locked with a key we don’t have, all we could give is the locked copy.</p>

      <h2>Cookies</h2>
      <p>One cookie for each product you are signed in to, and none for following you around. Your browser also remembers small choices, such as dark mode. The support chat on our public pages loads from Pingback.</p>

      <h2>What you can ask for</h2>
      <p>You can ask for a copy of the data we have about you, and ask us to correct it or delete it. You can delete your Vault, your sends and your Secrets projects yourself. For anything else, including deleting your whole account, write to us in the chat on this page from the email address of your account. We may send a code there to check that it’s you. Please don’t put personal details in a public <a href={supportUrl}>GitHub issue</a>.</p>

      <h2>Changes</h2>
      <p>When this page changes, the date at the top changes too. If a change matters to you, we’ll email you first.</p>

      <h2 id="vercel">The Vercel integration</h2>
      <p>This notice covers the Envi Cloud integration for Vercel. The operator of Envi Cloud handles the installation and the data used to operate it.</p>

      <h3>Information the integration accesses</h3>
      <p>Envi uses your workspace identity, Vercel installation and team identifiers, account authorization and permissions, and the identifiers and names of selected projects, environments and deployments. When you enable variable import or sync, Envi processes variable names, targets, and the values authorized for that operation. Vercel write-only values must be entered separately if Envi needs to manage them. Envi may record operational details such as timestamps, deployment IDs and sync outcomes.</p>

      <h3>How Envi uses and shares this data</h3>
      <p>Envi uses the connection to link your workspace to Vercel, operate import and sync, trigger deployments you enable, troubleshoot issues, and protect the connection from misuse. Envi sends variable values to Vercel when you authorize syncing them. Hosting and storage providers process data when they run Envi Cloud. Vercel handles data it receives under its own <a href="https://vercel.com/legal/privacy-notice">Privacy Notice</a>.</p>

      <h3>Storage and disconnecting</h3>
      <p>Envi Cloud encrypts stored secret values. Disconnecting the integration or uninstalling it in Vercel stops future access through that installation. Data already imported into your Envi workspace may remain there until you remove it. Copies already sent to Vercel are managed in Vercel. Operational records and backups may be retained for security, troubleshooting and service recovery.</p>
    </LegalPage>
  );
}
