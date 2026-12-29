import type { Metadata } from "next";
import { headers } from "next/headers";
import { LockKeyhole, Plus, RefreshCw } from "lucide-react";
import DevicePicker from "@/components/landing/device-picker";
import ProductPage, { Bar, HeroWindow, Line, Lines } from "@/components/landing/product-page";
import { AuthenticatorPhone, AuthenticatorWindow } from "@/components/landing/product-windows";
import QrCode from "@/components/landing/qr-code";
import SiteBadge from "@/components/landing/site-badge";
import { deviceFrom } from "@/lib/devices";
import { AUTHENTICATOR_GITHUB_URL as GITHUB, AUTHENTICATOR_URL, DOCS_URL } from "@/lib/site";
import "./authenticator.css";

export const metadata: Metadata = {
  title: "Envi Authenticator: authentication, made effortless",
  description: "A free, open-source authenticator for Mac, Windows, Linux, Android and iPhone.",
  alternates: { canonical: "https://envisecrets.com/authenticator" },
};

export default async function AuthenticatorPage() {
  // The picture and the way to get it start on the visitor's own system.
  const found = deviceFrom((await headers()).get("user-agent") ?? "");
  return <ProductPage
    id="authenticator"
    headline={["Authentication,", "made effortless"]}
    lede="Your sign-in codes on the computer you’re using, so your phone can stay in your pocket. On your phone too, when you want them there."
    second={{ label: "Use it in your browser", href: AUTHENTICATOR_URL }}
    note="Free and open source. Works without an account."
    picture={<HeroWindow>{found === "android" || found === "iphone" ? <AuthenticatorPhone system={found} /> : <AuthenticatorWindow system={found ?? "mac"} />}</HeroWindow>}
    tour={{
      title: "Codes without the typing",
      steps: [
        { title: "One click instead of six digits", text: "A small extension for Chrome, Edge, Brave and Firefox puts the code in the page for you. It isn’t in the browser stores yet, so until then click a code to copy it, or load the extension yourself.",
          picture: <><Bar icon={<LockKeyhole />}>github.com</Bar><div className="big-code">482 913</div><Line icon={<SiteBadge name="GitHub" />} name="GitHub" detail="ada@example.com" value="Filled in" tone="good" /></> },
        { title: "Add a code in seconds", text: "Leave the QR code open and press one button. Or paste a picture, a setup link or the key itself. Exports from six other apps open too.",
          picture: <><Bar icon={<Plus />}>Add codes</Bar><Line name="Read it off the screen" value="1 found" tone="good" /><Line name="Paste a setup link" detail="otpauth://totp/GitHub:ada" /><Line name="Bring what you have" detail="Google Authenticator, Ente, Proton, 2FAS, Aegis, Bitwarden" /></> },
        { title: "New device? Sign in", text: "Use the same Envi account and your codes are there. Sync is off in the apps until you turn it on, and your device locks your codes before they leave it.",
          picture: <><Bar icon={<RefreshCw />}>Your new phone</Bar><Line icon={<SiteBadge name="GitHub" />} name="GitHub" value="482 913" /><Line icon={<SiteBadge name="Google" />} name="Google" value="285 620" /><Line icon={<SiteBadge name="Stripe" />} name="Stripe" value="293 539" /></> },
      ],
    }}
    points={{
      title: "A copycat page gets nothing",
      items: [
        { title: "It reads the real address", text: "The extension takes the address from your browser, gets one code for that site, and never sees the key behind it." },
        { title: "Your codes stay on your device", text: "The apps work without signing in. Codes sit in an encrypted file, and a locked backup can keep itself up to date." },
        { title: "It locks when you leave", text: "Ask for your fingerprint, face or password after you step away. Linux doesn’t have this yet." },
      ],
      more: { label: "How Authenticator keeps codes safe", href: `${DOCS_URL}/authenticator/security` },
    }}
    setup={{
      id: "get", title: "Get it on your device", text: "Choose what you use. It updates itself after that.",
      content: <DevicePicker found={found} code={<QrCode text="https://envisecrets.com/authenticator" />} />,
      more: [{ label: "Installation guide", href: `${DOCS_URL}/authenticator/install` }],
    }}
    cost={{
      title: "What does it cost?",
      options: [
        { name: "Envi Authenticator", price: "Free", text: "Every app, on every device.", list: <Lines items={["Mac, Windows, Linux and Android", "A web app for iPhone and everything else", "Locked sync, if you want it"]} />, action: { label: "Get the app", href: "#get" } },
        { name: "The code", price: "Open", text: "Read how your codes are made, kept and synced.", list: <Lines items={["Apps, extension and sync server", "Your own backup file, in any folder", "Nobody outside Envi has audited it yet"]} />, action: { label: "View the code", href: GITHUB }, more: { label: "What isn’t perfect", href: "/security" } },
      ],
    }}
  />;
}
